// Review exact native values and production adapter classifications without source parsing.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { execFileSync } from 'node:child_process'
const trident = '/workspace/basalt-lanes/view-review'
const out = process.argv[2]
if (!out) throw Error('Expected fresh output directory')
mkdirSync(out)
const git = (...args) => execFileSync('git', args, { cwd: trident, encoding: 'utf8' }).trim()
const revision = git('rev-parse', 'HEAD'), dirty = git('status', '--porcelain', '--untracked-files=no')
const peer = JSON.parse(readFileSync('/workspace/basalt-tools/reference-A0/community-prepared.json')).find(row => row.node.id === 'adewale/agentic-mermaid')
const artifact = peer.artifact
const { verifyProvidedCommunityArtifact } = await import(pathToFileURL(resolve(trident, 'unified/community.ts')).href)
verifyProvidedCommunityArtifact(artifact)
if (artifact.version !== '0.6.0' || artifact.revision !== '9dd3e47360a3a96c0c10aabb943b342bb650a5bb' || artifact.candidate.sha256 !== '465da08702279d5f5812cbd74cf5edf32abc67f9437cecedd450638d4ea377e1') throw Error('Wrong exact artifact')
const manifest = JSON.parse(readFileSync(resolve(artifact.root, 'package.json')))
const rootEntry = resolve(artifact.root, manifest.exports['.'].import)
const jobFile = resolve(out, 'job.json')
writeFileSync(jobFile, JSON.stringify({ reference: '/workspace/basalt-tools/mermaid-oracle', files: [], audit: resolve(out, 'audit.jsonl'), target: { tool: 'agentic', project: 'adewale/agentic-mermaid', version: artifact.version, entry: resolve(artifact.root, manifest.exports['./agent/core'].import), observationEntry: rootEntry } }))
process.env.TRIDENT_FIDELITY_JOB = jobFile
const runtime = await import(pathToFileURL(resolve(trident, 'unified/mermaid-fidelity/runtime.ts')).href)
const { nativeSchemaView } = await import(pathToFileURL(resolve(trident, 'unified/mermaid-fidelity/schema-views.mjs')).href)
const tag = value => JSON.parse(JSON.stringify(value, function (key, item) {
  if (this[key] instanceof Map) return { $map: [...this[key]] }
  if (this[key] instanceof Set) return { $set: [...this[key]] }
  if (typeof item === 'function') return { $function: true }
  return item === undefined ? { $undefined: true } : item
}))
const observe = run => { try { return { outcome: 'returned', value: tag(run()) } } catch (error) { return { outcome: 'threw', name: error.name, message: error.message } } }
const hooks = { unavailable: why => { throw Error('GAP: ' + why) }, unsupported: why => { throw Error('UNSUPPORTED: ' + why) }, version: artifact.version }
const fixtures = [
  { id: 'event-data', family: 'eventmodeling', source: 'eventmodeling\ntf 01 ui UI\ntf 02 cmd Command ->> 01 [[Payload]]\nrf 03 evt Event ->> 02 { value: 7 }\ndata Payload\n{\nvalue: 9\n}', inspect(raw, view) {
    const state = view.getState()
    return { frames: raw.frames, fields: state.boxes.map(box => Object.fromEntries(['$type', 'sourceFrames', 'dataReference', 'dataInlineValue'].map(key => [key, observe(() => box.frame[key])]))), renderer: observe(() => state.maxR) }
  } },
  { id: 'agent-style', family: 'agentflow', source: 'agentflow-beta TB\na[A] e1@--> b[B]\nlinkStyle 0 interpolate basis stroke:red,stroke-width:3px\ne1@{ curve: basis }', inspect(raw, view) {
    return { edges: raw.graph.edges, styles: raw.graph.linkStyles, curves: raw.graph.linkCurves, fields: Object.fromEntries(['style', 'interpolate'].map(key => [key, observe(() => view.getEdges()[0][key])])), diagnostics: observe(() => view.getDiagnostics()), mappings: raw.mappings }
  } },
]
const rows = []
await runtime.initialize()
try {
  for (const { id, family, source, inspect } of fixtures) {
    rows.push({ id, family, source, result: observe(() => { const raw = runtime.probeNative(family, source); return inspect(raw, nativeSchemaView('adewale/agentic-mermaid', family, raw, hooks)) }) })
  }
} finally { runtime.shutdown() }
verifyProvidedCommunityArtifact(artifact)
if (git('rev-parse', 'HEAD') !== revision || git('status', '--porcelain', '--untracked-files=no') !== dirty) throw Error('Adapter checkout changed during probe')
const report = { adapter: { revision, dirty, qualified: !dirty }, artifact: { version: artifact.version, revision: artifact.revision, sha256: artifact.candidate.sha256, installedClosureSha256: artifact.installedClosureSha256 }, rows }
writeFileSync(resolve(out, 'observations.json'), JSON.stringify(report, null, 2) + '\n')
console.log(JSON.stringify(report, null, 2))
