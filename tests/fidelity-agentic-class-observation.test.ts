import { expect, test } from 'bun:test'
import captured from './fixtures/agentic-class-observation-models.json'
import { nativeSchemaView } from '../unified/mermaid-fidelity/schema-views.mjs'

const hooks = { unavailable: (reason: string): never => { throw Error('gap: ' + reason) }, unsupported: (reason: string): never => { throw Error('unsupported: ' + reason) } }
const revive = (value: any): any => Array.isArray(value) ? value.map(revive) : value && typeof value === 'object' ? value.__map ? new Map(value.__map.map(([key, item]: any) => [key, revive(item)])) : Object.fromEntries(Object.entries(value).map(([key, item]) => [key, revive(item)])) : value
const styles = (model: any, id = 'Class01') => nativeSchemaView('adewale/agentic-mermaid', 'class', model, hooks).getClass(id).styles
for (const artifact of captured.artifacts) {
  const model = (name: keyof typeof artifact.cases) => revive(artifact.cases[name].model)
  test(`${artifact.name}: actual class observations retain definition/assignment order`, () => {
    expect(styles(model('exactOne'))).toEqual(['fill:#f9f', 'stroke:#333', 'stroke-width:6px'])
    expect(styles(model('exactMultiple'))).toEqual(['fill:#f9f', 'stroke:#333', 'stroke-width:6px'])
    expect(styles(model('definitionBeforeAssignment'), 'A')).toEqual([])
    expect(styles(model('repeatedDefinitions'), 'A')).toEqual(['fill:red', 'stroke:blue'])
    expect(styles(model('inlineBeforeDefinition'), 'A')).toEqual(['stroke:blue', 'fill:red'])
    expect(styles(model('explicitAssignment'), 'A')).toEqual(['fill:red'])
    expect(styles(model('membersAndStyle'), 'A')).toEqual(['fill:red'])
  })
  test(`${artifact.name}: missing/invalid trace and mismatched native body remain binding gaps`, () => {
    const missing = model('exactOne'); delete missing.nativeParserObservation
    expect(() => styles(missing)).toThrow('gap:')
    for (const key of ['protocol', 'family', 'operation']) {
      const invalid = model('exactOne'); invalid.nativeParserObservation[key] = 'wrong'
      expect(() => styles(invalid)).toThrow('gap:')
    }
    const truncated = model('exactOne'); truncated.nativeParserObservation.events = truncated.nativeParserObservation.events.filter((event: any) => event.kind !== 'define-class')
    expect(() => styles(truncated)).toThrow('gap:')
    const wrongDefinition = model('exactOne'); wrongDefinition.classDefs.set('pink', { fill: 'blue' })
    expect(() => styles(wrongDefinition)).toThrow('gap:')
    const wrongNode = model('exactOne'); wrongNode.classes[0].id = 'Other'
    expect(() => styles(wrongNode, 'Other')).toThrow('gap:')
    const missingDeclaration = model('exactOne'); missingDeclaration.nativeParserObservation.events = missingDeclaration.nativeParserObservation.events.filter((event: any) => event.kind !== 'declare-class')
    expect(() => styles(missingDeclaration)).toThrow('gap:')
    const duplicate = model('exactOne'); duplicate.nativeParserObservation.events.push(duplicate.nativeParserObservation.events.find((event: any) => event.kind === 'define-class'))
    expect(() => styles(duplicate)).toThrow('gap:')
  })
  test(`${artifact.name}: an unobserved cssClass assignment between definitions stays a gap`, () => {
    expect(() => styles(model('interleavedUnobservedAssignment'), 'A')).toThrow('gap:')
  })
}
