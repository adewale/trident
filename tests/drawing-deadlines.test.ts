import { expect, test } from 'bun:test'
import { chromium } from 'playwright'
import { chromiumExecutable } from './helpers/environment.ts'
import { useTempDirs } from './helpers/temp-dir.ts'
import { drawingCases } from '../fidelity/drawing/corpus.ts'
import { boundedDrawing, DrawingTimeout, replayBudget, type DrawingDeadline } from '../fidelity/drawing/deadline.ts'
import { inspectEmptySvgDrawing } from '../fidelity/drawing/empty.ts'
import { obligationControlCase } from '../fidelity/drawing/obligation-controls.ts'
import { completeSvgObligations, observeLayoutInContext } from '../fidelity/drawing/obligation-observe.ts'
import { drawingAssessmentProfiles } from '../fidelity/drawing/observer-contract.ts'
import { retainDrawingOutput } from '../fidelity/drawing/retained-output.ts'
import { unavailableStructure } from '../fidelity/drawing/structure.ts'
import { DrawingWorker } from '../fidelity/drawing/worker.ts'
import { reassessDrawingRun } from '../scripts/reassess-drawing-results.ts'
import { planDigest } from '../unified/campaign-plan.ts'

const temporary = useTempDirs('drawing-deadline-')

test('retained SVG budgets reject invalid timers and identify assessment policy only for SVG', () => {
  expect(replayBudget()).toBe(8000)
  expect(replayBudget('60000')).toBe(60000)
  for (const invalid of ['0', '', '-2', '3ms', '0.5', '2147483648', 'Infinity']) expect(() => replayBudget(invalid)).toThrow('--svg-timeout-ms')
  const standard = drawingAssessmentProfiles(['svg', 'terminal'])
  const longer = drawingAssessmentProfiles(['svg', 'terminal'], 60000)
  expect(longer.svg).not.toEqual(standard.svg)
  expect(longer.terminal).toEqual(standard.terminal)
})

test('timeout captures the stage and elapsed time, ignores late replies and preserves ordinary errors', async () => {
  let finish!: (value: string) => void
  const result = boundedDrawing('SVG label assessment', 5, () => new Promise<string>(resolve => { finish = resolve }))
  const error = await result.catch(e => e)
  expect(error).toBeInstanceOf(DrawingTimeout)
  expect(error.timeout).toMatchObject({ stage: 'SVG label assessment', budgetMs: 5 })
  expect(error.timeout.elapsedMs).toBeGreaterThan(0)
  finish('late success')
  await expect(result).rejects.toBe(error)
  await expect(boundedDrawing('SVG label assessment', 100, async () => { throw Error('ordinary failure') })).rejects.toThrow('ordinary failure')
  expect(await boundedDrawing('SVG label assessment', 100, async () => 'timely')).toBe('timely')
})

test('a layout mount timeout closes its own page and retains the structure decision', async () => {
  let closed = 0
  const context = { newPage: async () => ({ setContent: () => new Promise(() => {}), close: async () => { closed++ } }) }
  const sample = { ...obligationControlCase, geometry: ['distinct-node-bodies'] }
  const assessment = unavailableStructure(sample, 'existing decision')
  const timeouts: DrawingDeadline[] = []
  const result = await completeSvgObligations(sample, {}, { assessment }, () => observeLayoutInContext(context, sample, '<svg/>', 5), { budgetMs: 5, timeouts })
  expect(result.structure).toBe(assessment)
  expect(timeouts).toHaveLength(1)
  expect(timeouts[0]).toMatchObject({ stage: 'SVG layout mount', budgetMs: 5 })
  expect(closed).toBe(1)
})

test('empty SVG screenshots preserve inner browser timeouts', async () => {
  const timeout = Object.assign(Error('screenshot expired'), { name: 'TimeoutError' })
  const page = { evaluate: async () => ({}), locator: () => ({ screenshot: async () => { throw timeout } }) }
  const error = await inspectEmptySvgDrawing(page, obligationControlCase).catch(e => e)
  expect(error.timeout).toMatchObject({ stage: 'SVG empty canvas screenshot', budgetMs: 5000 })
})

test('worker transport records the actual drawing stage at timeout', async () => {
  const worker = new DrawingWorker([process.execPath, '-e', 'setInterval(() => {}, 1000)'])
  try {
    const result = await worker.call({ source: 'flowchart LR' }, 30)
    expect(result.failureKind).toBe('timeout')
    expect(result.timeout).toMatchObject({ stage: 'Terminal worker invocation', budgetMs: 30 })
    expect(result.timeout.elapsedMs).toBeGreaterThan(0)
  } finally { await worker.close() }
})

test('retained SVG replay can recover a verdict without replacing the captured timeout', async () => {
  const root = temporary.dir(), input = drawingCases().find(t => t.id === 'drawing:22775b7f44c796b6')!
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="50"><text x="10" y="25">A</text><text x="80" y="25">B</text></svg>'
  const record = retainDrawingOutput(root, 'fixture', input, 'svg', svg)
  const timeout = { stage: 'SVG label assessment', budgetMs: 8000, elapsedMs: 8003 }
  const row = { project: 'fixture', version: '1', format: 'svg', caseId: input.id, status: 'unknown', reason: 'expired', timeout }
  const run = { state: 'complete', updatedAt: 'original', corpus: { ids: [input.id], contractSha256: planDigest([{ id: input.id, source: input.source, expected: input.expected, sourceGaps: input.sourceGaps }]) }, outputs: [record], rows: [row] }
  const browser = await chromium.launch({ headless: true, executablePath: chromiumExecutable })
  try {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const result = await reassessDrawingRun(run, root, ['svg'], context, undefined, 60000)
    expect(result.updatedAt).toBe('original')
    expect(result.reassessment).toMatchObject({ renderersInvoked: false, svgTimeoutMs: 60000 })
    expect(result.rows[0].status).toBe('correct')
    expect(result.rows[0].timeout).toBeUndefined()
    expect(result.rows[0].originalAssessment).toMatchObject({ status: 'unknown', reason: 'expired', timeout })
    expect(run.rows[0]).toEqual(row)
  } finally { await browser.close() }
}, 30000)
