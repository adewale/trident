import { expect, test } from 'bun:test'
import { nativeSchemaView } from '../unified/mermaid-fidelity/schema-views.mjs'
import capture from './fixtures/agentic-head-state-observation.json'

const records: Record<string, any> = capture.records
function projected(key: string, change?: (raw: any, observation: any) => void) {
  const raw = structuredClone(records[key]!.body), observation = structuredClone(records[key]!.observation)
  change?.(raw, observation)
  let calls = 0
  raw.readNativeParserObservation = () => { calls++; return observation }
  const hooks = { unavailable: (reason: string) => { throw Error('gap: ' + reason) }, unsupported: (reason: string) => { throw Error('unsupported: ' + reason) } }
  return { raw, view: nativeSchemaView('adewale/agentic-mermaid', 'state', raw, hooks), calls: () => calls }
}
const root = (view: any, id: string) => view.getStates().get(id)

test.each([
  { key: 'self-link', read(view: any) {
    expect(root(view, 'Active').doc[0].id).toBe('Idle')
    expect(view.getRelations().map((relation: any) => [relation.id1, relation.id2, relation.relationTitle])).toEqual([['Inactive', 'Idle', 'ACT'], ['Active', 'Active', 'LOG']])
  } },
  { key: 'group-names', read(view: any) {
    expect(root(view, 'bigState1').doc[0].id).toBe('bigState1InternalState')
    expect(root(view, 'bigState2').doc[0].id).toBe('bigState2InternalState')
  } },
  { key: 'group-descriptions', read(view: any) {
    const doc = root(view, 'bigState1').doc
    expect(doc[0].id).toBe('inner1'); expect(doc[0].description).toBe('inner state 1')
    expect(doc[1].id).toBe('inner2'); expect(doc[1].description).toBe('inner state 2')
  } },
  { key: 'class-node', read(view: any) {
    expect(root(view, 'A').doc[0].state1.classes).toEqual(['exampleStyleClass'])
    expect(root(view, 'A').doc[0].state2.classes).toBeUndefined()
  } },
  { key: 'class-start', read(view: any) {
    const endpoint = root(view, 'A').doc[0].state1
    expect(endpoint).toMatchObject({ id: 'A_start', start: true, type: 'default', classes: ['exampleStyleClass'] })
  } },
  { key: 'comments-count', read(view: any) { expect(root(view, 'Moving').doc).toHaveLength(1) } },
  { key: 'comments-find', read(view: any) {
    const doc = root(view, 'Moving').doc
    expect(doc.find((entry: any) => entry.id === '%%comment_inside_state')).toBeUndefined()
    expect(doc.find((entry: any) => entry.id === '%%inline_comment')).toBeUndefined()
  } },
])('original StateDoc reads retained by public native values: $key', ({ key, read }) => read(projected(key).view))

test('native State documents are lazy, nested and ordered independently of final node membership', () => {
  const { view, calls } = projected('nested')
  expect(root(view, 'Outer').id).toBe('Outer')
  expect(calls()).toBe(0)
  const doc = root(view, 'Outer').doc
  expect(doc.map((entry: any) => [entry.stmt, entry.id, entry.state1?.id, entry.state2?.id])).toEqual([
    ['state', 'A', undefined, undefined], ['state', 'Inner', undefined, undefined], ['relation', undefined, 'A', 'Inner'],
  ])
  expect(doc[1].doc.map((entry: any) => [entry.stmt, entry.id, entry.state1?.id, entry.state2?.id])).toEqual([
    ['state', 'B', undefined, undefined], ['relation', undefined, 'B', 'C'],
  ])
  expect(root(view, 'Outer').doc).toHaveLength(3)
  expect(calls()).toBe(1)
  const order = root(projected('order').view, 'Outer').doc
  expect(order.map((entry: any) => entry.stmt === 'state' ? entry.id : [entry.state1.id, entry.state2.id])).toEqual(['A', ['A', 'B'], 'C', ['B', 'C']])
  expect(order[1].description).toBe('Next')
})

test.each(['duplicate-A', 'duplicate-B', 'repeat-description'])('unattributable native State documents stay gaps: %s', key => {
  const { view } = projected(key)
  expect(root(view, 'Outer').id).toBe('Outer')
  expect(() => root(view, 'Outer').doc).toThrow('gap:')
})

test('reopened observations cannot replace a coalesced native body with one invented document', () => {
  // The real editing parser keeps the reopened input opaque. Even a plausible
  // coalesced A/B body cannot turn its two observed blocks into one StateDoc.
  const { view } = projected('duplicate-A', (_raw, observation) => Object.assign(observation, structuredClone(records.reopened.observation)))
  expect(() => root(view, 'Outer').doc).toThrow('gap:')
})

test.each(['bare-id', 'alias-id'])('equal-id display labels do not invent a declaration description: %s', key => {
  const doc = root(projected(key).view, 'Outer').doc
  expect(doc[0].id).toBe('A')
  expect(() => doc[0].description).toThrow('gap:')
  expect(() => ({ ...doc[0] })).toThrow('gap:')
})

test('State document projection never interprets arbitrary statement text', () => {
  const { view } = projected('group-descriptions', (_raw, observation) => {
    for (const event of observation.events) Object.defineProperty(event, 'text', { get() { throw Error('must not read statement text') } })
  })
  expect(root(view, 'bigState1').doc[1].description).toBe('inner state 2')
})

test('mismatched, incomplete and unreviewed observation records cannot supply State documents', () => {
  const corruptions = [
    (_raw: any, observation: any) => { observation.operation = 'parseRegisteredMermaid' },
    (_raw: any, observation: any) => { observation.events.shift() },
    (_raw: any, observation: any) => { observation.events = observation.events.filter((event: any) => event.kind !== 'add-edge') },
    (_raw: any, observation: any) => { observation.events.find((event: any) => event.kind === 'close-group').value.id = 'other' },
    (_raw: any, observation: any) => { observation.events.find((event: any) => event.kind === 'add-edge').value.target = 'other' },
    (_raw: any, observation: any) => { observation.events.find((event: any) => event.kind === 'add-node').kind = 'unreviewed-write' },
    (raw: any) => { raw.states[0].states[0].id = 'different-body' },
  ]
  for (const corrupt of corruptions) expect(() => root(projected('order', corrupt).view, 'Outer').doc).toThrow('gap:')
})

test('a failed public render observation remains a native fault, never an empty document', () => {
  const { raw } = projected('order')
  raw.readNativeParserObservation = () => { throw Error('native public render failed') }
  const view = nativeSchemaView('adewale/agentic-mermaid', 'state', raw, { unavailable: (reason: string) => { throw Error('gap: ' + reason) }, unsupported: (reason: string) => { throw Error('unsupported: ' + reason) } })
  expect(() => root(view, 'Outer').doc).toThrow('native public render failed')
})
