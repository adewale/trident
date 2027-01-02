// Adapted from the existing exact successor review in ../parser-gap-closure-2026-11-29/version-review.
// Same snapshot/public/native workloads; no new parser, schema adapter or benchmark score.
// Native correctness/schema probes only; this does not run a benchmark or time it.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { gzipSync, gunzipSync } from 'node:zlib'
import { spawnSync } from 'node:child_process'

const args = process.argv.slice(2), options = new Map()
for (let index = 0; index < args.length; index += 2) {
  if (!['--trident', '--prepared', '--reference', '--out'].includes(args[index]) || !args[index + 1] || options.has(args[index])) throw Error('Expected --trident ROOT --prepared FILE --reference DIR --out NEW_DIRECTORY')
  options.set(args[index], args[index + 1])
}
if (options.size !== 4) throw Error('All four options are required')
const trident = resolve(options.get('--trident')), out = resolve(options.get('--out'))
mkdirSync(out)
const { verifyProvidedCommunityArtifact } = await import(pathToFileURL(resolve(trident, 'unified/community.ts')).href)
const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const identities = { original9dd: ['9dd3e47360a3a96c0c10aabb943b342bb650a5bb', '465da08702279d5f5812cbd74cf5edf32abc67f9437cecedd450638d4ea377e1'] }

