/** Supplemental diagnostics over retained files. Never write a scored result. */
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { chromium, type BrowserContext } from 'playwright'
import { assertBenchmarkExecutionAllowed } from '../ci-policy.ts'
import { drawingCases } from '../fidelity/drawing/corpus.ts'
import { replayBudget } from '../fidelity/drawing/deadline.ts'
import { readDrawingOutput, type RetainedDrawingOutput } from '../fidelity/drawing/retained-output.ts'
import { structureControlCase, structureControlSvg } from '../fidelity/drawing/structure-controls.ts'
import { observeVisibility, type VisibilityDiagnostic } from '../fidelity/drawing/visibility.ts'
import { defaultChromium } from './benchmark-context.ts'
import { planDigest } from './campaign-plan.ts'
import { fidelityHarnessSources } from './fidelity-control.ts'
import { atomicWrite, reserveResultDirectory } from './result-storage.ts'

type Row = Pick<RetainedDrawingOutput, 'project' | 'format' | 'caseId'> & { version: string; status: string }
const key = (r: Pick<Row, 'project' | 'caseId' | 'format'>) => JSON.stringify([r.project, r.format, r.caseId])
const profile = 'trident-visible-ink-v1'
const usage = 'drawing:visibility --run RETAINED_DRAWING_RUN --out FRESH_DIRECTORY [--projects IDS] [--case ID_FRAGMENT] [--svg-timeout-ms N]'

async function qualify(context: BrowserContext) {
  const original = structureControlSvg()
  const controls = [
    ['intact', original, 'observed'],
    ['obscured', original.replace('</svg>', '<rect x="140" y="20" width="14" height="10" fill="white"/></svg>'), 'missing-content'],
    ['clipped', original.replace('<path d="M0 0', '<path style="clip-path:inset(100%)" d="M0 0'), 'missing-content'],
    ['reversed', original.replace('M70 25 L150 25', 'M150 25 L70 25'), 'topology-conflict'],
  ] as const
  const results = []
  for (const [name, svg, expected] of controls) {
    const result = await observeVisibility(context, structureControlCase, svg, 8000)
    if (result.status !== expected || (expected === 'missing-content' && !result.ink?.checks.some(c => c.part === 'end' && c.pixels === 0))) {
      throw Error('Visibility control ' + name + ' unexpected: ' + JSON.stringify(result))
    }
    results.push({ name, expected, observed: result.status })
  }
  return results
}

export async function main(args = process.argv.slice(2)) {
  if (args.includes('--help')) { console.log(usage); return }
  assertBenchmarkExecutionAllowed(process.env, { mermaidOracle: false })
  const opts = new Map<string, string>()
  for (let i = 0; i < args.length; i += 2) {
    const flag = args[i]!, value = args[i + 1]
    if (!['--run', '--out', '--projects', '--case', '--svg-timeout-ms'].includes(flag) || !value || opts.has(flag)) throw Error(usage)
    opts.set(flag, value)
  }
  if (!opts.has('--run') || !opts.has('--out')) throw Error(usage)
  const svgTimeoutMs = replayBudget(opts.get('--svg-timeout-ms'))
  const root = resolve(opts.get('--run')!), out = resolve(opts.get('--out')!)
  const run = JSON.parse(readFileSync(join(root, 'results.json'), 'utf8'))
  if (run.state !== 'complete' || !run.rows?.length) throw Error('A complete retained Drawing run is required')
  const cases = drawingCases().filter(test => run.corpus.ids.includes(test.id))
  const contract = cases.map(({ id, source, expected, sourceGaps }) => ({ id, source, expected, sourceGaps }))
  if (cases.length !== run.corpus.ids.length || planDigest(contract) !== run.corpus.contractSha256) throw Error('Capture differs from the current independent source contracts')
  const outputs = new Map<string, RetainedDrawingOutput>()
  for (const file of run.outputs ?? []) {
    if (outputs.has(key(file))) throw Error('Duplicate captured output')
    outputs.set(key(file), file)
  }
  const projects = opts.get('--projects')?.split(',')
  const selected = (run.rows as Row[]).filter(r => r.format === 'svg' && (!projects || projects.includes(r.project)) && r.caseId.includes(opts.get('--case') ?? ''))
  if (!selected.length || projects?.some(p => !selected.some(r => r.project === p))) throw Error('No matching SVG rows for requested selection')
  if (new Set(selected.map(key)).size !== selected.length) throw Error('Duplicate captured observation')
  reserveResultDirectory(out)
  const sources = () => fidelityHarnessSources(resolve(import.meta.dirname, '..'), ['unified/drawing-visibility.ts'])
  const observerSources = sources()
  const browser = await chromium.launch({ headless: true, executablePath: defaultChromium(chromium) })
  try {
    const context = await browser.newContext({ javaScriptEnabled: false, serviceWorkers: 'block' })
    await context.route('**/*', route => route.abort())
    const qualification = await qualify(context)
    const rows = []
    for (const row of selected) {
      const test = cases.find(c => c.id === row.caseId)
      if (!test) throw Error('Unknown captured case ' + row.caseId)
      const file = outputs.get(key(row))
      let diagnostic: VisibilityDiagnostic
      if (row.status === 'renderer-failure' || row.status === 'invalid-format') diagnostic = { status: 'no-drawing', detail: row.status }
      else if (row.status === 'unrun') diagnostic = { status: 'unassessed', detail: 'Renderer not run' }
      else {
        if (!file) throw Error('Missing retained output for ' + key(row))
        const text = readDrawingOutput(root, file, test.source)
        diagnostic = await observeVisibility(context, test, text, svgTimeoutMs)
      }
      rows.push({ project: row.project, version: row.version, caseId: row.caseId, producerStatus: row.status, sourceSha256: file?.sourceSha256, outputSha256: file?.outputSha256, ...diagnostic })
    }
    if (JSON.stringify(sources()) !== JSON.stringify(observerSources)) throw Error('Observer changed during replay')
    const counts = Object.fromEntries(Object.entries(Object.groupBy(rows, r => r.status)).map(([name, group]) => [name, group!.length]))
    atomicWrite(join(out, 'visibility.json'), JSON.stringify({ profile, ranked: false, sourceRun: root, corpus: run.corpus, selection: { projects: projects ?? 'all', case: opts.get('--case') ?? null }, chromium: browser.version(), svgTimeoutMs, observerSources, qualification, counts, rows }, null, 2) + '\n')
    console.log('Unranked SVG diagnostics', rows.length, counts)
  } finally { await browser.close() }
}
if (import.meta.main) await main()
