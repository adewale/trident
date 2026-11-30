import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { verifyProvidedCommunityArtifact } from '../../../../unified/community.ts'

const usage = 'bun probe.ts --frozen-prepared FROZEN927.json --candidate-prepared LOCALE78.json --out FRESH_DIRECTORY'
if (process.argv.slice(2).join(' ') === '--help') { console.log(usage); process.exit(0) }
const args = process.argv.slice(2), options = new Map<string, string>()
for (let index = 0; index < args.length; index += 2) {
  const flag = args[index]!, value = args[index + 1]
  if (!['--frozen-prepared', '--candidate-prepared', '--out'].includes(flag) || !value || options.has(flag)) throw Error(usage)
  options.set(flag, value)
}
if (options.size !== 3) throw Error(usage)
const out = resolve(options.get('--out')!)
mkdirSync(out)
const prepared = [['frozen927', options.get('--frozen-prepared')!], ['locale78', options.get('--candidate-prepared')!]]
const identities: Record<string, { revision: string; sha256: string }> = {
  frozen927: { revision: '927b907d79325d8db5b6b892f51fd7b3fd7c94d6', sha256: '98a0cc422976e479c25010ac3ebfe8b1c08a70ac26470050c6a6f92f8ce984bb' },
  locale78: { revision: 'e78e68a7448b13ff54668578e9b29ca8b59f4b6c', sha256: '3931cbb2e33af62364028ce06ac6e1e68301f53918e4b4a3952f3059df651d54' },
}

const corpusFile = resolve(import.meta.dirname, '../../../../corpus/community-corpus.json')
const bytes = readFileSync(corpusFile)
if (createHash('sha256').update(bytes).digest('hex') !== 'aa50de1e73f619c872e92b4a32716f8cec4ea24fb56d10406f462fd0275cb71a') throw Error('Corpus differs from the retained parity population')
const corpus = JSON.parse(bytes.toString())
const inputs = [...corpus.core, ...corpus.workloads] as { id: string; family: string; source: string }[]
if (inputs.some(input => typeof input.id !== 'string' || typeof input.family !== 'string' || typeof input.source !== 'string')) throw Error('Malformed corpus source')
const snapshotStats = { maps: 0, sets: 0, dates: 0, errors: 0, undefined: 0, accessors: 0, functions: 0, symbols: 0, cycles: 0 }
function snapshot(value: any, ancestors = new Set<any>()): any {
  if (value === undefined) { snapshotStats.undefined++; return { $type: 'undefined' } }
  if (typeof value === 'number' && (!Number.isFinite(value) || Object.is(value, -0))) return { $type: 'number', value: String(value), negativeZero: Object.is(value, -0) }
  if (typeof value === 'bigint') return { $type: 'bigint', value: value.toString() }
  if (typeof value === 'function') { snapshotStats.functions++; return { $type: 'function', name: value.name, arity: value.length } }
  if (typeof value === 'symbol') { snapshotStats.symbols++; return { $type: 'symbol', global: Symbol.keyFor(value), description: value.description } }
  if (value === null || typeof value !== 'object') return value
  if (ancestors.has(value)) { snapshotStats.cycles++; throw Error('Cycle in native public model') }
  const next = new Set(ancestors); next.add(value)
  if (value instanceof Map) { snapshotStats.maps++; return { $type: 'Map', entries: [...value].map(([key, item]) => [snapshot(key, next), snapshot(item, next)]) } }
  if (value instanceof Set) { snapshotStats.sets++; return { $type: 'Set', values: [...value].map(item => snapshot(item, next)) } }
  if (value instanceof Date) { snapshotStats.dates++; return { $type: 'Date', milliseconds: snapshot(value.getTime(), next) } }
  const error = value instanceof Error
  if (error) snapshotStats.errors++
  const entries = Reflect.ownKeys(value).filter(key => !(error && key === 'stack')).map(key => {
    const descriptor = Object.getOwnPropertyDescriptor(value, key)!
    if (!('value' in descriptor)) { snapshotStats.accessors++; return [snapshot(key, next), { $type: 'accessor', get: snapshot(descriptor.get, next), set: snapshot(descriptor.set, next) }] }
    return [snapshot(key, next), snapshot(descriptor.value, next)]
  })
  return { $type: error ? 'Error' : Array.isArray(value) ? 'Array' : 'Object', ...(error ? { name: value.name } : {}), entries }
}
function invoke(api: any, method: string, source: string) {
  let value: any, outcome = 'returned'
  try { value = api[method](source) } catch (error) { outcome = 'threw'; value = error }
  // Encoding failure is a failed audit, never disguised as a native refusal.
  return { outcome, snapshot: snapshot(value) }
}
function resultStatus(result: any) {
  if (result.outcome === 'threw') return 'threw'
  const ok = result.snapshot.entries?.find(([key]: any) => key === 'ok')?.[1]
  return ok === true ? 'ok:true' : ok === false ? 'ok:false' : 'model'
}
const encodingControls = [[new Map([['a', 1]]), {}], [new Set(['a']), []], [{a: undefined}, {}], [new Date(0), 0], [Array(1), [undefined]], [{a: NaN}, {a: null}]]
for (const [left, right] of encodingControls) if (JSON.stringify(snapshot(left)) === JSON.stringify(snapshot(right))) throw Error('Native snapshot collapsed distinct data')

