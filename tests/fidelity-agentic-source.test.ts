import { expect, test } from 'bun:test'
import captured from './fixtures/agentic-source-models.json'
import * as agenticParser from '../unified/mermaid-fidelity/agentic-parser.mjs'
const { parseAgenticSource } = agenticParser
import { nativeSchemaView } from '../unified/mermaid-fidelity/schema-views.mjs'

const hooks = {
  unavailable: (reason: string): never => { throw Error('gap: ' + reason) },
  unsupported: (reason: string): never => { throw Error('unsupported: ' + reason) },
}
const revive = (value: any): any => {
  if (Array.isArray(value)) return value.map(revive)
  if (value && typeof value === 'object') {
    if (value.__map) return new Map(value.__map.map(([key, item]: any) => [key, revive(item)]))
    if (value.__set) return new Set(value.__set.map(revive))
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, revive(item)]))
  }
  return value
}
const operations = { class: 'parseClassDiagram', sequence: 'parseSequenceDiagram', er: 'parseErDiagram', usecase: 'parseUsecaseModel', agentflow: 'parseAgentflowModel' }
test('no jison-style location is added to Agentic parse errors, as none is added for any other candidate', () => {
  // A native error's own fields are what the tests read, for every candidate alike.
  expect(Object.keys(agenticParser)).toEqual(['parseAgenticSource'])
})
const sourceView = (family: keyof typeof operations, changes = {}) => nativeSchemaView('adewale/agentic-mermaid', family, {
  ...revive(captured[family].model),
  nativeParser: operations[family],
  editingModel: revive((captured[family] as { editingModel?: unknown }).editingModel),
  ...changes,
}, hooks)

test('Agentic source parser capability selection preserves the full input and never retries a rejection through the editing parser', () => {
  const source = '---\ntitle: Example\n---\nsequenceDiagram\nA->>B: hello'
  const seen: string[] = []
  const api = {
    parseSequenceDiagram: (text: string) => { seen.push(text); return captured.sequence.model },
    parseRegisteredMermaid: () => { seen.push('editable'); return { ok: false } },
  }
  expect(parseAgenticSource(api, 'sequence', source)?.model).toBe(captured.sequence.model)
  expect(seen).toEqual([source, 'editable'])
  expect(parseAgenticSource({}, 'sequence', source)).toBeUndefined()
  expect(parseAgenticSource(api, 'state', source)).toBeUndefined()
  api.parseSequenceDiagram = () => { throw new SyntaxError('malformed participant') }
  seen.length = 0
  expect(() => parseAgenticSource(api, 'sequence', source)).toThrow('malformed participant')
  expect(seen).toEqual([])
})

test('Agentic source classes expose native attributes, methods, annotations, styles and nested namespace declarations', () => {
  const view = sourceView('class'), c = view.getClass('C')
  expect([c.label, c.type, c.annotations, c.parent, c.cssClasses]).toEqual(['C', 'T', ['interface'], 'A.B', 'default hot'])
  expect(() => c.styles).toThrow('gap:')
  expect(sourceView('class', { classDefs: new Map() }).getClass('C').styles).toEqual(['stroke:blue'])
  expect(c.members[0].id).toBe('String name')
  expect(c.members[0].getDisplayDetails()).toEqual({ displayText: '+String name', cssStyle: '' })
  expect(c.methods[0].getDisplayDetails()).toEqual({ displayText: '+go(x: int) : bool', cssStyle: 'text-decoration:underline;' })
  expect(view.getDirection()).toBe('LR')
  expect(view.getNamespace('A').explicit).toBe(false)
  expect(view.getNamespace('A.B').explicit).toBe(true)
  expect(view.getNamespace('A').children.get('A.B').classes.get('C').id).toBe('C')
  expect(view.getRelations()[0]).toMatchObject({ id1: 'C', id2: 'D', relation: { type1: 2, type2: 'none', lineType: 0 }, title: 'owns' })
})

test('Agentic class mapping retains unknown declaration and classifier information instead of inventing it', () => {
  const view = sourceView('class', { editingModel: undefined })
  expect(view.getClass('C').members[0].getDisplayDetails().displayText).toBe('+String name')
  expect(() => view.getClass('C').label).toThrow('unsupported:')
  expect(() => view.getNamespace('A').explicit).toThrow('unsupported:')
  const model = structuredClone(captured.class.model)
  model.classes[0]!.methods[0]!.isAbstract = true
  expect(() => sourceView('class', model).getClass('C').methods[0].classifier).toThrow('unsupported:')
})

test('Agentic source sequence can observe notes, boxes and actors independently of ambiguous statement order', () => {
  const view = sourceView('sequence')
  expect(view.getNotes()[0].actor).toEqual(['A', 'B'])
  expect(view.getNotes()[0].message).toBe('hello')
  expect(view.getBoxes()[0].actorKeys).toEqual(['C'])
  expect(view.getActor('C').box.fill).toBe('red')
  expect(view.getActor('A').description).toBe('Alice')
  expect(() => view.getMessages()).toThrow('unsupported:')
  expect(view.getCreatedActors().size).toBe(0)
})

