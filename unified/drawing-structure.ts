/** Assess actual retained drawings; no renderer or parser model supplies facts. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { chromium } from 'playwright'
import { boundedDrawing, DrawingTimeout, mountDrawing, replayBudget, type DrawingDeadline } from '../fidelity/drawing/deadline.ts'
import { drawingCases } from '../fidelity/drawing/corpus.ts'
import { readDrawingOutput } from '../fidelity/drawing/retained-output.ts'
import { observeSvgStructure, unavailableStructure, structureProfile, structureGraphFamilies, type StructureAssessment } from '../fidelity/drawing/structure.ts'
import { qualifyStructureObserver } from '../fidelity/drawing/structure-controls.ts'
import { classifyObligations, obligationProfile, summarizeObligations, type ObligationEvidence, type ObligationRow } from '../fidelity/drawing/obligations.ts'
import { completeSvgObligations, observeLayoutInContext, observeTerminalObligations } from '../fidelity/drawing/obligation-observe.ts'
import { qualifyObligationObservers } from '../fidelity/drawing/obligation-controls.ts'
import { layoutPolicy } from '../fidelity/drawing/layout-geometry.ts'
import { fidelityHarnessSources } from './fidelity-control.ts'
import { planDigest } from './campaign-plan.ts'
import { atomicWrite, reserveResultDirectory } from './result-storage.ts'
import { defaultChromium } from './benchmark-context.ts'
import { assertBenchmarkExecutionAllowed } from '../ci-policy.ts'

type DrawingStatus = 'correct' | 'incorrect' | 'unknown' | 'renderer-failure' | 'invalid-format' | 'unrun'
type StructureRow = StructureAssessment & { project: string; version: string; format: string; caseId: string; producerStatus: DrawingStatus }
const axisCounts = () => ({ passed: 0, failed: 0, unassessed: 0, 'not-applicable': 0 })
const measured = () => ({ assessed: 0, failed: 0, failedNoDrawing: 0, withCorrectLabels: axisCounts(), failedWithCorrectLabels: [] as string[] })
function groupFor({ project, version, format }: StructureRow) {
  return { project, version, format, topology: axisCounts(), layout: axisCounts(), coverage: {
    cases: 0, noDrawing: 0, labels: { correct: 0, incorrect: 0, unknown: 0, 'renderer-failure': 0, 'invalid-format': 0, unrun: 0 },
    topology: measured(), layout: measured(),
  } }
}
export function aggregateStructure(rows: StructureRow[]) {
  const groups = new Map<string, ReturnType<typeof groupFor>>()
  for (const row of rows) {
    const key = JSON.stringify([row.project, row.version, row.format])
    const group = groups.get(key) ?? groupFor(row)
    groups.set(key, group)
    const { coverage } = group
    if (!Object.hasOwn(coverage.labels, row.producerStatus)) throw Error('Unknown producer status for ' + row.caseId)
    coverage.cases++
    coverage.labels[row.producerStatus]++
    const absent = row.producerStatus === 'renderer-failure' || row.producerStatus === 'invalid-format'
    if (absent) coverage.noDrawing++
    for (const axis of ['topology', 'layout'] as const) {
      const status = row[axis].status, counts = coverage[axis]
      group[axis][status]++
      if (absent && status === 'failed') counts.failedNoDrawing++
      if (absent || row.producerStatus === 'unrun') continue
      if (status === 'passed' || status === 'failed') counts.assessed++
      if (status === 'failed') counts.failed++
      if (row.producerStatus === 'correct') {
        counts.withCorrectLabels[status]++
        if (status === 'failed') counts.failedWithCorrectLabels.push(row.caseId)
      }
    }
  }
  return [...groups.values()].sort((a, b) => a.project.localeCompare(b.project) || a.format.localeCompare(b.format))
}

export function structureReport(rows: StructureRow[]) {
  const results = aggregateStructure(rows)
  const lines = ['# Rendered structure diagnostics', '',
    'Label verdicts and structure refer to the same selected cases. Assessed counts include passes and failures on actual drawings. No drawing counts renderer failures and invalid outputs. Unrun cases remain separate. The profile covers flowchart, class, state, ER and sequence topology plus SVG quadrant clearance. These diagnostics leave the overall score unchanged.', '',
    '| Project | Version | Format | Cases | Correct labels | No drawing | Unrun | Topology assessed | Measured failures | Layout assessed | Measured failures |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |']
  for (const { project, version, format, coverage: c } of results) {
    lines.push('| ' + [project, version, format, c.cases, c.labels.correct, c.noDrawing, c.labels.unrun, c.topology.assessed, c.topology.failed, c.layout.assessed, c.layout.failed].join(' | ') + ' |')
  }
  lines.push('', 'Counts below are passed / failed / unassessed / not applicable. The all-cases column includes missing drawings as failures on applicable axes. The second column restricts each axis to the same cases that passed labels.', '',
    '| Project | Version | Format | Axis | All cases | Among correct labels | Failed despite correct labels |',
    '| --- | --- | --- | --- | --- | --- | --- |')
  const counts = (v: ReturnType<typeof axisCounts>) => [v.passed, v.failed, v.unassessed, v['not-applicable']].join(' / ')
  for (const row of results) for (const axis of ['topology', 'layout'] as const) {
    const subset = row.coverage[axis]
    lines.push('| ' + [row.project, row.version, row.format, axis, counts(row[axis]), counts(subset.withCorrectLabels), subset.failedWithCorrectLabels.join(', ') || '—'].join(' | ') + ' |')
  }
  return lines.join('\n') + '\n'
}
export async function main(args = process.argv.slice(2)) {
  if (args.includes('--help')) { console.log('drawing:structure --run RETAINED_DRAWING_RUN --out FRESH_DIRECTORY [--projects IDS] [--case ID_FRAGMENT] [--svg-timeout-ms N]\nReplay captured SVG/terminal drawings for qualified flowchart, class, state, ER and sequence topology; SVG quadrant point/caption box clearance and graph layout constraints. Other representations remain unassessed. No renderers, timing collection or overall-score changes.'); return }
  assertBenchmarkExecutionAllowed(process.env, { mermaidOracle: false })
  const opts = new Map<string, string>()
  for (let i = 0; i < args.length; i += 2) {
    if (!['--run', '--out', '--projects', '--case', '--svg-timeout-ms'].includes(args[i]!) || !args[i + 1] || opts.has(args[i]!)) throw Error('Use drawing:structure --help')
    opts.set(args[i]!, args[i + 1]!)
  }
  if (!opts.has('--run') || !opts.has('--out')) throw Error('Supply --run and --out')
  const svgTimeoutMs = replayBudget(opts.get('--svg-timeout-ms'))
  const root = resolve(opts.get('--run')!), out = resolve(opts.get('--out')!), run = JSON.parse(readFileSync(join(root, 'results.json'), 'utf8'))
  if (existsSync(out)) throw Error('Choose a fresh output directory')
  if (run.state !== 'complete' || !run.outputs?.length || !run.rows?.length) throw Error('A complete retained Drawing run is required')
  const cases = drawingCases().filter(test => run.corpus.ids.includes(test.id))
  if (cases.length !== run.corpus.ids.length || planDigest(cases.map(test => ({ id: test.id, source: test.source, expected: test.expected, sourceGaps: test.sourceGaps }))) !== run.corpus.contractSha256) throw Error('Capture differs from the current independent source contracts')
  const key = (r: any) => JSON.stringify([r.project, r.format, r.caseId]), outputs = new Map<string, any>()
  for (const output of run.outputs) { if (outputs.has(key(output))) throw Error('Duplicate captured output'); outputs.set(key(output), output) }
  const seen = new Set<string>()
  for (const row of run.rows) { if (seen.has(key(row))) throw Error('Duplicate captured observation'); seen.add(key(row)) }
  const projects = opts.get('--projects')?.split(',')
  if (projects?.some(p => !run.rows.some((r: any) => r.project === p))) throw Error('Unknown captured project')
  const selected = run.rows.filter((r: any) => (!projects || projects.includes(r.project)) && (!opts.has('--case') || r.caseId.includes(opts.get('--case')!)))
  if (!selected.length) throw Error('No captured observations selected')
  reserveResultDirectory(out)
  const browser = await chromium.launch({ headless: true, executablePath: defaultChromium(chromium) }), context = await browser.newContext({ javaScriptEnabled: false })
  await context.route('**/*', route => route.abort())
  // Layout geometry is measured exactly as layout:observe measures it.
  const layoutContext = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 1, serviceWorkers: 'block' })
  await layoutContext.route('**/*', route => route.abort())
  const startedAt = new Date().toISOString(), rows: any[] = [], obligationRows: ObligationRow[] = [], sources = fidelityHarnessSources(resolve(import.meta.dirname, '..'), ['unified/drawing-structure.ts'])
  const full = !projects && !opts.has('--case')
  let qualification: Awaited<ReturnType<typeof qualifyStructureObserver>>, obligationQualification: Awaited<ReturnType<typeof qualifyObligationObservers>>
  try {
    qualification = await qualifyStructureObserver(context)
    obligationQualification = await qualifyObligationObservers(context, layoutContext)
    const save = (state: string) => { atomicWrite(join(out, 'results.json'), JSON.stringify({ benchmark: 'Rendered structure', profile: structureProfile, state, startedAt, assessedAt: new Date().toISOString(), collection: { startedAt: run.startedAt, finishedAt: run.updatedAt }, sourceRun: root, corpus: run.corpus, selection: { projects: projects ?? 'all', case: opts.get('--case') ?? null }, method: { renderersInvoked: false, svgTimeoutMs, timingsCollected: false, qualifiedFamilies: structureGraphFamilies, additionalSvgLayoutFamilies: ['quadrant'], scope: 'Actual painted SVG routes, arrowheads, visibility and multiplicity; measured leaf-node box overlap, canvas clipping and explicitly required acyclic source order. Terminal source-owned family facts and explicit order. SVG quadrant point/caption and marker/text box clearance after visible point inventory and coordinates qualify. Other families and unsupported representations remain unassessed. Diagnostic axes do not alter the existing overall score.' }, observerSources: sources, runtime: { node: process.versions.node, bun: process.versions.bun, chromium: browser.version(), platform: process.platform }, qualification, rows, results: aggregateStructure(rows) }, null, 2) + '\n')
      atomicWrite(join(out, 'obligations.json'), JSON.stringify({ schema: 'trident-drawing-obligations-v1', profile: obligationProfile, state, startedAt, assessedAt: new Date().toISOString(), collection: { startedAt: run.startedAt, finishedAt: run.updatedAt }, sourceRun: root, corpus: run.corpus, selection: { projects: projects ?? 'all', case: opts.get('--case') ?? null }, method: { renderersInvoked: false, svgTimeoutMs, observers: { structure: structureProfile, layout: layoutPolicy.id, regressionGeometry: 'fidelity/drawing/svg.ts inspectRegressionGeometry; fidelity/drawing/terminal.ts inspectTerminalRegressionGeometry' }, scope: 'Applicable obligations come from each case\'s reviewed source contract and regression geometry list. A category passes only when every applicable obligation in it passed, fails when any failed, and is otherwise unassessed. No drawing (renderer failure, inadmissible output) is a known nonpass. The ranked label verdict is unchanged.' }, observerSources: sources, qualification: { structure: qualification, obligations: obligationQualification }, rows: obligationRows, ...(full && state === 'complete' ? { results: summarizeObligations(obligationRows, run.corpus.ids) } : {}) }, null, 2) + '\n') }
    for (const row of selected) {
      const test = cases.find(c => c.id === row.caseId)
      if (!test) throw Error('Unknown captured source')
      let assessment: StructureAssessment, evidence: Omit<ObligationEvidence, 'producerStatus'> | undefined
      const output = outputs.get(key(row)), timeouts: DrawingDeadline[] = []
      if (['renderer-failure', 'invalid-format'].includes(row.status)) assessment = unavailableStructure(test, row.status + ': ' + (row.reason ?? ''), true)
      else if (row.status === 'unrun') assessment = unavailableStructure(test, 'Renderer was not run')
      else {
        if (!output) throw Error('Missing captured output: ' + key(row))
        // A PNG drawing has no qualified structure, relationship or layout observer.
        const text = row.format === 'png' ? '' : readDrawingOutput(root, output, test.source)
        if (row.format === 'png') assessment = unavailableStructure(test, 'No qualified PNG structure observer')
        else if (row.format === 'terminal') { evidence = observeTerminalObligations(test, text); assessment = evidence.structure! }
        else if (row.format === 'svg') {
          const page = await context.newPage()
          let observed: Awaited<ReturnType<typeof observeSvgStructure>> | undefined
          try {
            await mountDrawing(page, text, 'SVG structure mount')
            observed = await boundedDrawing('SVG structural observation', svgTimeoutMs, () => observeSvgStructure(test, page))
            assessment = observed.assessment
          } catch (error) {
            if (error instanceof DrawingTimeout) timeouts.push(error.timeout)
            assessment = unavailableStructure(test, 'SVG structural observation unavailable: ' + String(error))
          }
          try {
            // Regressions and layout cannot change an existing structure verdict.
            evidence = observed ? await completeSvgObligations(test, page, observed, () => observeLayoutInContext(layoutContext, test, text, svgTimeoutMs), { budgetMs: svgTimeoutMs, timeouts }) : { structure: assessment }
          } catch (error) { evidence = { structure: assessment, regression: test.geometry.map(criterion => ({ criterion, status: 'unassessed' as const, detail: 'Obligation observation unavailable: ' + String(error) })) } }
          finally { await page.close() }
        } else assessment = unavailableStructure(test, 'Unqualified output format')
      }
      const timing = { ...(row.timeout ? { producerTimeout: row.timeout } : {}), ...(timeouts.length ? { timeouts } : {}) }
      if (row.format === 'svg' || row.format === 'terminal' || row.format === 'png') obligationRows.push({ project: row.project, version: row.version, format: row.format, caseId: row.caseId, producerStatus: row.status, ...timing, ...(output ? { outputSha256: output.outputSha256 } : {}), ...classifyObligations(test, row.format, { producerStatus: row.status, ...(evidence ?? { structure: assessment }) }) })
      rows.push({ project: row.project, version: row.version, format: row.format, caseId: row.caseId, producerStatus: row.status, ...timing, ...(output ? { sourceSha256: output.sourceSha256, outputSha256: output.outputSha256 } : {}), ...assessment })
      if (rows.length % 100 === 0) { save('running'); console.log(rows.length + '/' + selected.length) }
    }
    if (JSON.stringify(sources) !== JSON.stringify(fidelityHarnessSources(resolve(import.meta.dirname, '..'), ['unified/drawing-structure.ts']))) throw Error('Observer source changed during replay')
    save('complete')
    writeFileSync(join(out, 'report.md'), structureReport(rows))
  } finally { await context.close(); await layoutContext.close(); await browser.close() }
}
if (import.meta.main) await main()
