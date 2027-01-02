import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { assertTimingCollection, planDigest } from './campaign-plan.ts'
import { reserveResultDirectory } from './result-storage.ts'
import { davebenchCommonSuccess } from './davebench-common.ts'
import type { DavebenchRun } from './davebench-model.ts'

const median = (values: number[]) => { const sorted = [...values].sort((a, b) => a - b), m = Math.floor(sorted.length / 2); return sorted.length % 2 ? sorted[m]! : (sorted[m - 1]! + sorted[m]!) / 2 }
const ratio = (a0: readonly number[], a1: readonly number[]) => ({ ratio: median([...a0]) > 0 ? median([...a1]) / median([...a0]) : null, range: Math.min(...a0) > 0 ? [Math.min(...a1) / Math.max(...a0), Math.max(...a1) / Math.min(...a0)] : null })

/** Calibrate independent repetitions of the same shipped artifact. Never use a
 * candidate-vs-baseline collection as A/A or mix browser and Node boundaries. */
export function davebenchAa(a0: any, a1: any, project: string) {
  assertTimingCollection(a0); assertTimingCollection(a1)
  if (!a0.plan || !a1.plan || JSON.stringify(a0.plan.cases) !== JSON.stringify(a1.plan.cases) || a0.plan.inputsSha256 !== a1.plan.inputsSha256 || JSON.stringify(a0.corpus.families) !== JSON.stringify(a1.corpus.families)) throw Error('A/A requires the same planned source inputs and family order')
  if (a0.schema !== a1.schema || JSON.stringify(a0.method) !== JSON.stringify(a1.method) || JSON.stringify(a0.environment) !== JSON.stringify(a1.environment)) throw Error('A/A requires one runtime boundary, machine and measurement method')
  const identities = [a0, a1].map(collection => collection.artifactIdentities?.find((value: any) => value.project === project))
  if (identities.some(identity => !identity?.bytes?.module || !identity.bytes.closure || !/^[a-f0-9]{64}$/.test(identity.identity) || identity.identity !== planDigest({ bytes: identity.bytes, invocation: identity.invocation })) || identities[0].identity !== identities[1].identity) throw Error('A/A requires matching verified artifact bytes and public invocation')
  if ([a0, a1].some(collection => collection.blocked.some((row: any) => row.project === project))) throw Error('A/A selected artifact is blocked')
  const own = [a0, a1].map((collection, index) => (collection.runs as DavebenchRun[]).filter(run => run.project === project).map(run => ({ ...run, project: index ? 'A1' : 'A0' })))
  if (!own[0]!.length || !own[1]!.length) throw Error('A/A requires measured runs in both collections')
  const left = own[0]!.map(run => JSON.stringify([run.format, run.boundary])).sort(), right = own[1]!.map(run => JSON.stringify([run.format, run.boundary])).sort()
  if (JSON.stringify(left) !== JSON.stringify(right)) throw Error('A/A collections use different public boundaries')
  if (own[0]!.some(run => /persistent (?:Node|Bun)/.test(run.boundary))) {
    const runtimes = [a0, a1].map(collection => [...new Set((collection.workerIdentities ?? []).filter((worker: any) => worker.project === project).map((worker: any) => JSON.stringify(worker.runtime)))].sort())
    if (runtimes.some(values => values.length !== 1) || runtimes.some(values => values.includes(undefined)) || JSON.stringify(runtimes[0]) !== JSON.stringify(runtimes[1])) throw Error('A/A renderer worker runtimes differ or are unrecorded')
  }
  const common = davebenchCommonSuccess([...own[0]!, ...own[1]!], a0.plan.cases, a0.corpus.families)
  if (common.some(table => table.unavailable.length || table.projects.length !== 2)) throw Error('A/A requires per-input durations and three complete runs for each replica')
  const families = common.flatMap(table => [...new Set(table.rows.map(row => row.family))].map(family => {
    const ids = table.cases.filter(id => a0.corpus.families[a0.plan.cases.indexOf(id)] === family)
    const values = [own[0]!, own[1]!].map(runs => runs.filter(run => run.format === table.format && run.boundary === table.boundary).map(run => ids.length ? median(ids.map(id => run.inputMs![a0.plan.cases.indexOf(id)]!)) : null))
    const envelopes = [own[0]!, own[1]!].map(runs => {
      const repeats = runs.filter(run => run.format === table.format && run.boundary === table.boundary)
      const perInput = ids.map(id => repeats.map(run => run.inputMs![a0.plan.cases.indexOf(id)]!))
      return ids.length ? [median(perInput.map(times => Math.min(...times))), median(perInput.map(times => Math.max(...times)))] : []
    })
    const center = ['A0', 'A1'].map(replica => table.rows.find(row => row.project === replica && row.family === family)!.medianMs)
    return { format: table.format, boundary: table.boundary, family, inputs: ids.length,
      replicas: ['A0', 'A1'].map((replica, index) => ({ replica, version: identities[index].version, medianMs: center[index] ?? null, repeatsMs: values[index] })),
      ...(ids.length ? { ...ratio(envelopes[0]!, envelopes[1]!), ratio: center[0]! > 0 ? center[1]! / center[0]! : null } : { ratio: null, range: null }) }
  }))
  const inputs = common.flatMap(table => table.cases.map(id => {
    const values = [own[0]!, own[1]!].map(runs => runs.filter(run => run.format === table.format && run.boundary === table.boundary).map(run => run.inputMs![a0.plan.cases.indexOf(id)]!))
    return { id, format: table.format, boundary: table.boundary, a0Ms: values[0], a1Ms: values[1], ...ratio(values[0]!, values[1]!) }
  }))
  return { schema: 'davebench-aa-v1', project, artifactIdentity: identities[0].identity, method: 'Two independent preparations and collections of one artifact. A1/A0 ratio uses the median of per-input three-run medians on common successes, as the equal-work tables do; family range envelopes the same estimator using median(per-input minima A1)/median(per-input maxima A0) through median(per-input maxima A1)/median(per-input minima A0); per-input ranges use their three repeats directly. These are observed spreads, not confidence intervals. Zero denominator produces no ratio.', families, inputs }
}

