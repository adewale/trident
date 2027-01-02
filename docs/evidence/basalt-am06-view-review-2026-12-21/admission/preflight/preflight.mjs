import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'
const collector = '/workspace/basalt-lanes/view-qualified', expectedCollector = 'dbf2015f0523686928b0a1823314511774083748'
const upstream = '/workspace/basalt-tools/mermaid-fidelity-source', reference = '/workspace/basalt-tools/mermaid-oracle', runtime = '/workspace/basalt-tools/mermaid-fidelity-runtime'
const prepared = '/workspace/basalt-tools/reference-A0/community-prepared.json', output = '/workspace/basalt-tools/collections/fidelity-am06-reviewed-dbf2015'
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim()
const hash = p => createHash('sha256').update(readFileSync(p)).digest('hex')
if (git(collector, 'rev-parse', 'HEAD') !== expectedCollector || git(collector, 'status', '--porcelain=v1')) throw Error('Collector not frozen/clean')
if (git(upstream, 'rev-parse', 'HEAD') !== '2086904e76c692331e34a45d7cc3bc30860d040e' || git(upstream, 'status', '--porcelain=v1')) throw Error('Pinned source not frozen/clean')
if (existsSync(output)) throw Error('Fresh output already exists')
const local = path => import(pathToFileURL(resolve(collector, path)).href)
const { verifyProvidedCommunityArtifact } = await local('unified/community.ts')
const { inventoryOriginalDeclarations } = await local('unified/upstream-fidelity-census.ts')
const { qualifyOriginalRuntime } = await local('unified/upstream-runtime-qualification.ts')
const { fidelityControlIdentity } = await local('unified/fidelity-control.ts')
const { runtimeIdentity } = await local('portable/artifacts.ts')
const { unreviewedViewGap } = await local('unified/mermaid-fidelity/views/reviewed-versions.mjs')
const peer = JSON.parse(readFileSync(prepared)).find(row => row.node.id === 'adewale/agentic-mermaid'), artifact = peer.artifact
verifyProvidedCommunityArtifact(artifact)
const archiveSha256 = hash(artifact.candidate.tarball)
if (artifact.version !== '0.6.0' || artifact.revision !== '9dd3e47360a3a96c0c10aabb943b342bb650a5bb' || archiveSha256 !== '465da08702279d5f5812cbd74cf5edf32abc67f9437cecedd450638d4ea377e1') throw Error('Wrong original archive')
const gap = unreviewedViewGap(peer.node.id, artifact.version, artifact.revision, undefined, archiveSha256)
if (gap) throw Error(gap)
qualifyOriginalRuntime(upstream, runtime, process.env.NODE_BIN ?? 'node')
const files = inventoryOriginalDeclarations(upstream).files.filter(f => /^packages\/[^/]+\/(?:src|tests)\//.test(f.path)).map(f => ({ ...f, absolute: resolve(upstream, f.path) }))
if (files.length !== 352) throw Error('Unexpected full selected files: ' + files.length)
const engine = runtimeIdentity(process.env.NODE_BIN ?? 'node')
const pin = git(upstream, 'rev-parse', 'HEAD')
const identity = fidelityControlIdentity(upstream, reference, runtime, files, pin, engine)
const report = { utc: new Date().toISOString(), collector, collectorRevision: expectedCollector, collectorClean: !git(collector,'status','--porcelain=v1'), upstream, pin, upstreamClean: !git(upstream,'status','--porcelain=v1'), reference, runtime, prepared, preparedSha256: hash(prepared), artifact: { version: artifact.version, revision: artifact.revision, archiveSha256, installedClosureSha256: artifact.installedClosureSha256 }, selectedFiles: files.map(f => f.path), selectedFileCount: files.length, engine, bun: { version: Bun.version, executable: process.execPath, sha256: hash(process.execPath) }, controlIdentity: identity, out: output, command: ['bun','commands.ts','mermaid:fidelity','--upstream',upstream,'--reference',reference,'--runtime',runtime,'--prepared',prepared,'--projects','adewale/agentic-mermaid','--workers','2','--timeout-minutes','60','--out',output], launched: false }
writeFileSync('/workspace/basalt-tools/am06-reviewed-preflight-dbf2015.json', JSON.stringify(report, null, 2) + '\n')
console.log(JSON.stringify({ collectorRevision: report.collectorRevision, collectorClean: report.collectorClean, selectedFileCount: report.selectedFileCount, controlIdentity: report.controlIdentity, out: report.out, launched: false }))
