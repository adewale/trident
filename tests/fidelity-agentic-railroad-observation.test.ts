import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { nativeAstView } from '../unified/mermaid-fidelity/schema-views.mjs'

const fixtures = () => JSON.parse(readFileSync(new URL('./fixtures/agentic-head-railroad-observation.json', import.meta.url), 'utf8'))
const hooks = { unavailable: (why: string): never => { throw Error('gap: ' + why) }, unsupported: (why: string): never => { throw Error('unsupported: ' + why) } }
const raw = (capture: any, operation = 'parseRegisteredMermaid') => ({ ...capture.native.value.body, nativeParserObservation: { protocol: 'agentic-parser-observation-v1', family: 'railroad', operation, events: capture.events } })
const ast = (model: any) => nativeAstView('adewale/agentic-mermaid', 'Railroad', model, hooks)

for (const sdk of ['frozen927', 'locale78']) {
  test('Agentic ' + sdk + ' public grammar snapshots answer the four original Railroad expression callbacks', () => {
    const cases = fixtures()[sdk].cases
    const sequence = ast(raw(cases.originalSequence)).rules[0].definition
    expect(sequence.$type).toBe('RailroadSequenceExpr')
    expect(sequence.elements.map((element: any) => element.$type)).toEqual(['RailroadTerminalExpr', 'RailroadNonTerminalExpr'])
    const choice = ast(raw(cases.originalChoice)).rules[0].definition
    expect(choice.$type).toBe('RailroadChoiceExpr')
    expect(choice.alternatives).toHaveLength(3)
    expect(ast(raw(cases.originalQuantifiers)).rules.map((rule: any) => rule.definition.$type)).toEqual(['RailroadOptionalExpr', 'RailroadOneOrMoreExpr', 'RailroadZeroOrMoreExpr'])
    expect(ast(raw(cases.originalSpecial)).rules[0].definition).toEqual({ $type: 'RailroadSpecialExpr', text: 'any character' })
  })
  test('Agentic ' + sdk + ' strict public parser envelopes preserve the native IR AST contract', () => {
    // Both public operations use the same existing native parser producer.
    // Reusing its captured records proves carrier admission, not new syntax.
    const capture = fixtures()[sdk].cases.originalSequence
    const strict = raw(capture, 'parseRailroad')
    expect(ast(strict).rules).toEqual(ast(raw(capture)).rules)
    expect(ast(strict).rules[0].definition.$type).toBe('RailroadSequenceExpr')
    expect(ast(strict).rules[0].definition.elements[1]).toEqual({ $type: 'RailroadNonTerminalExpr', name: 'b' })
    strict.nativeParserObservation.operation = 'parseRailroadFragment'
    expect(() => ast(strict)).toThrow('gap: Agentic Railroad observations do not uniquely associate')
  })
  test('Agentic ' + sdk + ' singleton grammar shapes survive independently of the folded body', () => {
    const cases = fixtures()[sdk].cases
    expect(cases['railroad-bare'].native.value.body.rules).toEqual(cases['railroad-singletonSequence'].native.value.body.rules)
    expect(cases['railroad-bare'].native.value.body.rules).toEqual(cases['railroad-singletonChoice'].native.value.body.rules)
    expect(ast(raw(cases['railroad-bare'])).rules[0].definition.$type).toBe('RailroadTerminalExpr')
    expect(ast(raw(cases['railroad-singletonSequence'])).rules[0].definition).toEqual({ $type: 'RailroadSequenceExpr', elements: [{ $type: 'RailroadTerminalExpr', value: 'a' }] })
    expect(ast(raw(cases['railroad-singletonChoice'])).rules[0].definition).toEqual({ $type: 'RailroadChoiceExpr', alternatives: [{ $type: 'RailroadTerminalExpr', value: 'a' }] })
  })
  test('Agentic ' + sdk + ' native rule snapshots retain duplicate occurrences and comments do not change association', () => {
    const cases = fixtures()[sdk].cases
    expect(ast(raw(cases.duplicates)).rules.map((rule: any) => [rule.name, rule.definition.$type])).toEqual([['r', 'RailroadSequenceExpr'], ['r', 'RailroadChoiceExpr']])
    expect(ast(raw(cases.comments)).rules.map((rule: any) => rule.name)).toEqual(['r', 'r2'])
  })
}
test('Agentic Railroad native AST projection never reads source or rebuilds normalized expressions', () => {
  const model = raw(fixtures().frozen927.cases.originalSequence)
  Object.defineProperty(model, 'source', { get() { throw Error('authored source must not be read') } })
  expect(ast(model).rules[0].definition.elements[1]).toEqual({ $type: 'RailroadNonTerminalExpr', name: 'b' })
})
test('partial parses, foreign dialects and malformed native grammar associations remain gaps', () => {
  for (const mutate of [
    (model: any) => { model.kind = 'opaque' },
    (model: any) => { model.notation = 'abnf' },
    (model: any) => { model.nativeParserObservation.protocol = 'unknown' },
    (model: any) => { model.nativeParserObservation.family = 'sequence' },
    (model: any) => { model.nativeParserObservation.operation = 'privateParser' },
    (model: any) => { model.nativeParserObservation.events = [] },
    (model: any) => { model.nativeParserObservation.events.shift() },
    (model: any) => { model.nativeParserObservation.events[1].source.offset++ },
    (model: any) => { model.nativeParserObservation.events[1].value.name = 'different' },
    (model: any) => { model.nativeParserObservation.events[2].value.index++ },
    (model: any) => { model.nativeParserObservation.events[2].value.rule.name = 'different' },
    (model: any) => { model.nativeParserObservation.events[2].value.rule.definition = { type: 'special', text: 'different' } },
    (model: any) => { model.nativeParserObservation.events.pop() },
    (model: any) => { model.nativeParserObservation.events.push(model.nativeParserObservation.events.at(-1)) },
  ]) {
    const model = raw(fixtures().frozen927.cases.originalSequence); mutate(model)
    expect(() => ast(model)).toThrow('gap: Agentic Railroad observations do not uniquely associate')
  }
  const partial = fixtures().frozen927.cases.partialInvalid
  expect(partial.native.value.body.kind).toBe('opaque')
  expect(partial.events.length).toBeGreaterThan(0)
  expect(() => ast(raw(partial))).toThrow('gap:')
})