// Preserve native containers, undefined, sparse arrays, nonfinite numbers and error
// fields. Stack paths are incidental and excluded; no native getter is evaluated.
function snapshot(value, ancestors = new Set()) {
  if (value === undefined) return { $type: 'undefined' }
  if (typeof value === 'number' && (!Number.isFinite(value) || Object.is(value, -0))) return { $type: 'number', value: String(value), negativeZero: Object.is(value, -0) }
  if (typeof value === 'bigint') return { $type: 'bigint', value: String(value) }
  if (typeof value === 'function') return { $type: 'function', name: value.name, arity: value.length }
  if (typeof value === 'symbol') return { $type: 'symbol', description: value.description, global: Symbol.keyFor(value) }
  if (value === null || typeof value !== 'object') return value
  if (ancestors.has(value)) throw Error('Native model cycle')
  const next = new Set(ancestors); next.add(value)
  if (value instanceof Map) return { $type: 'Map', entries: [...value].map(([key, item]) => [snapshot(key, next), snapshot(item, next)]) }
  if (value instanceof Set) return { $type: 'Set', values: [...value].map(item => snapshot(item, next)) }
  if (value instanceof Date) return { $type: 'Date', milliseconds: snapshot(value.getTime(), next) }
  const error = value instanceof Error
  return { $type: error ? 'Error' : Array.isArray(value) ? 'Array' : 'Object', ...(error ? { name: value.name } : {}), entries: Reflect.ownKeys(value).filter(key => !(error && key === 'stack')).map(key => {
    const descriptor = Object.getOwnPropertyDescriptor(value, key)
    return [snapshot(key, next), 'value' in descriptor ? snapshot(descriptor.value, next) : { $type: 'accessor', get: snapshot(descriptor.get, next), set: snapshot(descriptor.set, next) }]
  }) }
}
const controls = [[new Map([['a', 1]]), {}], [new Set(['a']), []], [{ a: undefined }, {}], [new Date(0), 0], [Array(1), [undefined]], [{ a: NaN }, { a: null }]]
for (const [left, right] of controls) if (JSON.stringify(snapshot(left)) === JSON.stringify(snapshot(right))) throw Error('Snapshot collapsed native data')
function invoke(api, method, source, family, observe = false) {
  const events = []
  if (typeof api[method] !== 'function') return { outcome: 'missing' }
  let value, outcome = 'returned'
  try { value = observe ? api.withParserObservation(family, event => events.push(event), () => api[method](source)) : api[method](source) }
  catch (error) { value = error; outcome = 'threw' }
  return { outcome, value: snapshot(value), ...(observe ? { events: snapshot(events) } : {}) }
}
function firstDifference(left, right, path = '$') {
  if (Object.is(left, right)) return undefined
  if (typeof left !== typeof right || left === null || right === null || typeof left !== 'object') return { path, before: left, after: right }
  if (JSON.stringify(Object.keys(left)) !== JSON.stringify(Object.keys(right))) return { path, beforeKeys: Object.keys(left), afterKeys: Object.keys(right) }
  for (const key of Object.keys(left)) { const difference = firstDifference(left[key], right[key], path + '.' + key); if (difference) return difference }
}
const corpusFile = resolve(trident, 'corpus/community-corpus.json'), corpusBytes = readFileSync(corpusFile)
if (hash(corpusBytes) !== 'aa50de1e73f619c872e92b4a32716f8cec4ea24fb56d10406f462fd0275cb71a') throw Error('Different corpus')
const corpus = JSON.parse(corpusBytes), inputs = [...corpus.core, ...corpus.workloads]
const prior = JSON.parse(gunzipSync(readFileSync(resolve(trident, 'docs/evidence/agentic-head-follow-up-2026-11-29/frozen-native-probes.json.gz'))))
if (Object.keys(prior.results).length !== 53) throw Error('Different 53-probe population')
const strictFixtures = JSON.parse(readFileSync(resolve(trident, 'docs/evidence/parser-version-review-2026-11-29/head-source-parser-probes.json')))
const strict = { class: 'parseClassDiagram', sequence: 'parseSequenceDiagram', er: 'parseErDiagram', usecase: 'parseUsecaseModel', agentflow: 'parseAgentflowModel' }
// Reuse the previously reviewed public/native capture, not another local build
// wearing its version. Historical evidence remains unchanged and byte-bound.
const previousDirectory = resolve(trident, 'docs/evidence/parser-gap-closure-2026-11-29/version-review')
const previousFile = resolve(previousDirectory, 'base9069.json.gz'), previousRuntime = resolve(previousDirectory, 'base9069-runtime.json.gz')
if (hash(readFileSync(previousFile)) !== 'e7a130b0fd2c67fb9ffc659c4d3896cffa76fa2b5c18d45ee57f00b9d81fa671' || hash(readFileSync(previousRuntime)) !== '16c5b755208a47104b61b99c07c9d746fd391f7b76c924949eeba0511765fdbe') throw Error('Different reviewed baseline capture')
const previous = JSON.parse(gunzipSync(readFileSync(previousFile)))
previous.runtime = JSON.parse(gunzipSync(readFileSync(previousRuntime)))
const reports = [previous]
for (const [label, flag] of [['original9dd', '--prepared']]) {
  const peer = JSON.parse(readFileSync(options.get(flag))).find(item => item.node.id === 'adewale/agentic-mermaid'), artifact = peer.artifact
  verifyProvidedCommunityArtifact(artifact)
  const archiveSha256 = hash(readFileSync(artifact.candidate.tarball))
  if (artifact.revision !== identities[label][0] || archiveSha256 !== identities[label][1] || archiveSha256 !== artifact.candidate.sha256) throw Error('Unreviewed artifact identity')
  const manifest = JSON.parse(readFileSync(resolve(artifact.root, 'package.json'))), rootEntry = manifest.exports['.'].import, coreEntry = manifest.exports['./agent/core'].import
  if (manifest.version !== '0.6.0' || artifact.version !== manifest.version) throw Error('Different package version')
  const root = await import(pathToFileURL(resolve(artifact.root, rootEntry)).href), core = await import(pathToFileURL(resolve(artifact.root, coreEntry)).href)
  const methods = ['parseRegisteredMermaid', ...Object.values(strict), 'parseRailroad', 'withParserObservation', 'renderMermaidASCII']
  const exports = Object.fromEntries(methods.map(method => [method, { root: typeof root[method], core: typeof core[method] }]))
  for (const method of ['parseRegisteredMermaid', ...Object.values(strict)]) if (exports[method].root !== 'function' || exports[method].core !== 'function') throw Error('Missing previously consumed public parser')
  if (exports.withParserObservation.root !== 'function' || exports.renderMermaidASCII.root !== 'function') throw Error('Missing root observation API')
  const rows = []
  for (const input of inputs) {
    for (const method of ['parseRegisteredMermaid', ...(strict[input.family] ? [strict[input.family]] : []), ...(input.family === 'railroad' && typeof root.parseRailroad === 'function' ? ['parseRailroad'] : [])]) {
      const rootValue = invoke(root, method, input.source), coreValue = invoke(core, method, input.source)
      rows.push({ id: input.id, family: input.family, source: input.source, method, root: rootValue, core: coreValue, equal: JSON.stringify(rootValue) === JSON.stringify(coreValue) })
    }
  }
  const probes = Object.fromEntries(Object.entries(prior.results).map(([id, old]) => {
    const family = id.startsWith('missing-header-') || id.startsWith('railroad-') ? 'railroad' : id.startsWith('tree-') ? 'treeview' : id.startsWith('flow-') ? 'flowchart' : id.split('-')[0]
    return [id, { source: old.source, method: old.operation, ...invoke(root, old.operation, old.source, family, true) }]
  }))
  const fixtures = Object.fromEntries(Object.entries(strictFixtures).map(([family, old]) => [family, { source: old.source, method: old.operation, strict: invoke(root, old.operation, old.source, family, true), editing: invoke(core, 'parseRegisteredMermaid', old.source) }]))
  const declarationFiles = [...new Set([manifest.exports['.'].types, manifest.exports['./agent/core'].types].filter(Boolean))]
  const declarations = declarationFiles.map(file => ({ file, sha256: hash(readFileSync(resolve(artifact.root, file))) }))
  const report = { artifact: { label, version: artifact.version, revision: artifact.revision, archiveSha256, installedClosureSha256: artifact.installedClosureSha256, verifiedInstalledClosure: true, rootEntry, coreEntry }, exports, declarations, rows, probes, fixtures }
  reports.push(report)
  writeFileSync(resolve(out, label + '.json.gz'), gzipSync(JSON.stringify(report) + '\n', { mtime: 0 }))
  console.log(label, rows.length, 'root/core comparisons;', rows.filter(row => !row.equal).length, 'mismatches;', Object.keys(probes).length, 'review probes')
  const jobFile = resolve(out, label + '-job.json'), runtimeFile = resolve(out, label + '-runtime.json.gz')
  // A fresh process uses the production runtime's real parse/carrier selection.
  // These local job paths are replay inputs, not portable artifact attestations.
  writeFileSync(jobFile, JSON.stringify({ reference: resolve(options.get('--reference')), files: [], audit: resolve(out, label + '-audit.jsonl'), target: { tool: 'agentic', project: 'adewale/agentic-mermaid', version: artifact.version, entry: resolve(artifact.root, coreEntry), observationEntry: resolve(artifact.root, rootEntry) } }))
  const child = spawnSync(process.execPath, [resolve(import.meta.dirname, 'runtime-probe.mjs'), trident, jobFile, runtimeFile], { encoding: 'utf8', env: process.env })
  if (child.status !== 0) throw Error('Native runtime probe failed: ' + child.stdout + child.stderr)
  console.log(label, child.stdout.trim())
  report.runtime = JSON.parse(gunzipSync(readFileSync(runtimeFile)))
}
const comparisons = []
for (const [left, right] of [[reports[0], reports[1]]]) {
  const before = new Map(left.rows.map(row => [row.id + '\0' + row.method, row]))
  const changed = right.rows.filter(row => before.has(row.id + '\0' + row.method) && JSON.stringify(before.get(row.id + '\0' + row.method).root) !== JSON.stringify(row.root)).map(row => ({ id: row.id, family: row.family, method: row.method, difference: firstDifference(before.get(row.id + '\0' + row.method).root, row.root) }))
  const runtimeBefore = new Map(left.runtime.rows.map(row => [row.id, row]))
  const runtimeChanged = right.runtime.rows.flatMap(row => {
    const old = runtimeBefore.get(row.id)
    if (!old) throw Error('Different runtime probe populations')
    const keys = ['raw', 'error', 'view', 'viewError', 'ast', 'astError'], differences = Object.fromEntries(keys.filter(key => JSON.stringify(old[key]) !== JSON.stringify(row[key])).map(key => [key, firstDifference(old[key], row[key])]))
    return Object.keys(differences).length ? [{ id: row.id, family: row.family, differences }] : []
  })
  comparisons.push({ before: left.artifact.label, after: right.artifact.label, commonCalls: right.rows.filter(row => before.has(row.id + '\0' + row.method)).length, addedCalls: right.rows.filter(row => !before.has(row.id + '\0' + row.method)).map(({ id, family, method }) => ({ id, family, method })), changed, changedProbes: Object.keys(right.probes).filter(id => JSON.stringify(left.probes[id]) !== JSON.stringify(right.probes[id])).map(id => ({ id, difference: firstDifference(left.probes[id], right.probes[id]) })), changedFixtures: Object.keys(right.fixtures).filter(id => JSON.stringify(left.fixtures[id]) !== JSON.stringify(right.fixtures[id])).map(id => ({ id, difference: firstDifference(left.fixtures[id], right.fixtures[id]) })), runtimeChanged })
}
const summary = { protocol: 'trident-agentic-exact-native-schema-review-v1', date: '2026-12-21', corpus: { sha256: hash(corpusBytes), entries: inputs.length, distinctSources: new Set(inputs.map(input => input.source)).size, families: [...new Set(inputs.map(input => input.family))] }, snapshotControls: controls.length, artifacts: reports.map(report => ({ artifact: report.artifact, exports: report.exports, declarations: report.declarations, counts: Object.fromEntries([...new Set(report.rows.map(row => row.method))].map(method => { const rows = report.rows.filter(row => row.method === method); return [method, { compared: rows.length, equal: rows.filter(row => row.equal).length, mismatches: rows.filter(row => !row.equal).length, rootReturned: rows.filter(row => row.root.outcome === 'returned').length, rootThrew: rows.filter(row => row.root.outcome === 'threw').length }] })), reviewProbes: Object.keys(report.probes).length, strictFixtures: Object.keys(report.fixtures).length, runtimeCounts: report.runtime.counts })), comparisons }
writeFileSync(resolve(out, 'summary.json'), JSON.stringify(summary, null, 2) + '\n')
if (reports.some(report => report.rows.some(row => !row.equal))) throw Error('Root/core native-model mismatch: inspect retained captures')
