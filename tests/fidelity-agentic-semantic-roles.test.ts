import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { nativeSchemaView } from '../unified/mermaid-fidelity/schema-views.mjs'

const revive = (_key: string, value: any): any => value?.__map || value?.$map ? new Map(value.__map ?? value.$map) : value?.__set || value?.$set ? new Set(value.__set ?? value.$set) : value
const fixture = () => JSON.parse(readFileSync(new URL('./fixtures/agentic-head-semantic-roles.json', import.meta.url), 'utf8'), revive)
const hooks = { unavailable: (why: string): never => { throw Error('gap: ' + why) }, unsupported: (why: string): never => { throw Error('unsupported: ' + why) } }
const view = (family: string, raw: any) => nativeSchemaView('adewale/agentic-mermaid', family, raw, hooks)

test('Agentic flow/input semantic roles reach the original shape assertions before diagnostics', () => {
  const capture = fixture().input, observed = view('agentflow', { ...capture.model, nativeLayout: () => capture.layout })
  const shapes = Object.fromEntries(observed.getData().nodes.map((node: any) => [node.id, node.shape]))
  expect(shapes).toEqual({ a: 'lean-right', m: 'lean-right', f: 'flowGroup' })
  const a = observed.getSemanticModel().vertices.find((node: any) => node.id === 'a')
  expect(a).toMatchObject({ shape: 'lean-right', vertexKind: 'input' })
  expect(() => observed.getDiagnostics()).toThrow('Agentic AgentflowBody does not retain a diagnostic list')
})
test('Agentic collapsed containers translate their semantic role rather than their physical subroutine glyph', () => {
  const capture = JSON.parse(readFileSync(new URL('./fixtures/agentic-head-layout-ast.json', import.meta.url), 'utf8'), revive)['agentflow-collapsed-layout']
  const observed = view('agentflow', { ...capture.native.value.body, nativeLayout: () => capture.layout })
  expect(observed.getData().nodes).toHaveLength(1)
  expect(observed.getData().nodes[0]).toMatchObject({ id: 'f', shape: 'collapsedGroup', isGroup: false })
})
test('Agentic typed UseCase models project the normalized AST v1 envelope at EOF', () => {
  const capture = fixture().empty, ast = view('usecase', { ...capture.model, nativeParser: 'parseUsecaseModel' }).getAST()
  expect(ast).toEqual({ version: 1, diagramType: 'usecase', source: 'usecase-beta', header: { keyword: 'usecase', direction: 'LR', span: [0, 12] }, nodes: {}, edges: [], groups: {}, classDefs: {}, statements: [] })
})
test('Agentic typed UseCase AST retains complete native semantic tables and serializable JSON key order', () => {
  const capture = fixture().complete, ast = view('usecase', { ...capture.model, nativeParser: 'parseUsecaseModel', nativeLayout: () => capture.layout }).getAST()
  expect(ast).toMatchObject({ version: 1, diagramType: 'usecase', header: { keyword: 'usecase', direction: 'LR' }, nodes: { User: { shape: 'actor-hollow', attrs: { parentId: 'Auth', stereotype: 'Human' } }, Payload: { attrs: { propertyOrder: { '': ['ok'] } } } } })
  expect(ast.edges[0]).toMatchObject({ id: 'includeEdge', source: 'Login', target: 'Login', label: 'include', attrs: { animate: true, animation: 'fast', minlen: 1 } })
  expect(ast.edges[1]).toMatchObject({ source: 'note-0', target: 'Login', attrs: { relationshipType: 'note', internal: true } })
  expect(ast.edges[1].id).toBe(capture.layout.edges.find((edge: any) => edge.to === 'note-0').id)
  expect(JSON.parse(JSON.stringify(ast)).nodes.Payload.attrs.propertyOrder).toEqual({ '': ['ok'] })
  const directed = fixture().direction
  expect(view('usecase', { ...directed.model, nativeParser: 'parseUsecaseModel' }).getAST().header.direction).toBe('TB')
})