test('Agentic source sequence interleaves unambiguous notes and activation markers with native arrow ends', () => {
  const model = { ...captured.sequence.model, blocks: [], activationEvents: [{ actorId: 'C', kind: 'activate', messageIndex: 2 }] }
  const view = sourceView('sequence', { ...model, title: 'Example', editingModel: undefined })
  expect(view.getMessages().map((m: any) => [m.from, m.to, m.message, m.type])).toEqual([
    ['A', 'B', 'hello', 2], ['A', 'B', 'request', 0], ['B', undefined, '', 17],
    ['B', 'A', 'yes', 1], ['B', undefined, '', 18], ['C', undefined, '', 17], ['B', 'A', 'no', 4],
  ])
  expect(view.getDiagramTitle()).toBe('Example')
  expect(() => view.getNotes()[0].wrap).toThrow('unsupported:')
})

test('Agentic source sequence preserves exact editing-model order where semantic records exist', () => {
  const editingModel = { kind: 'sequence', participants: [], messages: [], statements: [{ kind: 'fragment', fragment: { fragmentKind: 'loop', label: 'Empty', branches: [{ messages: [] }] } }] }
  const view = sourceView('sequence', { notes: [], activationEvents: [], editingModel })
  expect(view.getMessages().map((m: any) => m.message)).toEqual(['Empty', ''])
})

test('Agentic public ER model exposes typed attributes, cardinalities and class definitions', () => {
  const view = sourceView('er'), entity = view.getEntity('A')
  expect(entity.attributes[0]).toMatchObject({ type: 'string', name: 'id', keys: ['PK'], comment: 'identifier' })
  expect(entity.cssClasses).toBe('default hot')
  expect(view.getClasses().get('hot').styles).toEqual(['fill:red'])
  expect(view.getRelationships()[0]).toMatchObject({ entityA: 'A', entityB: 'B', relSpec: { cardA: 'ZERO_OR_MORE', cardB: 'ONLY_ONE', relType: 'IDENTIFYING' } })
})

test('Agentic public UseCase model retains declaration order, source spans and typed AST tables', () => {
  const view = sourceView('usecase')
  expect(view.getActor('User').label).toBe('User')
  expect(view.getUseCase('Buy').label).toBe('Buy')
  expect(view.getRelationships()[0]).toMatchObject({ source: 'User', target: 'Buy' })
  expect(view.getAST().source).toBe(captured.usecase.source)
  expect(view.getAST().statements[0].span).toEqual([13, 25])
  expect(view.getAST().nodes.User).toMatchObject({ shape: 'actor', attrs: { kind: 'actor', actorType: 'normal' } })
  expect(JSON.parse(JSON.stringify(view.getAST())).diagramType).toBe('usecase')
})

test('Agentic public AgentFlow model uses its existing reviewed graph and metadata view', () => {
  const view = sourceView('agentflow')
  expect(view.getVertices().get('A')).toMatchObject({ id: 'A', text: 'Do', type: 'roundedRect' })
  expect(view.getEdges()[0]).toMatchObject({ start: 'A', end: 'B', type: 'arrow_point' })
})

test('Agentic HEAD typed notes and activation statements retain their source order without reading raw lines', () => {
  const capture = require('./fixtures/agentic-head-typed-sequence.json')
  const raw = { ...capture.model, nativeParser: capture.operation, editingModel: capture.editingModel }
  const view = nativeSchemaView('adewale/agentic-mermaid', 'sequence', raw, hooks)
  expect(view.getMessages().map((m: any) => [m.from, m.to, m.message, m.type])).toEqual([
    ['A', 'B', 'ready', 2], ['A', 'B', 'request', 0], ['B', undefined, '', 17], ['B', 'A', 'done', 1], ['B', undefined, '', 18],
  ])
  const altered = structuredClone(raw)
  altered.editingModel.statements.filter((s: any) => s.kind === 'activation').forEach((s: any) => s.rawLine = 'unrelated source text')
  expect(nativeSchemaView('adewale/agentic-mermaid', 'sequence', altered, hooks).getMessages().map((m: any) => m.type)).toEqual([2, 0, 17, 1, 18])
})

// Untouched native records from the frozen 0.5.7 archive (927b907d); the final
// case is an additional public-parser probe of that same immutable archive.
const sequenceOrder = require('./fixtures/agentic-head-sequence-order.json').cases
const sequenceCapture = (id: string, editing = false) => {
  const raw = revive(sequenceOrder[id].value)
  return nativeSchemaView('adewale/agentic-mermaid', 'sequence', editing ? raw.editingModel : raw, hooks)
}

