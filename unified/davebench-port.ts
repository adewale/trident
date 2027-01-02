import { resolve, join } from 'node:path'
import { parseArgs } from 'node:util'
import { assertBenchmarkExecutionAllowed } from '../ci-policy.ts'
import { portIdentity, svgSession } from './port-session.ts'
import { campaignPlan, assertTimingCollection, planDigest } from './campaign-plan.ts'
import { atomicWrite, reserveResultDirectory, timingSession } from './result-storage.ts'
import { davebenchFamily, davebenchInputs, davebenchReferenceRejected } from './davebench-inputs.ts'
import { davebenchAdmissionProfile, davebenchAdmission, recordOutcome, type DavebenchRun } from './davebench-model.ts'
import { davebenchSvgValidity } from './davebench-validity.ts'
import { executionEnvironment } from './execution-environment.ts'
import { tridentDirectory } from './trident-paths.ts'

export async function main(args = process.argv.slice(2)) {
  const usage = 'davebench:port --port BUILD_DIR --out FRESH_DIR [--upstream MERMAID_CHECKOUT]'
  if (args.includes('--help')) {
    console.log(usage)
    return
  }
  assertBenchmarkExecutionAllowed()
  const { values } = parseArgs({ args, options: { port: { type: 'string' }, upstream: { type: 'string' }, out: { type: 'string' } } })
  if (!values.out || !values.port) throw Error(usage)
  const out = resolve(values.out),
    dir = resolve(values.port)
  const receipt = portIdentity(dir),
    project = receipt.id,
    version = receipt.tag ?? receipt.revision
  const start = performance.now(),
    startedAt = new Date().toISOString()
  const inputs = davebenchInputs(resolve(values.upstream ?? join(tridentDirectory, '../mermaid')))
  const referenceRejected = await davebenchReferenceRejected(inputs.cases)
  const boundary = 'Persistent port adapter including any native transport'
  const plan = campaignPlan(
    [{ project, version, format: 'svg', operand: { revision: receipt.revision, filesSha256: planDigest(receipt.files) } }],
    inputs.cases.map(x => x.id),
    3,
    {
      commit: inputs.commit,
      sources: inputs.cases,
      admission: davebenchAdmission,
      admissionProfile: davebenchAdmissionProfile,
      boundary,
    },
    'subset',
  )
  using measurement = timingSession()
  reserveResultDirectory(out)
  const runs: DavebenchRun[] = []
  const environment = executionEnvironment()
  const corpus = { commit: inputs.commit, occurrences: inputs.cases.length, families: inputs.cases.map(x => davebenchFamily(x.source)), referenceRejected }
  const method = { runs: 3, warmupsPerRun: 30, admission: davebenchAdmission, admissionProfile: davebenchAdmissionProfile, boundary }
  const save = (state: string) => {
    const report = { schema: 'davebench-port-v1', ranked: false, environment, state, receipt, plan, startedAt, elapsedMs: performance.now() - start, method, corpus, runs, blocked: [] }
    if (state === 'complete') assertTimingCollection(report)
    atomicWrite(join(out, 'results.json'), JSON.stringify(report, null, 2) + '\n')
  }
  save('running')
  for (let run = 1; run <= 3; run++) {
    const worker = svgSession('port', dir)
    try {
      await worker.ready
      for (const input of inputs.cases.slice(0, 30)) await worker.call({ source: input.source }, 'warmup:' + input.id, 15000)
      const row: DavebenchRun = { project, version, format: 'svg', run, boundary, boundaryKind: 'persistent-api', attempted: 0, completed: 0, failed: 0, timeouts: 0, totalMs: 0, failures: {}, strictXmlInvalid: 0, strictXmlReasons: {} }
      runs.push(row)
      for (const [i, input] of inputs.cases.entries()) {
        const { ms, svg, error } = await worker.call({ source: input.source }, input.id, 15000)
        if (typeof svg !== 'string') recordOutcome(row, i, input.id, { outcome: 'error', ms, error: error ?? 'No SVG' })
        else {
          const valid = davebenchSvgValidity(svg, input.source)
          recordOutcome(row, i, input.id, valid.valid ? { outcome: 'completed', ms, strictXmlInvalid: valid.strictXmlInvalid } : { outcome: 'invalid', ms, invalid: valid.reason })
        }
      }
      console.log(project, run, row.completed, row.totalMs)
      save('running')
    } finally {
      await worker.close()
    }
  }
  save('complete')
}
if (import.meta.main) await main()
