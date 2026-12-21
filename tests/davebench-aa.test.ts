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
