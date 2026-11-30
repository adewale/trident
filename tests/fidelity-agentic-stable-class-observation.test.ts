import { expect, test } from 'bun:test'
import capture from './fixtures/agentic-stable-class-observation-models.json'
import { nativeSchemaView } from '../unified/mermaid-fidelity/schema-views.mjs'

const project = 'adewale/agentic-mermaid'
const hooks = { unavailable: (reason: string): never => { throw Error('gap: ' + reason) }, unsupported: (reason: string): never => { throw Error('unsupported: ' + reason) } }
const fixture = (name: keyof typeof capture.cases, change?: (body: any, observation: any) => void) => {
  const row = capture.cases[name], body: any = structuredClone(row.body), observation: any = structuredClone(row.observation)
  change?.(body, observation)
  let reads = 0
  body.readNativeParserObservation = () => { reads++; return observation }
  const view = nativeSchemaView(project, 'class', body, hooks)
  return { body, observation, view, reads: () => reads }
}
const styles = (name: keyof typeof capture.cases, id = 'A') => fixture(name).view.getClass(id).styles

test('released class styles read actual renderer order and preserve replacement membership', () => {
  expect(styles('exactOne', 'Class01')).toEqual(['fill:#f9f', 'stroke:#333', 'stroke-width:6px'])
  // 0.5.6 replaces pink with bold, whereas HEAD keeps both native memberships.
  // Reading old native data must not invent the lost pink assignment to pass an oracle.
  expect(styles('exactMultiple', 'Class01')).toEqual(['stroke:#333', 'stroke-width:6px'])
  expect(styles('definitionBeforeAssignment')).toEqual([])
  expect(styles('repeatedDefinitions')).toEqual(['fill:red', 'stroke:blue'])
  expect(styles('inlineBeforeDefinition')).toEqual(['stroke:blue', 'fill:red'])
})

test('released class renderer observations stay lazy and are shared across style reads', () => {
  const sample = fixture('otherUnstyledClass')
  expect(sample.view.getClass('A').label).toBe('A')
  expect(sample.view.getClass('B').styles).toEqual([])
  expect(sample.reads()).toBe(0)
  expect(sample.view.getClass('A').styles).toEqual(['fill:red'])
  expect(sample.view.getClass('A').styles).toEqual(['fill:red'])
  expect(sample.reads()).toBe(1)
  const plain = fixture('plainStyle')
  plain.body.readNativeParserObservation = () => { throw Error('should not render') }
  expect(plain.view.getClass('A').styles).toEqual(['fill:red'])
})

test('released class missing or invalid observation carriers remain binding gaps', () => {
  const missing = fixture('exactOne'); delete missing.body.readNativeParserObservation
  expect(() => missing.view.getClass('Class01').styles).toThrow('gap:')
  const wrongReader = fixture('exactOne'); wrongReader.body.readNativeParserObservation = false
  expect(() => wrongReader.view.getClass('Class01').styles).toThrow('gap:')
  for (const change of [
    (_body: any, observation: any) => { observation.protocol = 'wrong' },
    (_body: any, observation: any) => { observation.family = 'state' },
    (_body: any, observation: any) => { observation.operation = 'parseClassDiagram' },
    (_body: any, observation: any) => { observation.events = [] },
    (_body: any, observation: any) => { observation.events = observation.events.filter((event: any) => event.kind !== 'define-class') },
    (_body: any, observation: any) => { observation.events = observation.events.filter((event: any) => event.kind !== 'declare-class') },
    (_body: any, observation: any) => { observation.events.push(observation.events.find((event: any) => event.kind === 'define-class')) },
    (body: any) => { body.classes[0].id = 'Other' },
    (body: any) => { body.classDefs.pink.fill = 'blue' },
  ]) {
    const invalid = fixture('exactOne', change)
    expect(() => invalid.view.getClasses().values().next().value.styles).toThrow('gap:')
  }
})

test('released class ambiguous assignments and repeated merged inline declarations remain gaps', () => {
  expect(() => styles('interleavedAssignment')).toThrow('gap:')
  expect(() => styles('repeatedInlineStyle')).toThrow('gap:')
})

test('released class native renderer failure escapes instead of using partial observations', () => {
  const sample = fixture('exactOne')
  sample.body.readNativeParserObservation = () => { throw Error('native renderer fault') }
  expect(() => sample.view.getClass('Class01').styles).toThrow('native renderer fault')
})

test('released class wrong-family bodies fail before invoking the renderer', () => {
  const sample = fixture('exactOne', body => { body.kind = 'state' })
  expect(() => sample.view.getClass('Class01').styles).toThrow('gap:')
  expect(sample.reads()).toBe(0)
})
