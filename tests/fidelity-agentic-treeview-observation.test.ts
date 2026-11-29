import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { nativeSchemaView, nativeAstView } from '../unified/mermaid-fidelity/schema-views.mjs'

const fixtures = () => JSON.parse(readFileSync(new URL('./fixtures/agentic-head-treeview-observation.json', import.meta.url), 'utf8'))
const hooks = { unavailable: (why: string): never => { throw Error('gap: ' + why) }, unsupported: (why: string): never => { throw Error('unsupported: ' + why) } }
const raw = (capture: any) => ({ ...capture.model, nativeTreeviewObservation: { protocol: 'agentic-treeview-observation-v1', events: capture.events } })
const db = (model: any) => nativeSchemaView('adewale/agentic-mermaid', 'treeview', model, hooks)
const ast = (model: any) => nativeAstView('adewale/agentic-mermaid', 'TreeView', model, hooks)
const snapshot = (node: any): any => ({ name: node.name, level: node.level, nodeType: node.nodeType, cssClass: node.cssClass, icon: node.icon, description: node.description, children: node.children.map(snapshot) })

for (const sdk of ['frozen927', 'locale78']) {
  test.each(['flat list', 'nested directories', 'with annotations', 'deeply nested (4 levels)'])('Agentic ' + sdk + ' public normalized node events retain box/indent equivalence: %s', (name) => {
    const cases = fixtures()[sdk].cases
    expect(snapshot(db(raw(cases[name + '-box'])).getRoot())).toEqual(snapshot(db(raw(cases[name + '-indent'])).getRoot()))
  })
  test('Agentic ' + sdk + ' observer widths retain native tab units, wrappers and CRLF', () => {
    const cases = fixtures()[sdk].cases
    for (const [name, widths] of [['one-tab', [1, 2]], ['mixed-tabs', [2, 4]], ['root-four-spaces', [4]], ['frontmatter', [2, 6]], ['leadingBlank', [2, 6]], ['crlf', [2, 6]]] as const) {
      expect(ast(raw(cases[name])).nodes.map((node: any) => node.indent)).toEqual([...widths])
    }
    expect(ast(raw(cases['quoted-root'])).nodes[0].indent).toBeUndefined()
  })
}
test('Agentic observed indentation does not inspect authored source or physical box prefixes', () => {
  for (const sdk of ['frozen927', 'locale78']) {
    const model = raw(fixtures()[sdk].cases['deeply nested (4 levels)-box'])
    Object.defineProperty(model, 'nativeTreeviewSource', { get() { throw Error('authored source must not be read') } })
    expect(ast(model).nodes.map((node: any) => node.indent)).toEqual([4, 8, 12, 16, 12, 8])
  }
})
test('incomplete, mixed and mismatched native observation streams stay gaps without a source fallback', () => {
  for (const mutate of [
    (carrier: any) => { carrier.protocol = 'unknown' },
    (carrier: any) => { carrier.events = [] },
    (carrier: any) => { carrier.events.shift() },
    (carrier: any) => { carrier.events.push(carrier.events.at(-1)) },
    (carrier: any) => { carrier.events[0].family = 'sequence' },
    (carrier: any) => { carrier.events[0].source.unit = 'physical' },
    (carrier: any) => { carrier.events[1].source.line++ },
    (carrier: any) => { carrier.events[0].kind = 'unknown' },
    (carrier: any) => { carrier.events[1].value.id = 'absent' },
    (carrier: any) => { carrier.events[1].value.label = 'wrong native node' },
    (carrier: any) => { carrier.events.push(carrier.events[0]) },
    (carrier: any) => { carrier.events[0].text += '\nnext' },
    (carrier: any) => { carrier.events[0].text = '  ' },
  ]) {
    const model = raw(fixtures().frozen927.cases['flat list-box']); mutate(model.nativeTreeviewObservation)
    Object.defineProperty(model, 'nativeTreeviewSource', { get() { throw Error('malformed observations must not fall back') } })
    expect(() => ast(model).nodes[0].indent).toThrow('gap: Agentic Treeview normalized observations do not uniquely cover')
  }
})
