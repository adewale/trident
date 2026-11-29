import { expect, test } from 'bun:test'
import captured from './fixtures/agentic-head-radar-treemap-observations.json'
import emptyCaptures from './fixtures/agentic-radar-empty-native.json'
import entryCaptures from './fixtures/agentic-radar-entry-observations.json'
import { nativeAstView } from '../unified/mermaid-fidelity/schema-views.mjs'

const project = 'adewale/agentic-mermaid'
const hooks = {
  unavailable: (reason: string): never => { throw Error('gap: ' + reason) },
  unsupported: (reason: string): never => { throw Error('unsupported: ' + reason) },
}
const fixture = (id: keyof typeof captured.probes): any => structuredClone(captured.probes[id].raw)
const entryFixture = (id: keyof typeof entryCaptures.probes): any => structuredClone(entryCaptures.probes[id].raw)
const view = (type: string, raw: any) => nativeAstView(project, type, raw, hooks)
const observedRead = (type: string, raw: any) => type === 'Radar' ? view(type, raw).options : view(type, raw).TreemapRows

test('all44 actual pinned empty Radar sources preserve accepted AST identity and native envelope fields', () => {
  expect(emptyCaptures.cases).toHaveLength(44)
  for (const captured of emptyCaptures.cases) {
    const ast = view('Radar', structuredClone(captured.raw))
    expect(ast.$type).toBe('Radar')
    expect(ast.title).toBe(captured.raw.title)
    expect(ast.accTitle).toBe(captured.raw.accessibilityTitle)
    expect(ast.accDescr).toBe(captured.raw.accessibilityDescription)
    expect(ast.axes).toEqual([])
    expect(ast.curves).toEqual([])
    expect(ast.options).toEqual([])
  }
})

test('invalid observer projections cannot block unrelated native Radar fields', () => {
  const raw = fixture('radar-defaults'); raw.nativeParserObservation.protocol = 'invalid'
  const ast = view('Radar', raw)
  expect(ast.$type).toBe('Radar')
  expect(ast.axes.map((axis: any) => axis.name)).toEqual(['A', 'B'])
  expect(ast.curves[0].name).toBe('X')
  expect(() => ast.curves[0].entries).toThrow('gap:')
  expect(() => ast.options).toThrow('gap:')
})

test('actual Radar positional entries and explicitly written typed options use structured observations', () => {
  for (const id of ['radar-exact-p1', 'radar-exact-p2', 'radar-exact-p3'] as const) {
    const curve = view('Radar', fixture(id)).curves[0]
    expect(curve.entries.map((entry: any) => [entry.$type, entry.value, entry.axis])).toEqual([['Entry', 1, undefined]])
  }
  for (const [id, name, value] of [
    ['radar-option-ticks 5', 'ticks', 5], ['radar-option-max 50', 'max', 50],
    ['radar-option-graticule circle', 'graticule', 'circle'], ['radar-option-graticule polygon', 'graticule', 'polygon'],
    ['radar-option-showLegend true', 'showLegend', true], ['radar-option-showLegend false', 'showLegend', false],
  ] as const) expect(view('Radar', fixture(id)).options.map((option: any) => [option.$type, option.name, option.value])).toEqual([['Option', name, value]])
  expect(view('Radar', fixture('radar-defaults')).options).toEqual([])
  expect(view('Radar', fixture('radar-options-written')).options.map((option: any) => [option.name, option.value])).toEqual([['showLegend', true], ['ticks', 5], ['min', 0], ['graticule', 'circle']])
})

test('Radar keyed entry counts remain unavailable because duplicate keyed entries are not observed', () => {
  for (const id of ['radar-exact-k1', 'radar-exact-k2', 'radar-exact-k3', 'radar-duplicate-key', 'radar-reordered'] as const) {
    expect(() => view('Radar', fixture(id)).curves[0].entries).toThrow('unsupported:')
  }
})

test('new public Radar entry observations retain duplicates and written order through the AST view', () => {
  for (const [id, expected] of [
    ['duplicate', [['B', 2], ['A', 1], ['B', 9]]],
    ['permuted', [['A', 1], ['B', 2], ['A', 8]]],
    ['positional', [[undefined, 2.5], [undefined, 0]]],
  ] as const) {
    const raw = entryFixture(id), curve = view('Radar', raw).curves[0]
    expect(curve.entries.map((entry: any) => [entry.axis?.$refText, entry.value])).toEqual(expected)
    expect(curve.entries.every((entry: any) => entry.$type === 'Entry')).toBe(true)
    // The observed written entries do not replace the native first-wins model.
    expect(raw.curves[0].values).toEqual(id === 'positional' ? [2.5, 0] : [1, 2])
  }
  const multiple = view('Radar', entryFixture('multiple'))
  expect(multiple.curves.map((curve: any) => curve.entries.map((entry: any) => [entry.axis?.$refText, entry.value]))).toEqual([
    [['B', 2], ['A', 1], ['B', 9]], [[undefined, 1], [undefined, 2]],
  ])
})

