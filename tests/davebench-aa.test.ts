import { expect, test } from 'bun:test'
import { davebenchAa, renderDavebenchAa } from '../unified/davebench-aa.ts'
import { campaignPlan, planDigest } from '../unified/campaign-plan.ts'

const project = 'peer', cases = ['one', 'two']
const collection = (offset: number) => ({ schema: 'fixture', state: 'complete', plan: campaignPlan([{ project, format: 'svg', version: '1' }], cases, 3, { sources: ['flowchart TD\nA-->B', 'sequenceDiagram\nA->>B:hi'] }), corpus: { occurrences: 2, families: ['flowchart', 'sequence'] }, method: { admission: 'same', clock: 'API' }, environment: { engine: 'bun', version: '1.4.4' }, workerIdentities: [{ project, runtime: { engine: 'node', version: '24', executable: '/node' } }], artifactIdentities: [{ project, version: '1', identity: planDigest({ bytes: { module: 'b'.repeat(64), closure: 'c'.repeat(64) }, invocation: { adapter: 'fixture' } }), bytes: { module: 'b'.repeat(64), closure: 'c'.repeat(64) }, invocation: { adapter: 'fixture' } }], blocked: [], runs: [1, 2, 3].map(run => ({ project, version: '1', format: 'svg', run, boundary: 'persistent Node public SVG API', attempted: 2, completed: 2, failed: 0, timeouts: 0, totalMs: 10 + offset, failures: {}, inputMs: [run + offset, 10 + run + offset] })) })

test('A/A reports both replica rows and observed noise on equal inputs without merging boundaries', () => {
  const report = davebenchAa(collection(0), collection(1), project)
  expect(report.families[0]).toMatchObject({ family: 'flowchart', inputs: 1, ratio: 1.5, range: [2 / 3, 4], replicas: [{ replica: 'A0', medianMs: 2 }, { replica: 'A1', medianMs: 3 }] })
  expect(report.inputs[1]).toMatchObject({ id: 'two', a0Ms: [11, 12, 13], a1Ms: [12, 13, 14] })
  expect(renderDavebenchAa(report)).toContain('| A0 | 1 | 2.0000 |')
  expect(renderDavebenchAa(report)).toContain('| A1 | 1 | 3.0000 |')
})

test('a changed artifact, runtime, public boundary, planned input, or legacy timing cannot become A/A noise', () => {
  for (const mutate of [
    (b: any) => { b.artifactIdentities[0].identity = 'b'.repeat(64) },
    (b: any) => { delete b.artifactIdentities },
    (b: any) => { b.artifactIdentities[0].bytes.module = 'd'.repeat(64) },
    (b: any) => { b.environment.engine = 'node' },
    (b: any) => { b.workerIdentities[0].runtime.version = '25' },
    (b: any) => { delete b.workerIdentities },
    (b: any) => { b.workerIdentities.push({ project, runtime: { engine: 'node', version: '25', executable: '/node' } }) },
    (b: any) => { for (const run of b.runs) run.boundary = 'Chromium public SVG API' },
    (b: any) => { b.plan = campaignPlan([{ project, format: 'svg', version: '1' }], cases, 3, { sources: ['changed', 'source'] }) },
    (b: any) => { for (const run of b.runs) delete run.inputMs },
  ]) {
    const b = collection(1); mutate(b)
    expect(() => davebenchAa(collection(0), b, project)).toThrow()
  }
})

test('A/A uses the same median of per-input repeats as equal-work speed rows', () => {
  const a: any = collection(0), b: any = collection(0)
  const c = ['first', 'second', 'third']
  for (const item of [a, b]) {
    item.plan = campaignPlan([{ project, format: 'svg', version: '1' }], c, 3, { sources: ['a', 'b', 'c'] })
    item.corpus = { occurrences: 3, families: ['flowchart', 'flowchart', 'flowchart'] }
    for (const run of item.runs) { run.attempted = 3; run.completed = 3 }
  }
  a.runs[0].inputMs = [1, 1, 100]; a.runs[1].inputMs = [100, 1, 1]; a.runs[2].inputMs = [100, 100, 100]
  for (const run of b.runs) run.inputMs = [2, 2, 2]
  expect(davebenchAa(a, b, project).families[0]).toMatchObject({ ratio: 0.02, replicas: [{ replica: 'A0', medianMs: 100 }, { replica: 'A1', medianMs: 2 }] })
})

test('the observed family envelope covers the same central estimator when run medians do not', () => {
  const a: any = collection(0), b: any = collection(0), c = ['one', 'two', 'three', 'four', 'five']
  for (const item of [a, b]) {
    item.plan = campaignPlan([{ project, format: 'svg', version: '1' }], c, 3, { sources: c })
    item.corpus = { occurrences: 5, families: c.map(() => 'flowchart') }
    for (const run of item.runs) { run.attempted = 5; run.completed = 5 }
  }
  a.runs[0].inputMs = [1, 1, 100, 100, 100]; a.runs[1].inputMs = [1, 100, 1, 100, 100]; a.runs[2].inputMs = [100, 1, 1, 100, 100]
  for (const run of b.runs) run.inputMs = [2, 2, 2, 2, 2]
  const row = davebenchAa(a, b, project).families[0]!
  expect(row).toMatchObject({ ratio: 2, range: [0.02, 2], replicas: [{ replica: 'A0', medianMs: 1, repeatsMs: [100, 100, 100] }, { replica: 'A1', medianMs: 2 }] })
})
