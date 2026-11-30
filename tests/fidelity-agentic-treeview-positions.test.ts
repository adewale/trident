import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { nativeSchemaView, nativeAstView } from '../unified/mermaid-fidelity/schema-views.mjs'

const revive = (_key: string, value: any): any => value?.__map || value?.$map ? new Map(value.__map ?? value.$map) : value?.__set || value?.$set ? new Set(value.__set ?? value.$set) : value
const captures = () => JSON.parse(readFileSync(new URL('./fixtures/agentic-head-treeview-positions.json', import.meta.url), 'utf8'), revive).probes
const hooks = { unavailable: (why: string): never => { throw Error('gap: ' + why) }, unsupported: (why: string): never => { throw Error('unsupported: ' + why) } }
const project = 'adewale/agentic-mermaid'
const raw = (capture: any) => ({ ...capture.native.value.body, nativeTreeviewSource: { map: capture.native.value.source, text: capture.source } })
const ast = (model: any) => nativeAstView(project, 'TreeView', model, hooks)
const db = (model: any) => nativeSchemaView(project, 'treeview', model, hooks)
const all = (node: any): any[] => [node, ...node.children.flatMap(all)]

test('Agentic native token columns answer the four original TreeView AST indentation callbacks', () => {
  for (const id of ['quoted-root', 'multiword-root', 'children', 'bare-directory']) {
    const capture = captures()[id], model = raw(capture)
    expect(ast(model).nodes.map((node: any) => node.indent)).toEqual(capture.expectedAstIndent.map((width: any) => width === null ? undefined : width))
    expect(all(db(model).getRoot()).slice(1).map(node => node.level)).toEqual(capture.expectedAstIndent.map((width: any) => width ?? 0))
  }
})
test('Agentic native columns retain tab character widths instead of expanding tabs or reconstructing depth', () => {
  for (const id of ['one-tab', 'mixed-tabs', 'root-four-spaces']) {
    const capture = captures()[id]
    expect(ast(raw(capture)).nodes.map((node: any) => node.indent)).toEqual(capture.expectedAstIndent)
  }
})
test('Agentic exact authored spans tolerate canonical line shifts and CRLF', () => {
  for (const id of ['frontmatter', 'leadingBlank', 'crlf']) {
    const capture = captures()[id], model = raw(capture)
    expect(ast(model).nodes.map((node: any) => node.indent)).toEqual([2, 6])
  }
})
test('Agentic box-prefix physical positions never become fabricated virtual indentation', () => {
  for (const id of ['flat list-box', 'nested directories-box', 'with annotations-box', 'deeply nested (4 levels)-box', 'box-variable-width', 'box-tabs']) {
    const model = raw(captures()[id])
    expect(() => ast(model).nodes.map((node: any) => node.indent)).toThrow('physical box-prefix columns, not normalized virtual indentation')
    expect(() => all(db(model).getRoot()).slice(1).map(node => node.level)).toThrow('physical box-prefix columns, not normalized virtual indentation')
  }
})
test('Agentic missing or ambiguous native source evidence stays a binding gap', () => {
  const capture = captures().children
  expect(() => ast(capture.native.value.body).nodes[0].indent).toThrow('gap:')
  for (const mutate of [
    (model: any) => { model.nativeTreeviewSource.map.nodes = {} },
    (model: any) => model.nativeTreeviewSource.map.nodes.delete('treeview-1'),
    (model: any) => model.nativeTreeviewSource.map.nodes.get('treeview-1').col++,
    (model: any) => model.nativeTreeviewSource.map.spans.nodes.get('treeview-1').start.offset++,
    (model: any) => model.nativeTreeviewSource.map.nodes.set('duplicate', { ...model.nativeTreeviewSource.map.nodes.get('treeview-1') }),
  ]) {
    const model = raw(captures().children); mutate(model)
    expect(() => ast(model).nodes[1].indent).toThrow('gap:')
  }
  const legacy = raw(captures().children); legacy.nativeTreeviewSource.map = undefined
  expect(() => ast(legacy).nodes[0].indent).toThrow('retains no Treeview source positions')
})
