import { ProjectClock } from './project-clock.ts'
import { davebenchArtifactIdentities } from './davebench-artifact.ts'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { executionEnvironment } from './execution-environment.ts'
import { comparisonProjects } from './lineage.ts'
import { campaignPlan, assertTimingCollection } from './campaign-plan.ts'
import { atomicWrite, reserveResultDirectory, timingSession } from './result-storage.ts'
import { davebenchFamily, davebenchInputs, davebenchReferenceRejected } from './davebench-inputs.ts'
import { davebenchAdmissionProfile, davebenchAdmission, davebenchRankings, recordOutcome, type DavebenchRun } from './davebench-model.ts'
import { davebenchCommonSuccess, renderDavebenchCommon } from './davebench-common.ts'
import { tridentDirectory, communityCatalogFile } from './trident-paths.ts'
import { assertBenchmarkExecutionAllowed } from '../ci-policy.ts'
import { verifyBenchmarkArtifact, refreshBenchmarkVersions, plannedBenchmarkVersion } from './benchmark-versions.ts'
import { communityDeclaresOutput } from './community.ts'
import type { CommunityNode, PreparedCommunity } from './community-types.ts'
import { SvgCallWorker } from './svg-call-worker.ts'

export function nodeSvgProjects(nodes: CommunityNode[], included: string[], explicit = false): string[] {
  return included.filter(id => {
    const node = nodes.find(node => node.id === id)!
    if (node.benchmark?.adapter === 'source-cli') {
      if (explicit) throw Error(id + ' uses a native CLI. Choose davebench for SVG/PNG or davebench:terminal for text.')
      return false
    }
    return id !== 'mermaid-js/mermaid' && communityDeclaresOutput(node, 'svg')
  })
}

