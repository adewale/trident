import { expect, test } from 'bun:test'
import { parseAgenticSource } from '../unified/mermaid-fidelity/agentic-parser.mjs'
import { nativeSchemaView } from '../unified/mermaid-fidelity/schema-views.mjs'

const capture = require('./fixtures/agentic-head-sequence-observations.json')
const hooks = { unavailable: (why: string): never => { throw Error('gap: ' + why) }, unsupported: (why: string): never => { throw Error('unsupported: ' + why) } }
const row = (name: string) => capture.rows.find((r: any) => r.name === name)
function parsed(name: string, mutateEvents?: (events: any[]) => void, mutateEditing?: (editable: any) => void) {
  const r = row(name), events = structuredClone(r.strict.events), editable = structuredClone(r.registered.value)
  mutateEvents?.(events); mutateEditing?.(editable)
  const strict = (source: string) => {
    expect(source).toBe(r.source)
    if (!r.strict.ok) throw Object.assign(Error(r.strict.error), { name: 'MermaidSyntaxError' })
    return structuredClone(r.strict.value)
  }
  return parseAgenticSource({ parseSequenceDiagram: strict, parseRegisteredMermaid: (source: string) => { expect(source).toBe(r.source); return editable } }, 'sequence', r.source, {
    parseSequenceDiagram: strict,
    withParserObservation: (family: string, observer: (event: any) => void, call: () => any) => { expect(family).toBe('sequence'); events.forEach(observer); return call() },
  })!
}
const view = (p: ReturnType<typeof parsed>) => nativeSchemaView('adewale/agentic-mermaid', 'sequence', { ...p.model, nativeParser: p.operation, editingModel: p.editingModel, editingComments: p.editingComments, editingIgnoredStatements: p.editingIgnoredStatements, nativeParserObservation: p.observation }, hooks)

for (const [name, expected] of [
  ['original: should handle special characters in loop', [5, 10, 6, 11]],
  ['original: should handle special characters in opt', [5, 15, 6, 16]],
  ['original: should handle no-label opt', [5, 15, 6, 16]],
] as const) test('native successful ignored statements preserve exact sequence order: ' + name, () => {
  const p = parsed(name)
  expect(p.editingIgnoredStatements).toEqual(['# comment'])
  const messages = view(p).getMessages()
  expect(messages.map((m: any) => m.type)).toEqual(expected)
  expect(messages.map((m: any) => m.id)).toEqual(['0', '1', '2', '3'])
  expect(messages.filter((m: any) => m.from).map((m: any) => m.message)).toEqual(['Hello Bob, how are you?', 'I am good thanks!'])
})

test('successful native model equality does not turn opaque controls into ignored statements', () => {
  expect(row('baseline').strict.value).toEqual(row('autonumber off before message').strict.value)
  for (const name of ['autonumber off before message', 'autonumber on then off before message', 'loop autonumber off', 'loop autonumber active', 'loop title', 'loop existing actor properties', 'loop box declaration']) {
    expect(parsed(name).editingIgnoredStatements).toEqual([])
  }
})

test('native unrecognized-before-throw never publishes a successful ignored classification', () => {
  expect(row('loop unknown malformed statement').strict.events.some((e: any) => e.kind === 'unrecognized')).toBe(true)
  expect(() => parsed('loop unknown malformed statement')).toThrow('SEQUENCE_UNSUPPORTED_STATEMENT')
  expect(() => parsed('opaque rect containing a message')).toThrow()
})

test('native ignored association fails closed for incomplete, ambiguous or mutating traces', () => {
  const name = 'original: should handle special characters in loop'
  for (const mutate of [
    (events: any[]) => { events.splice(events.findIndex(e => e.kind === 'unrecognized'), 1) },
    (events: any[]) => { events.find(e => e.kind === 'unrecognized').family = 'class' },
    (events: any[]) => { events.find(e => e.kind === 'unrecognized').source.unit = 'physical' },
    (events: any[]) => { events.find(e => e.kind === 'unrecognized').source.line = 0 },
    (events: any[]) => { events.splice(events.findIndex(e => e.kind === 'unrecognized') + 1, 0, { family: 'sequence', unit: 'mutation', kind: 'unexpected-write', value: {} }) },
    (events: any[]) => { events.push(structuredClone(events.find(e => e.kind === 'unrecognized'))) },
  ]) {
    const p = parsed(name, mutate)
    expect(p.editingIgnoredStatements).toEqual([])
    expect(() => view(p).getMessages()).toThrow('unsupported:')
  }
  const p = parsed(name, undefined, editable => {
    const fragment = editable.value.body.statements.find((s: any) => s.kind === 'fragment')
    const opaque = fragment.fragment.branches[0].statements.find((s: any) => s.statement.kind === 'opaque-block')
    fragment.fragment.branches[0].statements.push(structuredClone(opaque))
  })
  expect(p.editingIgnoredStatements).toEqual([])
  expect(() => view(p).getMessages()).toThrow('unsupported:')
})

test('a hash entity remains a message; nested comments preserve notes and activation order', () => {
  expect(parsed('hash entity message label').editingIgnoredStatements).toEqual([])
  const p = parsed('nested notes and activation beside hash comment')
  expect(p.editingIgnoredStatements.length).toBeGreaterThan(0)
  const messages = view(p).getMessages()
  expect(messages.some((m: any) => m.type === 2)).toBe(true)
  expect(messages.some((m: any) => m.type === 17)).toBe(true)
  expect(messages.some((m: any) => m.type === 18)).toBe(true)
})
