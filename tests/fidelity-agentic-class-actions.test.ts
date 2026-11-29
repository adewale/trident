import { expect, test } from 'bun:test'
import capture from './fixtures/agentic-class-actions.json'
import { nativeSchemaView } from '../unified/mermaid-fidelity/schema-views.mjs'

const hooks = { unavailable: (reason: string): never => { throw Error('gap: ' + reason) }, unsupported: (reason: string): never => { throw Error('unsupported: ' + reason) } }
const revive = (value: any): any => Array.isArray(value) ? value.map(revive) : value && typeof value === 'object' ? value.__map ? new Map(value.__map.map(([key, item]: any) => [key, revive(item)])) : Object.fromEntries(Object.entries(value).map(([key, item]) => [key, revive(item)])) : value
const samples = capture.artifacts.flatMap(artifact => artifact.cases.exact.editingBody.kind === 'class' ? [{ artifact, strict: false }, { artifact, strict: true }] : [])
const fixture = (sample: typeof samples[number], name: keyof typeof sample.artifact.cases = 'exact') => {
  const row = sample.artifact.cases[name], editing = revive(row.editingBody), actions = revive(row.actions)
  const model: any = sample.strict ? { ...revive((row as any).strictModel), nativeParser: 'parseClassDiagram', editingModel: editing } : editing
  let reads = 0
  model.readNativeClassActions = () => { reads++; return actions }
  const view = nativeSchemaView('adewale/agentic-mermaid', 'class', model, hooks)
  return { model, actions, view, reads: () => reads }
}

for (const sample of samples) {
  const label = sample.artifact.label + (sample.strict ? ' strict' : ' editing')
  test(label + ': native source-only action records answer generic callback presence without clickable styling', () => {
    const native = fixture(sample)
    expect(native.model.classes[0].id).toBe('C1')
    expect(native.actions[0]).toMatchObject({ family: 'class', target: 'C1', action: 'call', security: 'source-only', executable: false })
    expect(native.view.getClass('C1').label).toBe('C1')
    expect(native.view.getClass('C1').cssClasses).toBe('default')
    expect(native.reads()).toBe(0)
    expect(native.view.getClass('C1').haveCallback).toBe(true)
    expect(native.view.getClass('C1').haveCallback).toBe(true)
    expect(native.reads()).toBe(1)
    expect(fixture(sample, 'callback').view.getClass('C1').haveCallback).toBe(true)
    expect(fixture(sample, 'repeated').view.getClass('C1').haveCallback).toBe(true)
  })
  test(label + ': complete absence and href records do not imply callback presence', () => {
    expect(fixture(sample, 'absent').view.getClass('C1').haveCallback).toBeUndefined()
    expect(fixture(sample, 'href').view.getClass('C1').haveCallback).toBeUndefined()
    expect(fixture(sample, 'unsafeHref').view.getClass('C1').haveCallback).toBeUndefined()
    const separated = fixture(sample, 'separateTargets')
    expect(separated.view.getClass('A').haveCallback).toBe(true)
    expect(separated.view.getClass('B').haveCallback).toBeUndefined()
    expect(separated.view.getClass('C').haveCallback).toBeUndefined()
    expect(separated.reads()).toBe(1)
  })
}

test('Class callback projection never reads source or callback payload and propagates native collector failures', () => {
  const native = fixture(samples[0]!)
  Object.defineProperty(native.actions[0], 'raw', { get() { throw Error('callback payload must not be read') } })
  Object.defineProperty(native.model, 'source', { get() { throw Error('authored source must not be read') } })
  expect(native.view.getClass('C1').haveCallback).toBe(true)
  const failed = fixture(samples[1]!)
  const nativeFault = new Error('native action collector fault')
  failed.model.readNativeClassActions = () => { throw nativeFault }
  expect(failed.view.getClass('C1').label).toBe('C1')
  try {
    void failed.view.getClass('C1').haveCallback
    throw Error('Expected native collector fault')
  } catch (error) {
    expect(error).toBe(nativeFault)
  }
})

test('missing Class action capabilities preserve the existing unsupported reasons', () => {
  for (const sample of samples.slice(0, 2)) {
    const native = fixture(sample)
    delete native.model.readNativeClassActions
    const view = nativeSchemaView('adewale/agentic-mermaid', 'class', native.model, hooks)
    expect(() => view.getClass('C1').haveCallback).toThrow(sample.strict ? "unsupported: Agentic's render class model keeps no click callbacks" : "unsupported: agentic-mermaid's class model keeps no click callbacks")
  }
})

test('ambiguous class identities and malformed action records remain narrow binding gaps', () => {
  for (const mutate of [
    (native: ReturnType<typeof fixture>) => { native.model.readNativeClassActions = () => undefined },
    (native: ReturnType<typeof fixture>) => { native.actions[0].family = 'flowchart' },
    (native: ReturnType<typeof fixture>) => { native.actions[0].target = 'C1~T~' },
    (native: ReturnType<typeof fixture>) => { native.actions[0].target = 'Unknown' },
    (native: ReturnType<typeof fixture>) => { native.actions[0].action = 'function' },
    (native: ReturnType<typeof fixture>) => { native.actions[0].security = 'safe' },
    (native: ReturnType<typeof fixture>) => { native.actions[0].executable = true },
    (native: ReturnType<typeof fixture>) => { native.model.classes.push(native.model.classes[0]) },
    (native: ReturnType<typeof fixture>) => { native.model.editingModel.classes[0].id = 'Other' },
  ]) {
    const native = fixture(samples[1]!); mutate(native)
    expect(() => native.view.getClass('C1').haveCallback).toThrow('gap: Agentic class actions do not uniquely associate')
  }
})

test('stable 0.5.6 public actions do not manufacture typed classes for opaque callback sources', () => {
  const stable = capture.artifacts.find(artifact => artifact.label === 'stable056')!
  expect(stable.available).toEqual({ editingParser: true, strictParser: false, actionCollector: true })
  expect(stable.cases.exact.editingBody.kind).toBe('opaque')
  expect(stable.cases.exact.actions[0]).toMatchObject({ family: 'class', target: 'C1', action: 'call' })
  // Its actual typed no-action and safe-link models can still establish absence.
  for (const name of ['absent', 'href'] as const) {
    const row = stable.cases[name], model: any = revive(row.editingBody)
    model.readNativeClassActions = () => revive(row.actions)
    expect(nativeSchemaView('adewale/agentic-mermaid', 'class', model, hooks).getClass('C1').haveCallback).toBeUndefined()
  }
})