export async function main(args = process.argv.slice(2)) {
  const usage = 'davebench:node --prepared FILE --out FRESH_DIRECTORY [--upstream CHECKOUT] [--catalog FROZEN_CATALOG] [--projects IDS]'
  if (args.length === 1 && args[0] === '--help') { console.log(usage + '\nThree runs over the same pinned docs corpus and 30 warmups; persistent public Node SVG calls only. Mermaid 12 is excluded. No browser rows are merged.'); return }
  assertBenchmarkExecutionAllowed()
  const options = new Map<string, string>()
  for (let i = 0; i < args.length; i += 2) {
    if (!['--out', '--prepared', '--upstream', '--catalog', '--projects'].includes(args[i]!) || !args[i + 1] || options.has(args[i]!)) throw Error(usage)
    options.set(args[i]!, args[i + 1]!)
  }
  if (!options.has('--out') || !options.has('--prepared')) throw Error(usage)
  const out = resolve(options.get('--out')!)
  if (existsSync(out)) throw Error('Choose a fresh output directory')
  const recorded = JSON.parse(readFileSync(options.get('--catalog') ?? communityCatalogFile, 'utf8'))
  const wanted = options.get('--projects')?.split(',')
  if (wanted?.includes('mermaid-js/mermaid')) throw Error('The pinned Mermaid 12 oracle has no Node SVG boundary')
  const ids = nodeSvgProjects(recorded.nodes, comparisonProjects(recorded, wanted ?? recorded.nodes.map((node: any) => node.id)).included, !!wanted)
  if (!ids.length) throw Error('No Node SVG projects selected')
  const selected = options.has('--catalog') ? recorded : (await refreshBenchmarkVersions(recorded, ids)).catalog
  const all: PreparedCommunity[] = JSON.parse(readFileSync(options.get('--prepared')!, 'utf8'))
  const prepared = ids.map(id => {
    const node = selected.nodes.find((node: any) => node.id === id)
    if (!node || node.benchmark?.preparationError) throw Error('Node artifact selection incomplete: ' + id)
    const peers = all.filter(peer => peer.node.id === id)
    if (peers.length > 1) throw Error('Duplicate prepared Node artifact: ' + id)
    const peer: PreparedCommunity = peers[0] ?? { node, error: 'No prepared artifact supplied' }
    if (peer.artifact) verifyBenchmarkArtifact(peer, node)
    return { ...peer, node }
  })
  const inventory = davebenchInputs(resolve(options.get('--upstream') ?? join(tridentDirectory, '../mermaid')))
  const plan = campaignPlan(prepared.map(peer => ({ project: peer.node.id, version: plannedBenchmarkVersion(peer.node, peer.artifact), format: 'svg' })), inventory.cases.map(input => input.id), 3, { commit: inventory.commit, sources: inventory.cases, admission: davebenchAdmission, admissionProfile: davebenchAdmissionProfile, boundary: 'Node' }, wanted ? 'subset' : 'full')
  const referenceRejected = await davebenchReferenceRejected(inventory.cases)
  reserveResultDirectory(out)
  const startedAt = new Date().toISOString(), runs: DavebenchRun[] = [], blocked: { project: string; reason: string }[] = [], workerIdentities: any[] = [], timeoutMs = 15_000
  const families = inventory.cases.map(input => davebenchFamily(input.source))
  const clock = new ProjectClock()
  const save = (state: string) => {
    const report = { projectWallMs: clock.projectWallMs, artifactIdentities: davebenchArtifactIdentities(prepared), preparation: options.get('--prepared'), schema: 'davebench-node-v1', state, plan, startedAt, updatedAt: new Date().toISOString(), corpus: { commit: inventory.commit, occurrences: inventory.cases.length, files: inventory.files, families, referenceRejected }, environment: executionEnvironment(), workerIdentities,
      method: { runs: 3, warmupsPerRun: 30, timeoutMs, outputsRetained: false, outputsAssessed: false, admission: davebenchAdmission, admissionProfile: davebenchAdmissionProfile, elapsed: 'Awaited public Node SVG API only. Import, initialization, warmups, IPC, admission and reporting excluded. No browser timing comparison.' },
      runs, rankings: davebenchRankings(runs, inventory.cases.length), commonSuccess: davebenchCommonSuccess(runs, plan.cases, families, plan.lanes), blocked }
    if (state === 'complete') assertTimingCollection(report)
    atomicWrite(join(out, 'results.json'), JSON.stringify(report, null, 2) + '\n')
    if (state === 'complete') writeFileSync(join(out, 'families.md'), '# Node SVG family times\n\n' + renderDavebenchCommon(report.commonSuccess))
  }
  using measurement = timingSession()
  save('running')
  for (const peer of prepared) {
    using elapsed = clock.measure(peer.node.id)
    const directory = join(out, encodeURIComponent(peer.node.id)); mkdirSync(directory, { recursive: true })
    let worker: SvgCallWorker | undefined
    const open = async () => { worker = new SvgCallWorker(peer, join(directory, 'operand.json')); await worker.ready; workerIdentities.push({ project: peer.node.id, ...worker.identity }) }
    try {
      for (let round = 1; round <= 3; round++) {
        await open()
        const call = async (source: string, id: string) => {
          const result = await worker!.call(source, id, timeoutMs)
          if (result.failureKind && ['protocol', 'transport', 'closed'].includes(result.failureKind)) throw Error('Unqualified worker transport: ' + result.error)
          if (result.failureKind || result.outcome === 'timeout') { await worker!.close(); await open() }
          return result
        }
        for (const input of inventory.cases.slice(0, 30)) await call(input.source, 'warmup:' + input.id)
        const row: DavebenchRun = { project: peer.node.id, version: peer.artifact!.version, format: 'svg', run: round, boundary: 'persistent Node public SVG API', boundaryKind: 'persistent-api', attempted: 0, completed: 0, failed: 0, timeouts: 0, totalMs: 0, failures: {}, strictXmlInvalid: 0, strictXmlReasons: {} }
        runs.push(row)
        for (const [index, input] of inventory.cases.entries()) {
          recordOutcome(row, index, input.id, await call(input.source, input.id))
          if ((index + 1) % 100 === 0) save('running')
        }
        await worker!.close(); worker = undefined; save('running')
        console.log(`${peer.node.id} Node SVG ${round}/3: ${row.completed}/${row.attempted}`)
      }
    } catch (error) { blocked.push({ project: peer.node.id, reason: String(error).slice(0, 500) }); save('running') }
    finally { await worker?.close() }
  }
  save('complete')
}
if (import.meta.main) await main()
