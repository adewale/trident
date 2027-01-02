import { unreviewedViewGap } from '../unified/mermaid-fidelity/views/reviewed-versions.mjs'
import { expect, test } from 'bun:test'
import { nativeSchemaView } from '../unified/mermaid-fidelity/schema-views.mjs'

// View updates made when reviewing the versions changed in the November campaign
// (views/reviewed-versions.mjs). Models are trimmed captures from the probes.
const verdicts = () => {
  const log: string[] = []
  return { log, hooks: { unavailable: (reason: string): never => { log.push('gap: ' + reason); throw Error('gap') }, unsupported: (reason: string): never => { log.push('unsupported: ' + reason); throw Error('unsupported') } } }
}

// zombie-mermaid 5.16.0, `[*] --> Active / Active --> Inactive / note left of Active : left /
// note right of Inactive : right`: a left-of note is joined note -> state.
const zombieNotes = () => ({
  direction: 'TD',
  nodes: new Map<string, any>([
    ['_start', { id: '_start', label: '', shape: 'state-start' }],
    ['Active----note-1', { id: 'Active----note-1', label: 'left', shape: 'note' }],
    ['Active', { id: 'Active', label: 'Active', shape: 'rounded' }],
    ['Inactive', { id: 'Inactive', label: 'Inactive', shape: 'rounded' }],
    ['Inactive----note-2', { id: 'Inactive----note-2', label: 'right', shape: 'note' }],
  ]),
  edges: [
    { source: '_start', target: 'Active', style: 'solid', hasArrowStart: false, hasArrowEnd: true },
    { source: 'Active', target: 'Inactive', style: 'solid', hasArrowStart: false, hasArrowEnd: true },
    { source: 'Active----note-1', target: 'Active', style: 'dotted', hasArrowStart: false, hasArrowEnd: false },
    { source: 'Inactive', target: 'Inactive----note-2', style: 'dotted', hasArrowStart: false, hasArrowEnd: false },
  ],
  subgraphs: [], classDefs: new Map(), classAssignments: new Map(), nodeStyles: new Map(), linkStyles: new Map(), interactions: new Map(),
})

test("zombie-mermaid 5.16's note -> state edge is a note, never a transition, and its side is not inferred", () => {
  const { hooks } = verdicts()
  const view = nativeSchemaView('dfadler/zombie-mermaid', 'state', zombieNotes(), hooks)
  expect(view.getRelations().map((r: any) => [r.id1, r.id2])).toEqual([['root_start', 'Active'], ['Active', 'Inactive']])
  expect(view.getStates().get('Active').note.text).toBe('left')
  expect(view.getStates().get('Inactive').note.text).toBe('right')
  expect(() => view.getStates().get('Active').note.position).toThrow('unsupported')
})

test('Frankenmermaid 0.5.0 keeps a later concurrency region\'s start without Mermaid\'s divider id', () => {
  const { hooks, log } = verdicts()
  const label = (text: string) => ({ text })
  const node = (id: string, shape: string) => ({ id, shape, classes: [] })
  const ir = {
    diagram_type: 'State', direction: 'TB', labels: [label('Active')],
    nodes: [node('__state_start', 'FilledCircle'), node('Active', 'Rounded'), node('__state_start__state_Active', 'FilledCircle'), node('A', 'Rounded'), node('__state_start__state_Active___region_2', 'FilledCircle'), node('B', 'Rounded')],
    edges: [{ from: { Node: 0 }, to: { Node: 1 } }, { from: { Node: 2 }, to: { Node: 3 } }, { from: { Node: 4 }, to: { Node: 5 } }],
    graph: { subgraphs: [{ id: 0, key: 'Active', members: [2, 3, 4, 5], children: [1, 2] }, { id: 1, key: '__state_region_1', members: [2, 3], children: [], parent: 0 }, { id: 2, key: '__state_region_2', members: [4, 5], children: [], parent: 0 }] },
  }
  const view = nativeSchemaView('Dicklesworthstone/frankenmermaid', 'state', ir, hooks)
  expect([...view.getStates().keys()]).toEqual(['root_start', 'Active'])
  // Layout data: neither region nor a region's start has a Mermaid id in the IR.
  const nodes = view.getData().nodes
  expect(nodes.map((n: any) => { try { return n.id } catch { return 'unsupported' } })).toEqual(['root_start', 'Active', 'unsupported', 'unsupported', 'A', 'unsupported', 'unsupported', 'B'])
  expect(log.some(line => line.includes('concurrency region'))).toBe(true)
})

