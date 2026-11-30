import { expect, test } from 'bun:test'
import capture from './fixtures/agentic-head-flow-omissions.json'
import { projectPublicDatabase } from '../unified/upstream-fidelity-projection.mjs'

// Actual frozen SDK records, including the header-only parse the runtime uses
// after clear(). Source pin/archive identity and operations are retained in the fixture.
const revive = (value: any): any => {
  if (Array.isArray(value)) return value.map(revive)
  if (value && typeof value === 'object') {
    if (value.$map) return new Map(value.$map.map(([key, item]: any) => [key, revive(item)]))
    if (value.$set) return new Set(value.$set.map(revive))
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, revive(item)]))
  }
  return value
}
const hooks = {
  unavailable: (reason: string): never => { throw Error('gap: ' + reason) },
  unsupported: (reason: string): never => { throw Error('unsupported: ' + reason) },
}
const body = (name: keyof typeof capture.results) => revive(capture.results[name].native.value.body)
const database = (name: keyof typeof capture.results) => projectPublicDatabase('agentic', 'flowchart', body(name), hooks.unavailable, hooks.unsupported, 'adewale/agentic-mermaid')

test('Agentic typed flowchart proves an unset step, without claiming support for written steps', () => {
  const edge = database('flow-edge-unset-step').getData().edges[0]
  expect(edge.step).toBeUndefined()
  expect(edge.stepCount).toBeUndefined()
  expect(['step' in edge, 'stepCount' in edge]).toEqual([false, false])
  // The same immutable parser source preserves written steps in an opaque body,
  // so this layout binding cannot turn their absence in a graph into a pass.
  expect(body('flow-edge-step3').kind).toBe('opaque')
  expect(database('flow-edge-step3').getData).toBeUndefined()
})

test('Agentic empty parsed topology after clear has empty other; nonempty lossy histories remain unknown', () => {
  const empty = database('flow-empty').getData()
  expect(empty.nodes).toEqual([])
  expect(empty.edges).toEqual([])
  expect(empty.other).toEqual({})
  const nonempty = database('flow-edge-unset-step').getData().other
  expect(() => expect(nonempty).toEqual({})).toThrow('unsupported:')
  expect(() => nonempty.droppedSubGraphMembers).toThrow('unsupported:')
  // These real subgraph records additionally lack labelType, so their layout
  // projection is already unsupported before it can expose the unknown history.
  for (const name of ['flow-dropped', 'flow-no-dropped'] as const) expect(() => database(name).getData().other).toThrow('unsupported:')
})
