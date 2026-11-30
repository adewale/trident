import { expect, test } from 'bun:test'
import { observeAgenticRegisteredParse } from '../unified/mermaid-fidelity/agentic-observation.mjs'

test('unobserved families retain the public core parse and its layout custody', () => {
  const source = 'original native input', owned = new WeakSet(), calls: string[] = []
  const core = {
    parseRegisteredMermaid: (input: string) => {
      expect(input).toBe(source)
      calls.push('core')
      const model = { kind: 'eventmodeling', body: { kind: 'eventmodeling' } }
      owned.add(model)
      return { ok: true, value: model }
    },
    layoutMermaid: (model: object) => {
      if (!owned.has(model)) throw Error('model belongs to another public bundle')
      return { nativeLayout: true }
    },
  }
  const root = {
    parseRegisteredMermaid: () => { throw Error('unrelated root parser must not replace the core entry') },
    withParserObservation: () => { throw Error('this family needs no root editing observation') },
  }
  const parsed = observeAgenticRegisteredParse(core, 'eventmodeling', source, root)
  expect(parsed.observation).toBeUndefined()
  expect(calls).toEqual(['core'])
  expect(core.layoutMermaid(parsed.value.value)).toEqual({ nativeLayout: true })
})

test.each(['treeview', 'railroad', 'radar', 'treemap'])('the %s editing trace wraps its own public root parse', family => {
  const source = 'unchanged native input', event = { family, unit: 'mutation', kind: 'native-write', value: { id: 'native' } }
  let emit: (value: object) => void = () => { throw Error('observation is not active') }
  const native = { ok: true, value: { body: { kind: family } } }
  const root = {
    withParserObservation: (selected: string, observer: (value: object) => void, parse: () => any) => {
      expect(selected).toBe(family); emit = observer; return parse()
    },
    parseRegisteredMermaid: (input: string) => { expect(input).toBe(source); emit(event); return native },
  }
  const parsed = observeAgenticRegisteredParse({ parseRegisteredMermaid: () => { throw Error('wrong observation bundle') } }, family, source, root)
  expect(parsed.value).toBe(native)
  expect(parsed.observation).toEqual({ protocol: 'agentic-parser-observation-v1', family, operation: 'parseRegisteredMermaid', events: [event] })
})

test('an absent published observer preserves the existing core interface', () => {
  const native = { ok: true, value: { body: { kind: 'treeview' } } }
  const parsed = observeAgenticRegisteredParse({ parseRegisteredMermaid: () => native }, 'treeview', 'native input', {})
  expect(parsed.value).toBe(native)
  expect(parsed.observation).toBeUndefined()
})
