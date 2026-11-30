import { expect, test } from 'bun:test'
import { nativeSchemaView } from '../unified/mermaid-fidelity/schema-views.mjs'
import capture from './fixtures/agentic-head-gantt-observation.json'

const project = 'adewale/agentic-mermaid'
const hooks = { unavailable: (why: string): never => { throw Error('gap: ' + why) }, unsupported: (why: string): never => { throw Error('unsupported: ' + why) } }
const native = (index: number, replace?: (observation: any) => any) => {
  const row = capture.cases[index]!
  let calls = 0
  const body = { ...structuredClone(row.body), readNativeParserObservation: () => { calls++; return replace ? replace(structuredClone(row.observation)) : structuredClone(row.observation) } }
  return { body, calls: () => calls, view: nativeSchemaView(project, 'gantt', body, hooks) }
}

test('Gantt getters bind successful public renderer parser observations lazily', () => {
  const weekday = native(0)
  expect(weekday.calls()).toBe(0)
  expect(weekday.view.getWeekday()).toBe('monday')
  expect(weekday.view.getExcludes()).toEqual([])
  expect(weekday.view.getTasks()[0].task).toBe('Task')
  expect(weekday.view.getAccTitle()).toBe('')
  weekday.view.getExcludes().push('injected')
  expect(weekday.view.getExcludes()).toEqual([])
  expect(weekday.calls()).toBe(1)
  const excludes = native(1)
  expect(excludes.view.getExcludes()).toEqual(['sunday', 'monday'])
  expect(excludes.view.getWeekday()).toBe('sunday')
  expect(excludes.calls()).toBe(1)
})

test('Gantt observations require the exact operation, family, complete stream and model agreement', () => {
  const corruptions = [
    (o: any) => ({ ...o, protocol: 'other' }),
    (o: any) => ({ ...o, family: 'sequence' }),
    (o: any) => ({ ...o, operation: 'parseRegisteredMermaid' }),
    (o: any) => ({ ...o, events: [] }),
    (o: any) => { o.events[0].family = 'sequence'; return o },
    (o: any) => { o.events[1].value.weekStart = 'funday'; return o },
    (o: any) => { delete o.events[1].value.weekStart; return o },
    (o: any) => { delete o.events[1].value.excludes; return o },
    (o: any) => { o.events.push({family:'sequence',unit:'statement',kind:'message'}); return o },
    (o: any) => { o.events.find((e: any) => e.kind === 'set:weekStart').value = 'MONDAY'; return o },
    (o: any) => { o.events.find((e: any) => e.kind === 'set:weekStart').source.line++; return o },
    (o: any) => { o.events = o.events.filter((e: any) => e.kind !== 'initialize'); return o },
    (o: any) => { o.events.find((e: any) => e.kind === 'addTask').value.label = 'Other'; return o },
    (o: any) => { o.events = o.events.filter((e: any) => e.kind !== 'addTask'); return o },
  ]
  for (const corrupt of corruptions) expect(() => native(0, corrupt).view.getWeekday()).toThrow('gap:')
  for (const value of [[{ kind: 'weekday', day: 'FUNDAY' }], [{ kind: 'date', raw: 42 }], [{ kind: 'other' }], 'sunday']) {
    expect(() => native(1, o => { o.events.find((e: any) => e.kind === 'appendExcludes').value = value; return o }).view.getExcludes()).toThrow('gap:')
  }
})

test('Gantt never borrows an editing-only observation or swallows a failed lazy operation', () => {
  const body = { ...capture.cases[0]!.body, nativeParserObservation: capture.cases[0]!.observation }
  expect(() => nativeSchemaView(project, 'gantt', body, hooks).getWeekday()).toThrow('unsupported:')
  let readWrongFamily = false
  expect(() => nativeSchemaView(project, 'gantt', { ...body, kind: 'sequence', readNativeParserObservation: () => { readWrongFamily = true; return body.nativeParserObservation } }, hooks).getWeekday()).toThrow('gap:')
  expect(readWrongFamily).toBe(false)
  const fault = new Error('Candidate parser fault: Native parser observation: renderer failed after a mutation')
  expect(() => nativeSchemaView(project, 'gantt', { ...body, readNativeParserObservation: () => { throw fault } }, hooks).getWeekday()).toThrow(fault)
})