function firstDifference(left: any, right: any, path = '$'): any {
  if (Object.is(left, right)) return undefined
  if (typeof left !== typeof right || left === null || right === null || typeof left !== 'object') return { path, root: left, lean: right }
  const lk = Object.keys(left), rk = Object.keys(right)
  if (JSON.stringify(lk) !== JSON.stringify(rk)) return { path, rootKeys: lk, leanKeys: rk }
  for (const key of lk) { const difference = firstDifference(left[key], right[key], path + '.' + key); if (difference) return difference }
}
const parsers: Record<string, string> = { class: 'parseClassDiagram', sequence: 'parseSequenceDiagram', er: 'parseErDiagram', usecase: 'parseUsecaseModel', agentflow: 'parseAgentflowModel' }
const reports: any[] = []
for (const [label, file] of prepared) {
  const artifact = JSON.parse(readFileSync(file!, 'utf8')).find((peer: any) => peer.node.id === 'adewale/agentic-mermaid').artifact
  verifyProvidedCommunityArtifact(artifact)
  const archiveSha256 = createHash('sha256').update(readFileSync(artifact.candidate.tarball)).digest('hex')
  if (archiveSha256 !== artifact.candidate.sha256 || archiveSha256 !== identities[label!]?.sha256 || artifact.revision !== identities[label!]?.revision) throw Error('Archive identity differs from the retained evidence')
  const manifest = JSON.parse(readFileSync(resolve(artifact.root, 'package.json'), 'utf8'))
  const rootEntry = manifest.exports['.'].import, leanEntry = manifest.exports['./agent/core'].import
  const root = await import(pathToFileURL(resolve(artifact.root, rootEntry)).href)
  const lean = await import(pathToFileURL(resolve(artifact.root, leanEntry)).href)
  const methods = ['parseRegisteredMermaid', ...Object.values(parsers)]
  const exported = Object.fromEntries(methods.map(method => [method, { root: typeof root[method], lean: typeof lean[method] }]))
  if (methods.some(method => typeof root[method] !== 'function' || typeof lean[method] !== 'function')) throw Error('Missing public parser')
  const rows: any[] = [], mismatches: any[] = []
  for (const input of inputs) {
    for (const method of ['parseRegisteredMermaid', ...(parsers[input.family] ? [parsers[input.family]!] : [])]) {
      const r = invoke(root, method, input.source), l = invoke(lean, method, input.source)
      const equal = JSON.stringify(r) === JSON.stringify(l)
      const row = { id: input.id, family: input.family, method, equal, rootSnapshotSha256: createHash('sha256').update(JSON.stringify(r)).digest('hex'), leanSnapshotSha256: createHash('sha256').update(JSON.stringify(l)).digest('hex'), rootOutcome: r.outcome, leanOutcome: l.outcome, rootStatus: resultStatus(r), leanStatus: resultStatus(l) }
      rows.push(row)
      if (!equal) mismatches.push({ ...row, source: input.source, firstDifference: firstDifference(r, l), root: r, lean: l })
    }
  }
  const counts = Object.fromEntries(methods.map(method => { const selected = rows.filter(row => row.method === method); return [method, { compared: selected.length, equal: selected.filter(row => row.equal).length, different: selected.filter(row => !row.equal).length, rootStatuses: Object.fromEntries(['ok:true','ok:false','model','threw'].map(status => [status, selected.filter(row => row.rootStatus === status).length])), leanStatuses: Object.fromEntries(['ok:true','ok:false','model','threw'].map(status => [status, selected.filter(row => row.leanStatus === status).length])) }] }))
  const report = { artifact: { label, version: artifact.version, revision: artifact.revision, archiveSha256, installedClosureSha256: artifact.installedClosureSha256, verifiedInstalledClosure: true, rootEntry, leanEntry }, exported, counts, mismatches, rows }
  reports.push(report)
  writeFileSync(resolve(out, label! + '.json'), JSON.stringify(report, null, 2) + '\n')
  console.log(label, JSON.stringify(counts), 'mismatches', mismatches.length)
}
writeFileSync(resolve(out, 'summary.json'), JSON.stringify({ corpus: { path: 'corpus/community-corpus.json', sha256: createHash('sha256').update(bytes).digest('hex'), occurrences: inputs.length, distinctSources: new Set(inputs.map(input => input.source)).size, families: [...new Set(inputs.map(input => input.family))] }, snapshotStats, snapshotControls: encodingControls.length, artifacts: reports.map(({ artifact, exported, counts, mismatches }) => ({ artifact, exported, counts, mismatches: mismatches.map(({ id, family, method, firstDifference }: { id: string; family: string; method: string; firstDifference: unknown }) => ({ id, family, method, firstDifference })) })) }, null, 2) + '\n')
