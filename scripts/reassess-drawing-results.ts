/** Reassess retained drawings with the current observer; invoke no renderer. */
import { cpSync, existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { chromium } from 'playwright'
import { boundedDrawing, DrawingTimeout, mountDrawing, replayBudget, svgObserverMs } from '../fidelity/drawing/deadline.ts'
import { drawingCases } from '../fidelity/drawing/corpus.ts'
import { assessSvgLabels, assessTerminalLabels, expectsEmptyDrawing, labelPolicy } from '../fidelity/drawing/labels.ts'
import { drawingAssessmentProfiles, drawingObserverSources, verifyDrawingObserver, verifyPngObserver } from '../fidelity/drawing/observer-contract.ts'
import { readDrawingOutput, readDrawingOutputBytes } from '../fidelity/drawing/retained-output.ts'
import { assessPngLabels, pngLabelProfile, pngReadingRecord } from '../fidelity/drawing/png-labels.ts'
import { PngTextReader } from '../fidelity/drawing/png-reader.ts'
import { planDigest } from '../unified/campaign-plan.ts'
import { qualifyOutputFormat } from '../unified/qualification.ts'
import { svgTextValidity, terminalTextValidity } from '../unified/davebench-validity.ts'
import { defaultChromium } from '../unified/benchmark-context.ts'
import { atomicWrite, reserveResultDirectory } from '../unified/result-storage.ts'
import { assessmentFonts } from '../fidelity/drawing/assessment-fonts.ts'

export async function reassessDrawingRun(run: any, root: string, formats: string[], context?: any, reader?: PngTextReader, svgTimeoutMs = svgObserverMs) {
  replayBudget(String(svgTimeoutMs))
  if (run.state !== 'complete' || !Array.isArray(run.rows) || !run.outputs?.length) throw Error('Reassessment needs a completed raw run with retained outputs; recollect older runs without outputs')
  const cases = drawingCases().filter(test => run.corpus.ids.includes(test.id))
  if (cases.length !== run.corpus.ids.length || planDigest(cases.map(test => ({ id: test.id, source: test.source, expected: test.expected, sourceGaps: test.sourceGaps }))) !== run.corpus.contractSha256) throw Error('Retained run differs from the current reviewed source contract')
  const outputs = new Map<string, any>()
  const key = (row: any) => JSON.stringify([row.project, row.caseId, row.format])
  for (const record of run.outputs) {
    const id = key(record)
    if (outputs.has(id)) throw Error('Duplicate retained drawing output')
    outputs.set(id, record)
  }
  const observerChecks: Record<string, unknown> = { ...run.observerChecks }
  for (const format of formats) observerChecks[format] = format === 'png' ? await verifyPngObserver(context, reader!) : await verifyDrawingObserver(format, context)
  const rows = []
  for (const row of run.rows) {
    if (!formats.includes(row.format) || ['renderer-failure', 'unrun'].includes(row.status)) { rows.push(row); continue }
    const test = cases.find(test => test.id === row.caseId)!, record = outputs.get(key(row))
    // The native worker's admission refuses an inadmissible PNG without returning its bytes.
    if (row.format === 'png' && row.status === 'invalid-format' && !record) { rows.push(row); continue }
    if (!test || !record) throw Error('Missing retained drawing output: ' + key(row))
    if (row.format === 'png') {
      // Retained PNGs passed the worker's admission; only the reader and judge run again.
      const reading = await reader!.read(readDrawingOutputBytes(root, record, test.source)), verdict = assessPngLabels(test, reading)
      const { status: _status, reason: _reason, leaked: _leaked, reading: _reading, ...identity } = row
      rows.push({ ...identity, status: verdict.status, timeout: reading.timeout, reason: verdict.reason, leaked: 'leaked' in verdict ? verdict.leaked : undefined, reading: pngReadingRecord(reading) })
      continue
    }
    const text = readDrawingOutput(root, record, test.source)
    const empty = expectsEmptyDrawing(test), format = empty && row.format === 'svg' ? qualifyOutputFormat(text, 'svg') : undefined
    const admission = row.format === 'svg' ? format ? { valid: format.ok, reason: format.findings.join('; ') } : svgTextValidity(text, test.source) : empty ? { valid: true, reason: '' } : terminalTextValidity(text, test.source)
    let verdict, timeout
    if (!admission.valid) verdict = { status: 'invalid-format', reason: 'Inadmissible ' + row.format + ' output: ' + admission.reason }
    else if (row.format === 'terminal') verdict = assessTerminalLabels(test, text)
    else {
      const page = await context.newPage()
      try {
        await mountDrawing(page, text, 'SVG label mount')
        verdict = await boundedDrawing('SVG label assessment', svgTimeoutMs, () => assessSvgLabels(test, page, text))
      } catch (error) {
        if (error instanceof DrawingTimeout) timeout = error.timeout
        verdict = { status: 'unknown', reason: 'SVG observer could not assess retained output: ' + String(error) }
      } finally { await page.close() }
    }
    // Preserve the captured verdict through repeated replays. A later success
    // must never inherit an earlier observer's timeout as its own.
    const { status, reason, failed, leaked, evidence, timeout: priorTimeout, ...identity } = row
    const originalAssessment = row.originalAssessment ?? { status, reason, failed, leaked, evidence, timeout: priorTimeout }
    rows.push({ ...identity, ...(row.format === 'svg' ? { originalAssessment, timeout } : {}), status: verdict.status, reason: verdict.reason, evidence: 'evidence' in verdict ? verdict.evidence : undefined, failed: 'missing' in verdict ? verdict.missing : undefined, leaked: 'leaked' in verdict ? verdict.leaked : undefined })
  }
  // Reassessed formats were judged with this machine's fonts; others keep the original record.
  const fonts = assessmentFonts()
  const assessmentPolicies = Object.fromEntries([...new Set<string>(run.rows.map((row: any) => row.format))].map(format => [format, formats.includes(format) ? (format === 'png' ? labelPolicy + '/' + pngLabelProfile : labelPolicy) : run.assessmentPolicies?.[format] ?? run.assessmentPolicy]))
  const policies = Object.values(assessmentPolicies), common = policies.length && policies.every(policy => policy === policies[0]) ? policies[0] : undefined
  const { assessmentPolicy: _priorPolicy, ...metadata } = run
  return { ...metadata, ...(common ? { assessmentPolicy: common } : {}), assessmentPolicies, rows, assessmentProfiles: { ...run.assessmentProfiles, ...drawingAssessmentProfiles(formats, svgTimeoutMs) }, observerSources: { ...run.observerSources, ...drawingObserverSources(formats) }, observerChecks, assessmentEnvironments: { ...run.assessmentEnvironments, ...Object.fromEntries(formats.map(format => [format, { fonts }])) }, reassessedAt: new Date().toISOString(), reassessment: { sourceRun: root, scope: formats, renderersInvoked: false, ...(formats.includes('svg') ? { svgTimeoutMs } : {}) } }
}
if (import.meta.main) {
  const [input, destination, ...args] = process.argv.slice(2)
  const selection = args.length && !args[0]!.startsWith('--') ? args.shift()! : 'svg,terminal'
  if (!input || !destination || existsSync(destination) || (args.length && (args.length !== 2 || args[0] !== '--svg-timeout-ms'))) throw Error('reassess-drawing-results RAW_RUN FRESH_OUTPUT [svg,terminal,png] [--svg-timeout-ms N]')
  const svgTimeoutMs = replayBudget(args[1])
  const formats = selection.split(',')
  if (args.length && !formats.includes('svg')) throw Error('--svg-timeout-ms requires SVG replay')
  if (formats.some(format => !['svg', 'terminal', 'png'].includes(format))) throw Error('Unsupported drawing format')
  const root = resolve(input), run = JSON.parse(readFileSync(join(root, 'results.json'), 'utf8'))
  const browser = formats.includes('svg') || formats.includes('png') ? await chromium.launch({ headless: true, executablePath: process.env.TRIDENT_CHROMIUM_EXECUTABLE ?? defaultChromium(chromium) }) : undefined
  const context = await browser?.newContext({ javaScriptEnabled: false })
  await context?.route('**/*', route => route.abort())
  const reader = formats.includes('png') ? new PngTextReader() : undefined
  try {
    await reader?.start()
    const result = await reassessDrawingRun(run, root, formats, context, reader, svgTimeoutMs)
    reserveResultDirectory(destination)
    cpSync(join(root, 'outputs'), join(destination, 'outputs'), { recursive: true })
    atomicWrite(join(destination, 'results.json'), JSON.stringify(result, null, 2) + '\n')
  } finally { await reader?.close(); await context?.close(); await browser?.close() }
}
