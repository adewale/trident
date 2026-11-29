import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { nativeSchemaView } from '../unified/mermaid-fidelity/schema-views.mjs'
import { parseAgenticSource } from '../unified/mermaid-fidelity/agentic-parser.mjs'

// Actual parseRegisteredMermaid bodies from the reviewed 927b907d HEAD archive.
// Exercise the frozen native records, including fields absent from tiny fixtures.
const captures = gunzipSync(readFileSync(new URL('../docs/evidence/parser-version-review-2026-11-29/adewale--agentic-mermaid-head.jsonl.gz', import.meta.url))).toString().trim().split('\n').map(line => JSON.parse(line))
const hooks = { unavailable: (why: string): never => { throw Error('gap: ' + why) }, unsupported: (why: string): never => { throw Error('unsupported: ' + why) } }
const revive = (_key: string, value: any): any => value?.__map || value?.$map ? new Map(value.__map ?? value.$map) : value?.__set || value?.$set ? new Set(value.__set ?? value.$set) : value
const body = (id: string) => JSON.parse(JSON.stringify(captures.find(row => row.id === id).value), revive)
const view = (raw: any) => nativeSchemaView('adewale/agentic-mermaid', raw.kind, raw, hooks)

test('Agentic Cynefin projects native domains and transitions without filtering candidate data', () => {
  const raw = body('docs:cynefin:1'), observed = view(raw)
  expect([...observed.getDomains().values()]).toEqual(raw.domains)
  expect(observed.getTransitions()).toEqual(raw.transitions.map((item: any) => ({ label: undefined, ...item })))
  raw.transitions.push({ from: 'complex', to: 'complex' })
  expect(view(raw).getTransitions().at(-1)).toEqual({ from: 'complex', to: 'complex', label: undefined })
})
test('Agentic Wardley retains native percentage coordinates, links and evolution trends', () => {
  const raw = body('docs:wardley:0'), data = view(raw).getWardleyData()
  expect(data.nodes[0]).toEqual({ id: 'Business', label: 'Business', x: 63, y: 95, className: 'anchor' })
  expect(data.trends).toEqual([{ nodeId: 'Kettle', targetX: 62, targetY: 43 }, { nodeId: 'Power', targetX: 89, targetY: 10 }])
  expect(data.links).toEqual(raw.links)
  expect(data.notes).toEqual(raw.notes)
})
test('Agentic Venn binds subsets, text, styles and the final native set cursor', () => {
  for (const id of ['docs:venn:0', 'docs:venn:2', 'docs:venn:7']) {
    const raw = body(id), observed = view(raw)
    expect(observed.getSubsetData()).toEqual(raw.subsets.map((item: any) => ({ label: undefined, ...item })))
    expect(observed.getTextData()).toEqual(raw.textNodes.map((item: any) => ({ label: undefined, ...item })))
    expect(observed.getStyleData()).toEqual(raw.styles)
    expect(observed.getCurrentSets()).toEqual(raw.subsets.at(-1)?.sets)
    expect(() => observed.getIndentMode()).toThrow('unsupported:')
  }
})
test('Agentic Block traverses native children, columns, classes and edges', () => {
  for (const row of captures.filter(row => row.family === 'block' && row.value)) {
    const raw = structuredClone(row.value), observed = view(raw)
    expect(observed.getBlocks()).toEqual(raw.root.children)
    expect(observed.getBlock('root')).toEqual(raw.root)
    expect(observed.getColumns('root')).toBe(raw.root.columns || raw.root.children.length)
    expect(observed.getEdges()).toEqual(raw.edges)
    expect([...observed.getClasses().values()]).toEqual(raw.classDefs)
    const visit = (items: any[]) => { for (const item of items) { expect(observed.getBlock(item.id)).toEqual(item); expect(observed.getColumns(item.id)).toBe(item.columns || (item.children ? item.children.length : -1)); visit(item.children ?? []) } }
    visit(raw.root.children)
    expect(observed.getBlock('absent')).toBeUndefined()
    expect(observed.getColumns('absent')).toBe(-1)
  }
})
test('Agentic Timeline keeps native section and event ordering without inventing Mermaid database counters', () => {
  for (const id of ['registry:timeline', 'editor:timeline', 'corpus:mermaid-upstream-suite-bench:timeline-upstream-should-parse-td-direction']) {
    const raw = body(id), observed = view(raw)
    expect(observed.getDirection()).toBe(raw.direction ?? 'LR')
    expect(observed.getSections()).toEqual(raw.sections.filter((section: any) => section.label !== undefined).map((section: any) => section.label))
    const expected = raw.sections.flatMap((section: any) => section.periods.map((period: any) => ({ section: section.label ?? '', type: section.label ?? '', task: period.label, events: period.events.map((event: any) => event.text) })))
    const tasks = observed.getTasks()
    expect(tasks.map(({ section, type, task, events }: any) => ({ section, type, task, events }))).toEqual(expected)
    if (tasks.length) {
      expect(() => tasks[0].id).toThrow('unsupported:')
      expect(() => tasks[0].score).toThrow('unsupported:')
    }
  }
})
test('Agentic C4 deployment boundaries retain the native node macro and written attributes', () => {
  const raw = JSON.parse(readFileSync(new URL('./fixtures/agentic-head-c4-deployment.json', import.meta.url), 'utf8'))
  const observed = view(raw)
  expect(observed.getBoundary('node')).toMatchObject({ alias: 'node', label: { text: 'Web server' }, type: { text: 'Ubuntu' }, descr: { text: 'Production' }, nodeType: 'node', tags: 'public', link: 'https://example.com' })
  expect(observed.getBoundary('default').type).toEqual({ text: 'node' })
})
test('Agentic Eventmodeling requires native layout instead of substituting authored frame sources', () => {
  expect(() => view(body('docs:eventmodeling:0')).getState()).toThrow('gap:')
  const capture = JSON.parse(readFileSync(new URL('./fixtures/agentic-head-eventmodeling-layout.json', import.meta.url), 'utf8'), revive)
  let calls = 0
  const raw = { ...capture.native.value.body, nativeLayout: () => { calls++; return capture.layout } }, observed = view(raw)
  expect(calls).toBe(0)
  const state = observed.getState()
  expect(calls).toBe(1)
  expect(state.relations.map(({ sourceBox, targetBox }: any) => [sourceBox.frame.name, targetBox.frame.name])).toEqual([['01', '02'], ['02', '03'], ['03', '04']])
  expect(state.relations[0].sourceBox).toBe(state.boxes[0])
  expect(() => state.relations[0].source).toThrow('unsupported:')
})
test('Agentic Agentflow raw and layout edge reads retain native semantic markers and instruction metadata', () => {
  const captured = JSON.parse(readFileSync(new URL('./fixtures/agentic-head-agentflow-edge.json', import.meta.url), 'utf8'), revive)
  const observed = view(captured.value)
  for (const edge of [observed.getEdges()[0], observed.getData().edges[0]]) {
    expect(edge.id).toBe('e1')
    expect(edge.metadata).toEqual({ instruction: 'Pass the distilled question and any relevant context to the next step' })
    expect(edge.edgeSemantic).toBe('sequence')
  }
  const unannotated = view(body('docs:agentflow:4'))
  expect(unannotated.getEdges().map((edge: any) => edge.edgeSemantic)).toEqual(['sequence', 'sequence', 'failure', 'reference'])
  expect(unannotated.getData().edges.map((edge: any) => edge.edgeSemantic)).toEqual(['sequence', 'sequence', 'failure', 'reference'])
  expect(unannotated.getData().edges[0].metadata).toBeUndefined()
})
const extraProbes = () => JSON.parse(readFileSync(new URL('./fixtures/agentic-head-layout-ast.json', import.meta.url), 'utf8'), revive)
test('Agentic Agentflow layout reads expose native visible groups and collapsed nodes', () => {
  for (const id of ['agentflow-flow-layout', 'agentflow-collapsed-layout']) {
    const capture = extraProbes()[id], raw = capture.native.value.body
    let calls = 0
    raw.nativeLayout = () => { calls++; return capture.layout }
    const observed = view(raw)
    expect(calls).toBe(0)
    const data = observed.getData()
    expect(calls).toBe(1)
    expect(data.nodes.map(({ id, parentId, isGroup }: any) => ({ id, parentId, isGroup }))).toEqual([
      ...capture.layout.nodes.map(({ id, parentId }: any) => ({ id, parentId, isGroup: false })),
      ...capture.layout.groups.map(({ id, parentId }: any) => ({ id, parentId, isGroup: true })),
    ])
    expect(data.edges.map(({ start, end }: any) => [start, end])).toEqual(capture.layout.edges.map(({ from, to }: any) => [from, to]))
    if (id === 'agentflow-collapsed-layout') expect(data.nodes[0].shape).toBe('collapsedGroup')
    else expect(data.nodes[0].shape).toBe('roundedRect')
  }
})
test('Agentic layout capability stays lazy and never falls back after a native layout failure', () => {
  const source = extraProbes()['agentflow-flow-layout'].source, seen: string[] = []
  const api = { parseAgentflowModel: () => { seen.push('parse'); return {} }, parseRegisteredMermaid: () => { seen.push('editable'); return { ok: true, value: {} } }, layoutMermaid: () => { seen.push('layout'); return { nodes: [] } } }
  const parsed = parseAgenticSource(api, 'agentflow', source)!
  expect(seen).toEqual(['parse'])
  expect(parsed.nativeLayout!()).toEqual({ nodes: [] })
  expect(parsed.nativeLayout!()).toEqual({ nodes: [] })
  expect(seen).toEqual(['parse', 'editable', 'layout'])
  api.layoutMermaid = () => { throw Error('native sentinel') }
  expect(() => parseAgenticSource(api, 'agentflow', source)!.nativeLayout!()).toThrow('Candidate layout fault: native sentinel')
})
test('Agentic UseCase public records answer normalized geometry and minimum-length AST reads', () => {
  const geometry = extraProbes()['usecase-geometry'].native
  const observed = nativeSchemaView('adewale/agentic-mermaid', 'usecase', { ...geometry, nativeParser: 'parseUsecaseModel' }, hooks)
  expect(observed.getAST().nodes).toMatchObject({
    Normal: { shape: 'actor', attrs: { kind: 'actor', actorType: 'normal', business: false } },
    Hollow: { shape: 'actor-hollow', attrs: { kind: 'actor', actorType: 'hollow', business: true } },
    Business: { shape: 'ellipse', attrs: { kind: 'usecase', useCaseShape: 'ellipse', business: true } },
    Ellipse: { shape: 'ellipse', attrs: { kind: 'usecase', useCaseShape: 'ellipse', business: false } },
    RectCase: { shape: 'rect', attrs: { kind: 'usecase', useCaseShape: 'rect', business: false } },
  })
  const lengths = extraProbes()['usecase-lengths'].native
  const edges = nativeSchemaView('adewale/agentic-mermaid', 'usecase', { ...lengths, nativeParser: 'parseUsecaseModel' }, hooks).getAST().edges
  expect(edges.map(({ id, label, attrs }: any) => ({ id, label, minlen: attrs.minlen }))).toEqual([
    { id: 'base', label: undefined, minlen: 1 }, { id: 'two', label: undefined, minlen: 2 }, { id: 'many', label: undefined, minlen: 4 }, { id: 'labelled', label: 'long', minlen: 3 },
  ])
})
test('Agentic UseCase preserves authored accessibility indentation separately from published descriptions', () => {
  const capture = JSON.parse(readFileSync(new URL('./fixtures/agentic-head-usecase-accessibility.json', import.meta.url), 'utf8'), revive)
  const observed = nativeSchemaView('adewale/agentic-mermaid', 'usecase', { ...capture.model, nativeParser: 'parseUsecaseModel' }, hooks)
  expect(observed.getAccDescription()).toBe('First line\nSecond line')
  expect(observed.getAST().accDescr).toBe('First line\n  Second line')
  expect(observed.getAST().accTitle).toBe('Authentication use cases')
})
test('Agentic UseCase AST retains explicitly empty native labels and optional metadata', () => {
  const captures = JSON.parse(readFileSync(new URL('./fixtures/agentic-head-usecase-empty.json', import.meta.url), 'utf8'), revive)
  for (const { model } of captures) {
    const ast = nativeSchemaView('adewale/agentic-mermaid', 'usecase', { ...model, nativeParser: 'parseUsecaseModel' }, hooks).getAST()
    for (const item of model.relationships) if (item.label === '') expect(ast.edges.find((edge: any) => edge.id === item.id).label).toBe('')
    for (const item of model.useCases.values()) if (item.label === '') expect(ast.nodes[item.id].label).toBe('')
    for (const item of model.actors.values()) {
      for (const key of ['icon', 'stereotype']) if (item[key] !== undefined) expect(ast.nodes[item.id].attrs[key]).toBe(item[key])
    }
  }
})