test('zombie-mermaid 5.16 messages translate a recorded wrap; an unrecorded one stays absent', () => {
  const { hooks } = verdicts()
  const raw = { actors: [{ id: 'A', label: 'A', type: 'participant' }, { id: 'B', label: 'B', type: 'participant' }], messages: [{ from: 'A', to: 'B', label: 'wrapped', lineStyle: 'solid', arrowHead: 'filled', wrap: true }, { from: 'B', to: 'A', label: 'plain', lineStyle: 'solid', arrowHead: 'filled' }], notes: [], blocks: [], boxes: [] }
  const messages = nativeSchemaView('dfadler/zombie-mermaid', 'sequence', raw, hooks).getMessages()
  expect(messages[0].wrap).toBe(true)
  expect(() => messages[1].wrap).toThrow('unsupported')
})

test('Agentic requirement direction is read as recorded, with no default filled in by the view', () => {
  const { hooks } = verdicts()
  const view = (direction?: string) => nativeSchemaView('adewale/agentic-mermaid', 'requirement', { kind: 'requirement', requirements: [], elements: [], relations: [], classDefs: [], ...(direction ? { direction } : {}) }, hooks)
  expect(view('LR').getDirection()).toBe('LR')
  expect(view().getDirection()).toBeUndefined()
})

test('zombie-mermaid 5.17 participants translate a recorded wrap: / nowrap:; an unrecorded one stays absent', () => {
  const { hooks } = verdicts()
  // Captured from 5.17.0: participant A as wrap:Alice / participant B as nowrap:Bob / participant C / A->>B: hi
  const raw = { actors: [{ id: 'A', label: 'Alice', wrap: true, type: 'participant' }, { id: 'B', label: 'Bob', wrap: false, type: 'participant' }, { id: 'C', label: 'C', type: 'participant' }], messages: [{ from: 'A', to: 'B', label: 'hi', lineStyle: 'solid', arrowHead: 'filled' }], notes: [], blocks: [], boxes: [] }
  const actors = nativeSchemaView('dfadler/zombie-mermaid', 'sequence', raw, hooks).getActors()
  expect([actors.get('A').wrap, actors.get('B').wrap]).toEqual([true, false])
  expect(() => actors.get('C').wrap).toThrow('unsupported')
})

test('mermaid_core LabelText is read as native semantic text without flattening ordinary text records', () => {
  const { hooks } = verdicts()
  const raw = { classes: new Map([['A', { id: 'A', label: { $class: 'LabelText', text: 'A <literal>\nsecond' }, annotations: [], attributes: [], methods: [], cssClasses: [], styles: new Map() }]]), relations: [], namespaces: [], notes: [{ class: 'A', text: { $class: 'LabelText', text: 'Note text' } }], direction: 'lr' }
  const view = nativeSchemaView('orestesgaolin/mermaid', 'class', raw, hooks)
  expect(view.getClass('A').label).toBe('A <literal>\nsecond')
  expect(view.getNotes().get('note0')).toMatchObject({ class: 'A', text: 'Note text' })
  expect((raw.classes.get('A')!.label as any).$class).toBe('LabelText')
  const old = { ...raw, classes: new Map([['A', { ...raw.classes.get('A'), label: 'Old label' }]]) }
  expect(nativeSchemaView('pub:mermaid_flutter', 'class', old, hooks).getClass('A').label).toBe('Old label')
  const invalid = { ...raw, classes: new Map([['A', { ...raw.classes.get('A'), label: { $class: 'LabelText', text: 12 } }]]) }
  expect(() => nativeSchemaView('orestesgaolin/mermaid', 'class', invalid, hooks)).toThrow('gap')
})