test('Agentic HEAD branch statement slots retain adjacent notes after the final message', () => {
  const view = sequenceCapture('handle-par-over-statements')
  expect(view.getMessages().map((message: any) => [message.id, message.type, message.message])).toEqual([
    ['0', 32, 'Parallel overlap'], ['1', 0, 'Message'], ['2', 2, 'Alice note'], ['3', 2, 'Bob note'], ['4', 21, ''],
  ])
})

test('Agentic HEAD nested fragment slots recurse through notes and activations, including an empty message branch', () => {
  const view = sequenceCapture('nested-fragments-and-activations')
  expect(view.getMessages().map((message: any) => [message.type, message.message])).toEqual([
    [10, 'Outer'], [2, 'before'], [0, 'outer'], [12, 'First'], [17, ''], [1, 'inner'], [18, ''], [13, 'Second'], [2, 'after'], [14, ''], [2, 'tail'], [11, ''],
  ])
})

test('Agentic HEAD nested unparsed records keep ordered views unavailable and use the same render fallback as top-level unparsed records', () => {
  expect(() => sequenceCapture('handle-no-label-opt', true).getMessages()).toThrow('unsupported:')
  // The render model records this opt block's start/end ambiguously, so it
  // cannot repair the exact list. No source text is interpreted to fill it in.
  expect(() => sequenceCapture('handle-no-label-opt').getMessages()).toThrow('unsupported:')
})

for (const [id, expected] of [
  ['handle-simple-actor-creation', [[0, 'Hello Bob?'], [1, 'Hello c!'], [0, 'Hello b?'], [0, 'Hello Donald?']]],
  ['handle-simple-actor-destruction', [[0, 'Hello Bob?'], [1, 'Hello Alice!'], [0, 'Where is Alice?'], [0, 'Where are you?']]],
  ['creation-and-destruction-of-the-same-actor', [[0, 'Hello Bob?'], [0, 'Hello c!'], [0, 'Hello b?'], [0, 'Bye c !']]],
] as const) test(`Agentic HEAD ${id} adds no message-list entries for lifecycle directives`, () => {
  const messages = sequenceCapture(id).getMessages()
  expect(messages.map((message: any) => [message.type, message.message])).toEqual(expected)
  expect(messages.map((message: any) => message.id)).toEqual(['0', '1', '2', '3'])
})

test('Agentic HEAD authored note wrap and nowrap flags survive the ordered editing-model projection', () => {
  const wrapped = sequenceCapture('handle-notes-and-messages-with-wrap-specified').getMessages()
  expect(wrapped.map((message: any) => [message.type, message.wrap])).toEqual([[0, true], [2, true], [0, true], [2, true]])
  const inherited = sequenceCapture('handle-notes-and-messages-without-wrap-specified').getMessages()
  expect([inherited[2].wrap, inherited[3].wrap, inherited[6].wrap, inherited[7].wrap]).toEqual([false, false, false, false])
  expect(() => inherited[1].wrap).toThrow('unsupported:')
  expect(() => inherited[5].wrap).toThrow('unsupported:')
})

test('Agentic strict Railroad selection passes exact source once without guessing a fragment notation', () => {
  const model = require('./fixtures/agentic-head-railroad-observation.json').frozen927.cases.originalSequence.native.value.body
  const seen: unknown[][] = []
  const api = {
    parseRailroad: (...args: unknown[]) => { seen.push(args); return model },
    parseRegisteredMermaid: () => { throw Error('editing fallback must not run after strict selection') },
  }
  const source = '\n        rule = terminal("a") ;\n      '
  const parsed = parseAgenticSource(api, 'railroad', source)
  expect(parsed?.operation).toBe('parseRailroad')
  expect(parsed?.model).toBe(model)
  expect(seen).toEqual([[source]])
  // Existing SDK archives without the new API keep the runtime's editing path.
  expect(parseAgenticSource({ parseRegisteredMermaid: api.parseRegisteredMermaid }, 'railroad', source)).toBeUndefined()
})

test('Agentic strict Railroad rejection preserves the native failure and never retries editing parsing', () => {
  const source = 'railroad-ebnf-beta\nrule = ["unclosed";'
  // This sentinel tests transport, not native syntax semantics. Actual public
  // grammar refusal is qualified by the SDK and pinned candidate runs.
  const nativeRejection = Object.freeze({ parserFailure: 'native rejection identity' })
  const seen: unknown[][] = []
  const api = {
    parseRailroad: (...args: unknown[]): never => { seen.push(args); throw nativeRejection },
    parseRegisteredMermaid: () => { throw Error('editing parser must not hide native rejection') },
  }
  try {
    parseAgenticSource(api, 'railroad', source)
    throw Error('Expected native rejection')
  } catch (error) {
    expect(error).toBe(nativeRejection)
  }
  expect(seen).toEqual([[source]])
})
