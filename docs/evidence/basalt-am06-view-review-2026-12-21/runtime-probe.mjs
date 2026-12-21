// Current exact-version replay of the existing historical native workflow.
// Historical scripts/captures remain unchanged.
// Run in a fresh Bun process per artifact so runtime.ts retains its real module
// ownership and lazy native readers. This is not an upstream callback collector.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { gunzipSync, gzipSync } from 'node:zlib'

const [tridentArg, jobFile, output] = process.argv.slice(2)
if (!tridentArg || !jobFile || !output) throw Error('Expected ROOT JOB OUTPUT')
const trident = resolve(tridentArg)
process.env.TRIDENT_FIDELITY_JOB = resolve(jobFile)
const runtime = await import(pathToFileURL(resolve(trident, 'unified/mermaid-fidelity/runtime.ts')).href)
const { nativeSchemaView, nativeAstView } = await import(pathToFileURL(resolve(trident, 'unified/mermaid-fidelity/schema-views.mjs')).href)
const corpus = JSON.parse(readFileSync(resolve(trident, 'corpus/community-corpus.json')))
const original = JSON.parse(gunzipSync(readFileSync(resolve(trident, 'docs/evidence/agentic-head-follow-up-2026-11-29/frozen-native-probes.json.gz'))))
const strictFixtures = JSON.parse(readFileSync(resolve(trident, 'docs/evidence/parser-version-review-2026-11-29/head-source-parser-probes.json')))
const normalize = family => ({ swimlane: 'swimlanes', git: 'gitgraph' })[family] ?? family
const probeFamily = id => id.startsWith('missing-header-') || id.startsWith('railroad-') ? 'railroad' : id.startsWith('tree-') ? 'treeview' : id.startsWith('flow-') ? 'flowchart' : id.split('-')[0]
const inputs = [...corpus.core, ...corpus.workloads].map(item => ({ ...item, family: normalize(item.family), selected: false }))
for (const [id, old] of Object.entries(original.results)) inputs.push({ id: 'review:' + id, source: old.source, family: probeFamily(id), selected: true })
for (const [family, old] of Object.entries(strictFixtures)) inputs.push({ id: 'fixture:' + family, source: old.source, family, selected: true })
const tagged = value => JSON.parse(JSON.stringify(value, function (_key, item) {
  const native = this[_key]
  if (native instanceof Date) return { $date: native.getTime() }
  if (item instanceof Map) return { $map: [...item] }
  if (item instanceof Set) return { $set: [...item] }
  if (typeof item === 'function') return { $function: true, arity: item.length }
  if (item === undefined) return { $undefined: true }
  if (typeof item === 'number' && !Number.isFinite(item)) return { $number: String(item) }
  return item
}))
function materialize(value, path = '$', ancestors = new Set()) {
  if (value === null || typeof value !== 'object') return tagged(value)
  if (ancestors.has(value)) return { $cycle: true }
  const next = new Set(ancestors); next.add(value)
  if (value instanceof Date) return { $date: value.getTime() }
  if (value instanceof Map) return { $map: [...value].map(([key, item]) => [materialize(key, path + '.key', next), materialize(item, path + '[' + String(key) + ']', next)]) }
  if (value instanceof Set) return { $set: [...value].map(item => materialize(item, path + '[]', next)) }
  const entries = Object.keys(value).map(key => {
    try {
      const item = value[key]
      return [key, typeof item === 'function' && item.length === 0 && /^get[A-Z]/.test(key) ? { $called: materialize(item.call(value), path + '.' + key + '()', next) } : materialize(item, path + '.' + key, next)]
    } catch (error) { return [key, { $error: { name: error.name, message: error.message } }] }
  })
  return { $type: Array.isArray(value) ? 'Array' : 'Object', entries }
}
const selectedVersion = JSON.parse(readFileSync(jobFile)).target?.version
if (selectedVersion !== '0.6.0') throw Error('Current review requires the exact 0.6.0 job selector')
const hooks = { unavailable: reason => { throw Error('GAP: ' + reason) }, unsupported: reason => { throw Error('UNSUPPORTED: ' + reason) }, version: selectedVersion }
const seenFamilies = new Set(), rows = []
await runtime.initialize()
try {
  for (const input of inputs) {
    const row = { id: input.id, family: input.family, source: input.source }
    try {
      const raw = runtime.probeNative(input.family, input.source)
      row.raw = tagged(raw)
      row.viewSelected = input.selected || !seenFamilies.has(input.family)
      if (row.viewSelected) {
        seenFamilies.add(input.family)
        try { row.view = materialize(nativeSchemaView('adewale/agentic-mermaid', input.family, raw, hooks)) } catch (error) { row.viewError = { name: error.name, message: error.message } }
        const astType = { railroad: 'Railroad', treeview: 'TreeView', radar: 'Radar', treemap: 'Treemap' }[input.family]
        if (astType) try { row.ast = materialize(nativeAstView('adewale/agentic-mermaid', astType, raw, hooks)) } catch (error) { row.astError = { name: error.name, message: error.message } }
      }
    } catch (error) { row.error = { name: error.name, message: error.message } }
    rows.push(row)
  }
} finally { runtime.shutdown() }
const report = { selectorVersion: selectedVersion, method: 'Actual runtime.probeNative; all corpus native carriers, then no-argument reviewed getters/nested fields for 53 review cases, five strict fixtures and first admitted corpus example per family. Lazy public renderer/layout readers run only if these selected getters request them. Existing gaps/absences retained, not treated as schema successes.', rows, counts: { sources: rows.length, nativeModels: rows.filter(row => 'raw' in row).length, nativeRefusals: rows.filter(row => row.error).length, selectedViews: rows.filter(row => row.viewSelected).length, selectedFamilies: [...seenFamilies] } }
writeFileSync(output, gzipSync(JSON.stringify(report) + '\n', { mtime: 0 }))
console.log(JSON.stringify(report.counts))