test('Frankenmermaid 0.7 kanban reads retained card metadata without inventing fields for older IR', () => {
  const { hooks } = verdicts()
  const raw = { diagram_type: 'Kanban', nodes: [{ id: 'kanban-card-task', label: 1 }], labels: [{ text: 'To do' }, { text: 'Task' }], graph: { subgraphs: [{ key: 'kanban-col-todo', title: 0, members: [0] }] }, kanban_meta: { cards: [{ node: 0, ticket: 'AM-409', priority: 'High', assigned: 'Alex' }] } }
  const card = nativeSchemaView('Dicklesworthstone/frankenmermaid', 'kanban', raw, hooks).getData().nodes[1]
  expect([card.ticket, card.priority, card.assigned]).toEqual(['AM-409', 'High', 'Alex'])
  const old = { ...raw, kanban_meta: undefined }
  expect(() => nativeSchemaView('Dicklesworthstone/frankenmermaid', 'kanban', old, hooks).getData().nodes[1].ticket).toThrow('unsupported')
})

test('Frankenmermaid central connections come only from recorded message metadata', () => {
  const { hooks } = verdicts()
  const ir = { diagram_type: 'Sequence', nodes: [{ id: 'A', classes: [] }, { id: 'B', classes: [] }], labels: [{ text: 'hello' }], edges: [{ from: { Node: 0 }, to: { Node: 1 }, arrow: 'DoubleArrow', label: 0, extras: { sequence_central_connection: 'both' } }], sequence_meta: {} }
  const message = nativeSchemaView('Dicklesworthstone/frankenmermaid', 'sequence', ir, hooks).getMessages()[0]
  expect(message.centralConnection).toBe(61)
  const old = { ...ir, edges: [{ ...ir.edges[0], extras: {} }] }
  expect(() => nativeSchemaView('Dicklesworthstone/frankenmermaid', 'sequence', old, hooks).getMessages()[0].centralConnection).toThrow('unsupported')
})


test('Agentic unreleased model review requires captured archive bytes as well as the declared HEAD revision', () => {
  const revision = '927b907d79325d8db5b6b892f51fd7b3fd7c94d6', archiveSha256 = '98a0cc422976e479c25010ac3ebfe8b1c08a70ac26470050c6a6f92f8ce984bb'
  expect(unreviewedViewGap('adewale/agentic-mermaid', '0.5.7', revision, undefined, archiveSha256)).toBeUndefined()
  // A later archive cannot inherit this review by repeating its claimed commit.
  expect(unreviewedViewGap('adewale/agentic-mermaid', '0.5.7', revision, undefined, 'b'.repeat(64))).toContain('archive')
  expect(unreviewedViewGap('adewale/agentic-mermaid', '0.5.7', revision)).toContain('archive')
  expect(unreviewedViewGap('adewale/agentic-mermaid', '0.5.7', 'b'.repeat(40), undefined, archiveSha256)).toContain('view not reviewed')
  expect(unreviewedViewGap('adewale/agentic-mermaid', '0.5.7', '0000000000000000000000000000000000000000')).toContain('view not reviewed')
  expect(unreviewedViewGap('adewale/agentic-mermaid', '0.5.7')).toContain('view not reviewed')
})

test('candidate bytes cannot inherit a stable registry version review from their package label', () => {
  const project = 'adewale/agentic-mermaid', revision = '927b907d79325d8db5b6b892f51fd7b3fd7c94d6'
  expect(unreviewedViewGap(project, '0.5.6')).toBeUndefined()
  expect(unreviewedViewGap(project, '0.5.6', revision, undefined, 'b'.repeat(64))).toContain('archive')
  const registry = { fixture: { '1': { note: 'source revision only', revisions: { A: 'reviewed source' } } } }
  expect(unreviewedViewGap('fixture', '1', 'A', registry)).toBeUndefined()
  expect(unreviewedViewGap('fixture', '1', 'A', registry, 'unreviewed-bytes')).toContain('archive')
  expect(unreviewedViewGap('generic/project', '1')).toBeUndefined()
  expect(unreviewedViewGap('generic/project', '1', undefined, undefined, 'unreviewed-bytes')).toContain('archive')
})

