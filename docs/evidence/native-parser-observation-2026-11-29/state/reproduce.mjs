// Portable reproduction of the historical seven-callback feasibility proof.
// This is an audit prototype, not a benchmark collector or the production view.
import { expect } from 'bun:test'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL, fileURLToPath } from 'node:url'
import vm from 'node:vm'
import ts from 'typescript'
import { verifyProvidedCommunityArtifact } from '../../../../unified/community.ts'
import { projectPublicDatabase } from '../../../../unified/upstream-fidelity-projection.mjs'
import { projectDocuments } from './prototype-documents.mjs'

const usage = 'bun reproduce.mjs --frozen-prepared FROZEN927.json --candidate-prepared LOCALE78.json --upstream PINNED_MERMAID_CHECKOUT --out FRESH_DIRECTORY'
const args = process.argv.slice(2)
if (args.length === 1 && args[0] === '--help') { console.log(usage); process.exit(0) }
const options = new Map()
for (let index = 0; index < args.length; index += 2) {
  const flag = args[index], value = args[index + 1]
  if (!['--frozen-prepared', '--candidate-prepared', '--upstream', '--out'].includes(flag) || !value || options.has(flag)) throw Error(usage)
  options.set(flag, value)
}
if (options.size !== 4) throw Error(usage)
const read = path => JSON.parse(readFileSync(path, 'utf8'))
const fixture = read(fileURLToPath(new URL('../../../../tests/fixtures/agentic-head-state-observation.json', import.meta.url)))
const identity = read(fileURLToPath(new URL('./source-identity.json', import.meta.url)))
const selected = Object.values(fixture.records).filter(record => record.originalCallback)
const sha256 = path => createHash('sha256').update(readFileSync(path)).digest('hex')
const upstream = resolve(options.get('--upstream')), out = resolve(options.get('--out'))
for (const file of identity.selectedTestFiles) if (sha256(resolve(upstream, file.path)) !== file.sha256) throw Error('Original test bytes differ: ' + file.path)
mkdirSync(out)
const summary = []
for (const [label, preparedFile, artifactIndex] of [
  ['frozen927', options.get('--frozen-prepared'), 0],
  ['locale78', options.get('--candidate-prepared'), 1],
]) {
  const artifact = read(preparedFile).find(peer => peer.node.id === 'adewale/agentic-mermaid')?.artifact
  const expected = fixture.artifacts[artifactIndex]
  if (!artifact?.candidate || sha256(artifact.candidate.tarball) !== expected.archiveSha256 || artifact.candidate.sha256 !== expected.archiveSha256 || artifact.revision !== expected.revision) throw Error('Archive identity differs from retained State evidence')
  verifyProvidedCommunityArtifact(artifact)
  const manifest = read(resolve(artifact.root, 'package.json'))
  const api = await import(pathToFileURL(resolve(artifact.root, manifest.exports['.'].import)).href)
  const results = []
  for (const file of identity.selectedTestFiles) {
    const original = readFileSync(resolve(upstream, file.path), 'utf8')
    const ast = ts.createSourceFile(file.path, original, ts.ScriptTarget.Latest, true)
    let code = original
    for (const node of ast.statements.filter(ts.isImportDeclaration).reverse()) code = code.slice(0, node.getStart(ast)) + code.slice(node.end)
    const callbacks = [], suites = []
    let view
    const it = (name, run) => callbacks.push({ name: [...suites.map(suite => suite.name), name].join(' '), run, hooks: suites.flatMap(suite => suite.hooks) })
    it.each = values => (name, run) => {
      for (const value of values) it(name.replace(/%s/, String(value)), () => run(...(Array.isArray(value) ? value : [value])))
    }
    it.skip = () => {}; it.todo = () => {}
    const describe = (name, run) => { suites.push({ name, hooks: [] }); run(); suites.pop() }
    describe.skip = () => {}
    const fail = reason => { throw Error(reason) }
    const parser = {
      yy: undefined,
      parse(source) {
        const entry = selected.find(record => record.originalCallback.file === file.path && record.source === source)
        if (!entry) throw Error('Unexpected original parse argument')
        // Only published package-root APIs produce the candidate data.
        const editing = api.parseRegisteredMermaid(source), events = []
        if (!editing.ok || editing.value.body.kind !== 'state') throw Error('The public editing parse did not retain a State body')
        api.withParserObservation('state', event => events.push(event), () => api.renderMermaidASCII(source))
        const base = projectPublicDatabase('agentic', 'state', editing.value.body, fail, fail, 'adewale/agentic-mermaid', manifest.version)
        const documents = projectDocuments(events.map(({ text: _text, ...event }) => event))
        view = {
          ...base,
          getStates: () => new Map([...base.getStates()].map(([id, value]) => {
            const record = { ...value }
            if (documents.has(id)) {
              const document = documents.get(id)
              if (document instanceof Error) throw document
              record.doc = document
            }
            return [id, record]
          })),
        }
        return true
      },
    }
    // Preserve the original callback assertions and lexical beforeEach setup;
    // replace imports with the existing native projection + audit-only doc seam.
    const context = vm.createContext({
      describe, it, test: it, beforeEach: run => suites.at(-1).hooks.push(run), beforeAll: () => {}, afterEach: () => {}, afterAll: () => {},
      setConfig: () => {}, parser, stateDiagram: { parser }, DEFAULT_DIAGRAM_DIRECTION: 'TB', expect,
      StateDB: class { clear() {} getStates() { return view.getStates() } getRelations() { return view.getRelations() } },
    })
    vm.runInContext(ts.transpile(code, { target: ts.ScriptTarget.ES2022 }), context)
    for (const entry of selected.filter(record => record.originalCallback.file === file.path)) {
      const callback = callbacks.find(item => item.name.replace(/\s+/g, ' ').trim() === entry.originalCallback.name.replace(/\s+/g, ' ').trim())
      if (!callback) throw Error('Original callback not found: ' + entry.originalCallback.name)
      for (const hook of callback.hooks) hook()
      try { callback.run(); results.push({ ...entry.originalCallback, status: 'all-original-assertions-pass' }) }
      catch (error) { results.push({ ...entry.originalCallback, status: 'failed', error: String(error.message) }) }
    }
  }
  summary.push({ label, artifact: expected, operation: 'withParserObservation(state, renderMermaidASCII)', callbacks: results })
  console.log(label + ': ' + results.filter(result => result.status === 'all-original-assertions-pass').length + '/' + selected.length + ' original callbacks pass')
}
writeFileSync(resolve(out, 'prototype-results.json'), JSON.stringify(summary, null, 2) + '\n')
if (summary.some(row => row.callbacks.length !== selected.length || row.callbacks.some(callback => callback.status !== 'all-original-assertions-pass'))) process.exitCode = 1