test('new Radar entry projections refuse malformed order, modes, identity and first-wins conflicts', () => {
  for (const mutate of [
    (events: any[]) => { events[1].value.index = 0 },
    (events: any[]) => { events[0].value.mode = 'other' },
    (events: any[]) => { events[0].value.mode = 'positional'; delete events[0].value.axis },
    (events: any[]) => { events[0].value.value = 999 },
    (events: any[]) => { events[0].value.value = Number.NaN },
    (events: any[]) => { events[0].value.curve = 'foreign' },
  ]) {
    const raw = entryFixture('duplicate'), events = raw.nativeParserObservation.events.filter((event: any) => event.kind === 'consumeCurveEntry')
    mutate(events)
    expect(() => view('Radar', raw).curves[0].entries).toThrow('gap:')
  }
  const partial = entryFixture('partial')
  expect(view('Radar', partial).curves[0].name).toBe('m')
  expect(() => view('Radar', partial).curves[0].entries).toThrow('gap:')
})

test('actual Treemap native node and class writes preserve row order without claiming authored style text', () => {
  for (const id of ['treemap-exact-semicolon', 'treemap-exact-no-semicolon'] as const) {
    const rows = view('Treemap', fixture(id)).TreemapRows
    expect(rows.map((row: any) => [row.$type, row.className])).toEqual([['ClassDefStatement', 'myClass']])
  }
  for (const [id, expected] of [
    ['treemap-class-before', ['ClassDefStatement', 'TreemapRow', 'TreemapRow']],
    ['treemap-class-after', ['TreemapRow', 'ClassDefStatement', 'TreemapRow']],
  ] as const) {
    const rows = view('Treemap', fixture(id)).TreemapRows
    expect(rows.map((row: any) => row.$type)).toEqual(expected)
    const cls = rows.find((row: any) => row.$type === 'ClassDefStatement')
    expect(cls.className).toBe('blue')
    expect(() => cls.styleText).toThrow('unsupported:')
    const nodes = rows.filter((row: any) => row.$type === 'TreemapRow')
    expect(nodes.map((row: any) => [row.item.$type, row.item.name, row.item.value])).toEqual([['Section', 'Root', undefined], ['Leaf', 'Leaf', 10]])
    expect(() => nodes[1].indent).toThrow('unsupported:')
  }
})

test('observation envelopes, native identities and final values must match the returned body', () => {
  for (const type of ['Radar', 'Treemap']) {
    const id = type === 'Radar' ? 'radar-options-written' : 'treemap-class-before'
    for (const change of [
      (raw: any) => { raw.nativeParserObservation.protocol = 'other' },
      (raw: any) => { raw.nativeParserObservation.family = 'other' },
      (raw: any) => { raw.nativeParserObservation.operation = 'renderMermaidASCII' },
      (raw: any) => { raw.nativeParserObservation.events = [] },
      (raw: any) => { raw.nativeParserObservation.events[0].family = 'other' },
    ]) {
      const raw = fixture(id); change(raw)
      expect(() => observedRead(type, raw)).toThrow('gap:')
    }
  }
  const radar = fixture('radar-options-written'); radar.curves[0].values[0] = 99
  expect(() => view('Radar', radar).options).toThrow('gap:')
  const axes = fixture('radar-options-written'); axes.axes[0].id = 'foreign'
  expect(() => view('Radar', axes).options).toThrow('gap:')
  const option = fixture('radar-options-written'); option.ticks = 6
  expect(() => view('Radar', option).options).toThrow('gap:')
  const truncated = fixture('radar-options-written'); truncated.nativeParserObservation.events.pop()
  expect(() => view('Radar', truncated).options).toThrow('gap:')
  const duplicate = fixture('radar-options-written'); duplicate.axes[1].id = duplicate.axes[0].id
  expect(() => view('Radar', duplicate).options).toThrow('gap:')
  const unknown = fixture('radar-options-written'); unknown.nativeParserObservation.events.push({ family: 'radar', unit: 'mutation', kind: 'unknown-write', value: 1 })
  expect(() => view('Radar', unknown).options).toThrow('gap:')
  const tree = fixture('treemap-class-before'); tree.nodes[1].label = 'Foreign'
  expect(() => view('Treemap', tree)).toThrow('gap:')
  const styles = fixture('treemap-class-before'); styles.classDefs.blue.fill = 'red'
  expect(() => view('Treemap', styles)).toThrow('gap:')
})

test('missing observations retain the prior explicit assessments rather than inventing data', () => {
  const radar = fixture('radar-defaults'); delete radar.nativeParserObservation
  expect(() => view('Radar', radar).options).toThrow('unsupported:')
  expect(() => view('Radar', radar).curves[0].entries).toThrow('unsupported:')
  const tree = fixture('treemap-class-before'); delete tree.nativeParserObservation
  expect(() => view('Treemap', tree).TreemapRows).toThrow('unsupported:')
})
