// Exact public/native model and existing-view observations, not a source parser.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
const [tridentArg, preparedFile, referenceArg, outArg] = process.argv.slice(2)
if (!tridentArg || !preparedFile || !referenceArg || !outArg) throw Error('Expected TRIDENT PREPARED REFERENCE NEW_DIRECTORY')
const trident = resolve(tridentArg), out = resolve(outArg)
mkdirSync(out)
const peer = JSON.parse(readFileSync(preparedFile)).find(row => row.node.id === 'adewale/agentic-mermaid'), artifact = peer.artifact
const { verifyProvidedCommunityArtifact } = await import(pathToFileURL(resolve(trident, 'unified/community.ts')).href)
verifyProvidedCommunityArtifact(artifact)
const archiveSha256 = createHash('sha256').update(readFileSync(artifact.candidate.tarball)).digest('hex')
if (artifact.version !== '0.6.0' || artifact.revision !== '9dd3e47360a3a96c0c10aabb943b342bb650a5bb' || archiveSha256 !== '465da08702279d5f5812cbd74cf5edf32abc67f9437cecedd450638d4ea377e1' || artifact.candidate.sha256 !== archiveSha256) throw Error('Different exact artifact')
const manifest = JSON.parse(readFileSync(resolve(artifact.root, 'package.json')))
const rootEntry = resolve(artifact.root, manifest.exports['.'].import), coreEntry = resolve(artifact.root, manifest.exports['./agent/core'].import)
const jobFile = resolve(out, 'job.json')
writeFileSync(jobFile, JSON.stringify({ reference: resolve(referenceArg), files: [], audit: resolve(out, 'audit.jsonl'), target: { tool: 'agentic', project: 'adewale/agentic-mermaid', version: artifact.version, entry: coreEntry, observationEntry: rootEntry } }))
process.env.TRIDENT_FIDELITY_JOB = jobFile
const api = await import(pathToFileURL(rootEntry).href)
const runtime = await import(pathToFileURL(resolve(trident, 'unified/mermaid-fidelity/runtime.ts')).href)
const { nativeSchemaView } = await import(pathToFileURL(resolve(trident, 'unified/mermaid-fidelity/schema-views.mjs')).href)
// Same native container tags as the existing runtime-probe.mjs workflow.
const tagged = value => JSON.parse(JSON.stringify(value, function (key, item) {
  const native = this[key]
  if (native instanceof Date) return { $date: native.getTime() }
  if (item instanceof Map) return { $map: [...item] }
  if (item instanceof Set) return { $set: [...item] }
  if (typeof item === 'function') return { $function: true, arity: item.length }
  if (item === undefined) return { $undefined: true }
  if (typeof item === 'number' && !Number.isFinite(item)) return { $number: String(item) }
  return item
}))
const observe = run => { try { return { outcome: 'returned', value: tagged(run()) } } catch (error) { return { outcome: 'threw', name: error.name, message: error.message } } }
const hooks = { unavailable: reason => { throw Error('GAP: ' + reason) }, unsupported: reason => { throw Error('UNSUPPORTED: ' + reason) }, version: artifact.version }
const fixtures = [
  { id: 'written-icon-text', source: 'architecture-beta\nservice api "API"[Application]' },
  { id: 'no-icon-text', source: 'architecture-beta\nservice api[Application]' },
  { id: 'icon-name', source: 'architecture-beta\nservice api(server)[Application]' },
]
const rows = []
await runtime.initialize()
try {
  for (const fixture of fixtures) {
    const row = { ...fixture, public: observe(() => api.parseRegisteredMermaid(fixture.source)) }
    try {
      const raw = runtime.probeNative('architecture', fixture.source)
      const view = nativeSchemaView('adewale/agentic-mermaid', 'architecture', raw, hooks)
      row.native = tagged(raw)
      row.nativeService = observe(() => raw.services.find(item => item.id === 'api'))
      row.viewIconText = observe(() => view.getServices().find(item => item.id === 'api').iconText)
      row.viewIcon = observe(() => view.getServices().find(item => item.id === 'api').icon)
      row.viewEdges = observe(() => view.getServices().find(item => item.id === 'api').edges)
    } catch (error) { row.nativeError = { name: error.name, message: error.message } }
    rows.push(row)
  }
} finally { runtime.shutdown() }
verifyProvidedCommunityArtifact(artifact)
const report = { protocol: 'trident-exact-agentic-architecture-absence-review-v1', artifact: { version: artifact.version, revision: artifact.revision, archiveSha256, installedClosureSha256: artifact.installedClosureSha256 }, rows }
writeFileSync(resolve(out, 'observations.json'), JSON.stringify(report, null, 2) + '\n')
console.log(JSON.stringify(rows.map(({ id, nativeService, viewIconText, viewIcon, viewEdges, nativeError }) => ({ id, nativeService, viewIconText, viewIcon, viewEdges, nativeError })), null, 2))