test('two reviewed archives cannot swap their declared revisions', () => {
  const registry = { fixture: { '1': { note: 'two reviewed builds', revisions: { A: 'first', B: 'second' }, archives: { first: { revision: 'A', note: 'first bytes' }, second: { revision: 'B', note: 'second bytes' } } } } }
  expect(unreviewedViewGap('fixture', '1', 'A', registry, 'first')).toBeUndefined()
  expect(unreviewedViewGap('fixture', '1', 'B', registry, 'second')).toBeUndefined()
  expect(unreviewedViewGap('fixture', '1', 'A', registry, 'second')).toContain('view not reviewed')
  expect(unreviewedViewGap('fixture', '1', 'B', registry, 'first')).toContain('view not reviewed')
})

test('the documentation compatibility build is reviewed only at its verified archive and revision pair', () => {
  const revision = 'e78e68a7448b13ff54668578e9b29ca8b59f4b6c', archive = '3931cbb2e33af62364028ce06ac6e1e68301f53918e4b4a3952f3059df651d54'
  expect(unreviewedViewGap('adewale/agentic-mermaid', '0.5.7', revision, undefined, archive)).toBeUndefined()
  expect(unreviewedViewGap('adewale/agentic-mermaid', '0.5.7', revision, undefined, '98a0cc422976e479c25010ac3ebfe8b1c08a70ac26470050c6a6f92f8ce984bb')).toContain('view not reviewed')
  expect(unreviewedViewGap('adewale/agentic-mermaid', '0.5.7', '927b907d79325d8db5b6b892f51fd7b3fd7c94d6', undefined, archive)).toContain('view not reviewed')
})

test('unmodified upstream is reviewed and the closed SDK experiment is not admitted', () => {
  const project = 'adewale/agentic-mermaid'
  const revision = '9069a4a54702e2a6e22d24f622bd7fc567eccaf2'
  const archive = '69334b2ab5c432658546a161d81e0a5e4017812b7c49439c49cac7b5710a5985'
  expect(unreviewedViewGap(project, '0.5.7', revision, undefined, archive)).toBeUndefined()
  expect(unreviewedViewGap(project, '0.5.7', revision)).toContain('view not reviewed')
  expect(unreviewedViewGap(project, '0.5.7', revision, undefined, 'a'.repeat(64))).toContain('view not reviewed')
  expect(unreviewedViewGap(project, '0.5.7', 'a651db1b977fa48e5053cdb392d5f824c0f19eef', undefined, 'efd4e57c8f6f21c87f6597203f07eba5572eff2fd58c4bea0acc2223edb62fbf')).toContain('view not reviewed')
})

test('original Agentic 0.6 partial view review admits only its verified source and candidate archive', () => {
  const project = 'adewale/agentic-mermaid'
  const source = '9dd3e47360a3a96c0c10aabb943b342bb650a5bb'
  const archive = '465da08702279d5f5812cbd74cf5edf32abc67f9437cecedd450638d4ea377e1'
  expect(unreviewedViewGap(project, '0.6.0', source, undefined, archive)).toBeUndefined()
  expect(unreviewedViewGap(project, '0.6.0', undefined, undefined, archive)).toContain('not reviewed')
  expect(unreviewedViewGap(project, '0.6.0', '9069a4a54702e2a6e22d24f622bd7fc567eccaf2', undefined, archive)).toContain('not reviewed')
  expect(unreviewedViewGap(project, '0.6.0', source, undefined, '69334b2ab5c432658546a161d81e0a5e4017812b7c49439c49cac7b5710a5985')).toContain('not reviewed')
  expect(unreviewedViewGap(project, '0.6.1', source, undefined, archive)).toContain('not reviewed')
  expect(unreviewedViewGap(project, '0.5.7', source, undefined, archive)).toContain('not reviewed')
})
