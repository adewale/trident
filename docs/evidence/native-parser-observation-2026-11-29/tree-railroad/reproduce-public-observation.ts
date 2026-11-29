// Reproduce only the published native operation. Never prepend headers,
// recognize box grammar, import a private parser, or fabricate an exception.
import { readFileSync } from 'node:fs'
import { resolve, relative } from 'node:path'
import { pathToFileURL } from 'node:url'
import { verifyBenchmarkArtifact } from '../../../../unified/benchmark-versions.ts'

const [preparedFile, family, sourceFile] = process.argv.slice(2)
if (!preparedFile || !sourceFile || !['treeview', 'railroad'].includes(family ?? '')) throw Error('Use: bun reproduce-public-observation.ts PREPARED_JSON treeview|railroad EXACT_SOURCE_FILE')
const peers = JSON.parse(readFileSync(preparedFile, 'utf8'))
const peer = peers.find((row: any) => row.node.id === 'adewale/agentic-mermaid')
if (!peer?.artifact?.candidate) throw Error('The prepared list needs the reviewed Agentic candidate archive')
verifyBenchmarkArtifact(peer, peer.node)
const artifact = peer.artifact, root = artifact.root
const manifest = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'))
const exposed = manifest.exports?.['.']
const entry = typeof exposed === 'string' ? exposed : exposed?.import ?? exposed?.default
if (typeof entry !== 'string' || !entry.startsWith('./')) throw Error('The package has no declared relative public root import')
const absolute = resolve(root, entry), local = relative(root, absolute)
if (!local || local.startsWith('..')) throw Error('The declared public root is outside the verified package')
const api = await import(pathToFileURL(absolute).href)
if (typeof api.withParserObservation !== 'function' || typeof api.parseRegisteredMermaid !== 'function') throw Error('Published root observation entrypoints are unavailable')
const source = readFileSync(sourceFile, 'utf8'), events: unknown[] = []
const native = api.withParserObservation(family, (event: unknown) => events.push(event), () => api.parseRegisteredMermaid(source))
console.log(JSON.stringify({ artifact: { project: peer.node.id, version: artifact.version, revision: artifact.revision, archiveSha256: artifact.candidate.sha256 }, publicExport: '.', packageRelativeEntry: local, family, source, native, events }, (_key, value) => value instanceof Map ? { $map: [...value] } : value instanceof Set ? { $set: [...value] } : value, 2))