export function renderDavebenchAa(report: ReturnType<typeof davebenchAa>) {
  const lines = ['# DaveBench A/A calibration', '', report.project, '', report.method, '', '| Boundary | Format | Family | Replica | Common inputs | Median ms | A1 / A0 | Observed range |', '|---|---|---|---|---:|---:|---:|---|']
  for (const row of report.families) for (const replica of row.replicas) lines.push(`| ${row.boundary} | ${row.format} | ${row.family} | ${replica.replica} | ${row.inputs} | ${replica.medianMs?.toFixed(4) ?? '—'} | ${row.ratio?.toFixed(4) ?? '—'} | ${row.range?.map(value => value.toFixed(4)).join('–') ?? '—'} |`)
  return lines.join('\n') + '\n'
}

export async function main(args = process.argv.slice(2)) {
  const usage = 'davebench:aa --a FIRST_RESULTS_JSON --b SECOND_RESULTS_JSON --project ID --out FRESH_DIRECTORY'
  if (args.length === 1 && args[0] === '--help') { console.log(usage + '\nReads two independent collections of the same separately prepared artifact; launches no renderers. Prepare twice and collect with the same frozen catalog, corpus and runtime.'); return }
  const options = new Map<string, string>()
  for (let i = 0; i < args.length; i += 2) { if (!['--a', '--b', '--project', '--out'].includes(args[i]!) || !args[i + 1] || options.has(args[i]!)) throw Error(usage); options.set(args[i]!, args[i + 1]!) }
  if (['--a', '--b', '--project', '--out'].some(key => !options.has(key))) throw Error(usage)
  if (resolve(options.get('--a')!) === resolve(options.get('--b')!)) throw Error('Choose two independent collections')
  const out = resolve(options.get('--out')!)
  if (existsSync(out)) throw Error('Choose a fresh output directory')
  const report = davebenchAa(JSON.parse(readFileSync(options.get('--a')!, 'utf8')), JSON.parse(readFileSync(options.get('--b')!, 'utf8')), options.get('--project')!)
  reserveResultDirectory(out)
  writeFileSync(join(out, 'results.json'), JSON.stringify(report, null, 2) + '\n')
  writeFileSync(join(out, 'report.md'), renderDavebenchAa(report))
}
if (import.meta.main) await main()
