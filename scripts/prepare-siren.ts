// An opt-in catalog for an unpublished Blood port. Keep the regular release
// inventory and its registry selection completely independent of local builds.
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { assertBenchmarkExecutionAllowed } from '../ci-policy.ts'
import { byteDigest } from '../portable/artifacts.ts'
import { verifyBenchmarkArtifact, type BenchmarkVersionRow } from '../unified/benchmark-versions.ts'
import { candidatePackage } from '../unified/candidate-packages.ts'
import { verifyCommunityBrowser, type PreparedCommunityBrowser } from '../unified/community-browser.ts'
import { main as prepare } from '../unified/prepare-artifacts.ts'
import { atomicWrite, reserveResultDirectory } from '../unified/result-storage.ts'
import type { CatalogMember } from '../unified/support.ts'
import { communityCatalogFile } from '../unified/trident-paths.ts'

const id = 'adewale/siren'
const parent = 'obsidianmd/pele'
const name = '@adewale/siren'
const usage = 'bun scripts/prepare-siren.ts --tarball FILE --revision FULL_GIT_SHA --out FRESH_DIRECTORY'

export function sirenCatalog(pkg: { name: string; version: string }, revision: string, sha256: string) {
  if (pkg.name !== name || !pkg.version.trim()) throw Error('Expected a versioned @adewale/siren archive')
  if (!/^[a-f0-9]{40}$/.test(revision) || !/^[a-f0-9]{64}$/.test(sha256)) throw Error('Invalid candidate revision or digest')
  const pele = JSON.parse(readFileSync(communityCatalogFile, 'utf8')).nodes.find((node: CatalogMember) => node.id === parent)
  if (!pele) throw Error('Pele is missing from the Trident catalog')
  const node: CatalogMember = {
    id, categories: ['renderer'], roles: ['peer'], outputs: ['svg'], relation: 'port', parent,
    comparisonBranding: { distinct: true, name: 'Siren', evidence: 'Siren README and @adewale/siren package manifest' },
    runtime: 'Blood compiled to WebAssembly (Node and browser)',
    benchmark: { adapter: 'declared', package: name, outputs: ['svg'], version: pkg.version, versionPolicy: 'recorded',
      notApplicable: { fidelity: 'Siren exposes rendering and detection only. It has no public parser-model API.' },
      api: { svg: { export: 'render', result: 'svg' } } },
  }
  const checkedAt = new Date().toISOString()
  const row: BenchmarkVersionRow = { project: id, component: 'primary', registry: 'local-candidate', package: name,
    version: pkg.version, revision, integrity: 'sha256-' + Buffer.from(sha256, 'hex').toString('base64') }
  const policy = 'Unreleased local Siren candidate. The archive digest identifies the bytes. The supplied source revision is a declaration. Pele supplies lineage only.'
  const catalog = { schemaVersion: 1, benchmarkVersionsCheckedAt: checkedAt, benchmarkVersionPolicy: policy,
    nodes: [pele, node], edges: [{ from: id, to: parent, relation: 'port' }] }
  return { node, catalog, report: { schema: 'trident-benchmark-versions-v1', checkedAt, policy, projects: 1, complete: true, rows: [row] } }
}

async function main() {
  const { values } = parseArgs({ options: { tarball: { type: 'string' }, revision: { type: 'string' }, out: { type: 'string' }, help: { type: 'boolean' } } })
  if (values.help) { console.log(usage); return }
  if (!values.tarball || !values.revision || !values.out) throw Error(usage)
  assertBenchmarkExecutionAllowed()
  const tarball = resolve(values.tarball), out = resolve(values.out), sha256 = byteDigest(tarball)
  const { node, catalog, report } = sirenCatalog(candidatePackage(tarball), values.revision, sha256)
  reserveResultDirectory(out)
  const file = join(out, 'catalog.json'), artifacts = join(out, 'artifacts')
  atomicWrite(file, JSON.stringify(catalog, null, 2) + '\n')
  await prepare(['--catalog', file, '--out', artifacts, '--projects', id, '--candidate-tarball', tarball, '--candidate-source-revision', values.revision])
  const peers: PreparedCommunityBrowser[] = JSON.parse(readFileSync(join(artifacts, 'community-browser-prepared.json'), 'utf8'))
  const peer = peers.find(p => p.node.id === id)
  if (!peer?.artifact || !peer.browser || peer.browserStatus !== 'prepared') throw Error(peer?.error ?? peer?.browserDetail ?? 'Missing Siren browser artifact')
  const archive = peer.artifact.candidate
  if (!archive || !('tarball' in archive) || archive.sha256 !== sha256 || archive.sourceRevision !== values.revision || peer.artifact.version !== node.benchmark?.version) throw Error('Prepared Siren candidate differs from the selected archive')
  verifyBenchmarkArtifact(peer, node)
  verifyCommunityBrowser(peer.browser)
  atomicWrite(join(out, 'versions.json'), JSON.stringify(report, null, 2) + '\n')
}
if (import.meta.main) await main()
