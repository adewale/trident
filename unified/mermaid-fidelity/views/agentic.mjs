// Agentic 0.5.7 (927b907d): editable family bodies returned by parseRegisteredMermaid.
// Reviewed against each family's published body types and native parser builders.
// These are projections of native data, never parsers or replacement renderers.
import { record, shapeOf, headOf, edgeType, strokeOf, styleStrings, deepUnset } from '../view-core.mjs'
import { usecaseLookups, usecaseState, wardleyView, cynefinView } from './ports.mjs'
import { observedTreeviewIndentation } from '../treeview-observation.mjs'
import { observedRailroadRules } from '../railroad-observation.mjs'

const PROJECT = 'adewale/agentic-mermaid'
const text = raw => ({ getDiagramTitle: () => raw.title ?? '', getAccTitle: () => raw.accessibilityTitle ?? '', getAccDescription: () => raw.accessibilityDescription ?? '' })
const absent = (keys, why) => Object.fromEntries(keys.map(key => [key, why]))

// Public editing bodies retain the same Wardley/Cynefin records as the grammar
// builders. In particular, Wardley coordinates are already percentages.
const wardley = raw => ({ ...text(raw), ...wardleyView(raw) })
const cynefin = raw => ({ ...text(raw), ...cynefinView(raw) })
const venn = (raw, hooks) => ({ ...text(raw),
  getSubsetData: () => raw.subsets.map(item => ({ label: undefined, ...deepUnset(item) })),
  getTextData: () => raw.textNodes.map(item => ({ label: undefined, ...deepUnset(item) })),
  getStyleData: () => deepUnset(raw.styles),
  // VennDb.addSubsetData assigns `current` to this same sets array on every
  // append; no other production method changes it. The ordered body retains it.
  getCurrentSets: () => raw.subsets.at(-1)?.sets,
  getIndentMode: () => hooks.unsupported('Agentic VennBody retains subsets, not the parser indentation mode'),
})
function block(raw) {
  const byId = new Map()
  const visit = node => { byId.set(node.id, node); for (const child of node.children ?? []) visit(child) }; visit(raw.root)
  return { ...text(raw), getBlocks: () => deepUnset(raw.root.children ?? []),
    getBlock: id => { const node = byId.get(id); return node ? deepUnset(node) : undefined },
    getEdges: () => deepUnset(raw.edges), getClasses: () => new Map(raw.classDefs.map(item => [item.id, deepUnset(item)])),
    // These are the native composite columns and children, also used by the
    // candidate scheduler. Mermaid uses -1 for auto/unwritten root columns.
    getColumns: id => { const node = byId.get(id); return node ? node.columns || (node.children ? node.children.length : -1) : -1 },
  }
}
function timeline(raw, hooks) {
  const missing = {
    id: 'Agentic TimelineBody keeps per-parse period identities, not Mermaid database task counters',
    score: 'Agentic TimelineBody keeps no timeline task score',
  }
  const tasks = raw.sections.flatMap(section => section.periods.map(period => record({ section: section.label ?? '', type: section.label ?? '', task: period.label, events: period.events.map(event => event.text) }, 'timeline task', ['id', 'section', 'type', 'task', 'score', 'events'], missing, hooks)))
  return { ...text(raw), getDirection: () => raw.direction ?? 'LR', getSections: () => raw.sections.filter(section => section.label !== undefined).map(section => section.label), getTasks: () => tasks }
}
function eventmodeling(raw, hooks) {
  return { ...text(raw), getState: () => {
    if (typeof raw.nativeLayout !== 'function') return hooks.unavailable('Agentic Eventmodeling relations require its public layoutMermaid API')
    const layout = raw.nativeLayout()
    if (layout?.then) return hooks.unavailable('Asynchronous Agentic layout cannot supply the synchronous database interface')
    const missing = 'Agentic public Eventmodeling layout does not retain this Mermaid renderer field'
    const frames = new Map(raw.frames.map(frame => [frame.id, frame]))
    const boxes = layout.nodes.map(node => {
      const frame = frames.get(node.id)
      if (!frame) return hooks.unavailable('Agentic native Eventmodeling layout node has no authored frame: ' + node.id)
      return record({ x: node.x, y: node.y, dimension: { width: node.w, height: node.h },
        // The native frame retains reset/sources/dataReference/data, but their
        // encoding is not Mermaid's Langium objects or raw inline delimiters.
        // Leave those consumed keys unmapped, never assert semantic absence.
        frame: record({ name: frame.id, modelEntityType: frame.type, entityIdentifier: frame.entity }, 'Eventmodeling frame', ['$type', 'sourceFrames', 'dataReference', 'dataInlineValue'], {}, hooks),
      }, 'Eventmodeling box', [], absent(['r', 'leftSibling', 'swimlane', 'visual', 'text', 'index'], missing), hooks)
    })
    const byId = new Map(boxes.map(box => [box.frame.name, box]))
    return record({ boxes, relations: layout.edges.map(edge => {
      const sourceBox = byId.get(edge.from), targetBox = byId.get(edge.to)
      if (!sourceBox || !targetBox) return hooks.unavailable('Agentic native Eventmodeling relation has an absent frame endpoint')
      return record({ sourceBox, targetBox }, 'Eventmodeling relation', [], absent(['visual', 'source', 'target'], missing), hooks)
    }) }, 'Eventmodeling state', [], absent(['swimlanes', 'maxR', 'sortedSwimlanesArray', 'previousFrame', 'previousSwimlaneNumber'], missing), hooks)
  } }
}

// RailroadBody retains all rule occurrences; common.ts folds singleton sequences
// and choices. Unbounded max is native null, Mermaid Infinity. Neither keeps a
// separator/comment in parsed grammar data; these are optional DB record slots.
function railroad(raw, hooks) {
  const label = value => value.type === 'terminal' ? '"' + value.value + '"' : value.type === 'nonterminal' ? value.name : value.type === 'special' ? value.text : '(...)'
  const node = value => {
    switch (value.type) {
      case 'terminal': return { type: value.type, value: value.value }
      case 'nonterminal': return { type: value.type, name: value.name }
      case 'special': return { type: value.type, text: value.text }
      case 'sequence': return { type: value.type, elements: value.elements.map(node) }
      // pegParser.ts uses the same DB choice record for ordered PEG choice;
      // preserve alternative order, rather than treating its extra native flag
      // as lack of support. These are DB observations, not an IR round trip.
      case 'choice': return { type: value.type, alternatives: value.alternatives.map(node) }
      case 'optional': return { type: value.type, element: node(value.element) }
      case 'repetition': return { type: value.type, element: node(value.element), min: value.min, max: value.max === null ? Infinity : value.max, separator: undefined }
      case 'predicate': return { type: 'special', text: value.operator + label(node(value.element)) }
      case 'any': return { type: 'special', text: '.' }
      case 'exception': return { type: 'sequence', elements: [node(value.base), { type: 'terminal', value: '-' }, node(value.except)] }
      default: return hooks.unavailable('Unreviewed Agentic Railroad expression: ' + value.type)
    }
  }
  const rules = () => raw.rules.map(rule => ({ name: rule.name, definition: node(rule.definition), comment: undefined }))
  return { ...text(raw), getTitle: () => raw.title ?? '', getRules: rules, getRule: name => new Map(rules().map(rule => [rule.name, rule])).get(name) }
}
function railroadAst(raw, hooks) {
  const observed = observedRailroadRules(raw, hooks)
  if (observed) return { $type: 'Railroad', title: raw.title, accTitle: raw.accessibilityTitle, accDescr: raw.accessibilityDescription, rules: observed }
  const lost = 'Agentic RailroadBody retains normalized expressions, not whether a singleton sequence or choice was written'
  return record({ $type: 'Railroad', title: raw.title, accTitle: raw.accessibilityTitle, accDescr: raw.accessibilityDescription,
    rules: raw.rules.map(rule => record({ $type: 'RailroadRule', name: rule.name }, 'RailroadRule', ['name', 'definition'], { definition: lost }, hooks)),
  }, 'Railroad', ['title', 'accTitle', 'accDescr', 'rules'], {}, hooks)
}

// Full public parsing also returns exact authored spans and legacy locations.
// Read their column, never reconstruct whitespace from parent/depth. The source
// token is inspected only to REFUSE ambiguous box-prefix normalization; no
// model value is obtained by parsing or scanning the diagram source.
const TREE_BOX_INDENT = 'Agentic Treeview source positions retain physical box-prefix columns, not normalized virtual indentation widths'
function treeviewIndent(raw, node, hooks) {
  const observed = observedTreeviewIndentation(raw, hooks)
  if (observed) return observed.get(node.id)
  const evidence = raw.nativeTreeviewSource
  if (!evidence) return hooks.unavailable('Agentic Treeview indentation requires its native source-map carrier')
  if (!evidence.map) return hooks.unsupported('Agentic parseRegisteredMermaid result retains no Treeview source positions')
  const positions = evidence.map.nodes, spans = evidence.map.spans?.nodes
  if (typeof positions?.get !== 'function' || typeof positions?.[Symbol.iterator] !== 'function' || typeof spans?.get !== 'function') return hooks.unavailable('Agentic Treeview native source position maps are missing or malformed')
  const point = positions?.get(node.id), span = spans?.get(node.id)
  if (!point || !span || !Number.isSafeInteger(point.col) || point.col < 1 || !Number.isSafeInteger(point.line) || point.line < 1 || point.col !== span.start?.col || !Number.isSafeInteger(span.start?.line) || span.start.line < 1 || !Number.isSafeInteger(span.start?.offset) || !Number.isSafeInteger(span.end?.offset) || typeof evidence.text !== 'string' || span.start.offset < 0 || span.end.offset <= span.start.offset || span.end.offset > evidence.text.length) return hooks.unavailable('Agentic Treeview native source position and authored span are missing or inconsistent')
  // Legacy location lines address canonicalSource, while exact spans address
  // the original input (including frontmatter). Their columns agree; their
  // line numbers need not. Validate the authored offset's whitespace prefix.
  const start = span.start.offset, lineStart = start - (point.col - 1)
  if (lineStart < 0 || lineStart > 0 && !['\r', '\n'].includes(evidence.text[lineStart - 1]) || !/^[\t ]*$/.test(evidence.text.slice(lineStart, start)) || [...positions].filter(([, value]) => value.line === point.line && value.col === point.col).length !== 1) return hooks.unavailable('Agentic Treeview native source column is ambiguous or inconsistent with its authored span')
  if ('├└┣┗│┃'.includes(evidence.text[start])) return hooks.unsupported(TREE_BOX_INDENT)
  return point.col - 1
}
function treeview(raw, hooks) {
  const byId = new Map(raw.nodes.map((n, i) => [n.id, { ...n, ordinal: i + 1 }]))
  if (byId.size !== raw.nodes.length) return hooks.unavailable('Agentic tree has duplicate native identities')
  const children = new Map()
  for (const n of raw.nodes) {
    if (n.parentId !== undefined && !byId.has(n.parentId)) return hooks.unavailable('Agentic tree parent is absent: ' + n.parentId)
    const list = children.get(n.parentId) ?? []; list.push(n); children.set(n.parentId, list)
  }
  for (const n of raw.nodes) {
    const seen = new Set(); let current = n
    while (current) { if (seen.has(current.id)) return hooks.unavailable('Agentic tree has cyclic parents'); seen.add(current.id); current = byId.get(current.parentId) }
  }
  const visit = (node, ancestors = new Set()) => {
    if (ancestors.has(node.id)) return hooks.unavailable('Agentic tree has cyclic parents')
    const next = new Set(ancestors); next.add(node.id)
    return record({ id: byId.get(node.id).ordinal, name: node.label, nodeType: node.nodeType, icon: node.icon, cssClass: node.className, description: node.description, get level() { return treeviewIndent(raw, node, hooks) },
      children: (children.get(node.id) ?? []).map(child => visit(child, next)),
    }, 'TreeView node', ['level', 'BBox'], { BBox: 'TreeView bounds are renderer data' }, hooks)
  }
  return { ...text(raw), getCount: () => raw.nodes.length + 1, getRoot: () => ({ id: 0, level: -1, name: '/', nodeType: 'directory', children: (children.get(undefined) ?? []).map(n => visit(n)) }) }
}
function treeviewAst(raw, hooks) {
  return { $type: 'TreeView', title: raw.title, accTitle: raw.accessibilityTitle, accDescr: raw.accessibilityDescription,
    nodes: raw.nodes.map(n => record({ $type: 'TreeNode', name: n.label + (n.nodeType === 'directory' ? '/' : ''), classAnnotation: n.className, descAnnotation: n.description, get indent() { const width = treeviewIndent(raw, n, hooks); return width === 0 ? undefined : width },
      ...(n.icon !== 'none' ? { iconAnnotation: n.icon } : {}),
    }, 'TreeNode', ['indent', 'iconAnnotation'], { ...(n.icon === 'none' ? { iconAnnotation: 'Agentic normalizes empty icon() and icon(none) to the same value' } : {}) }, hooks)),
  }
}

// UsecaseBody keeps the published records, including JSON property order, but
// drops the grammar model's source/header/statement spans and normalized AST.
function usecaseAst(raw, hooks) {
  const common = item => ({ ...(item.label !== item.id ? { label: item.label } : {}), ...(item.classes.length ? { classes: [...item.classes] } : {}), ...(item.styles.length ? { styles: [...item.styles] } : {}) })
  const nodes = Object.fromEntries([
    ...[...raw.actors].map(([id, item]) => [id, { ...common(item), shape: { normal: 'actor', hollow: 'actor-hollow', awesome: 'actor-awesome', icon: 'actor-icon' }[item.type] ?? item.type,
      attrs: { kind: 'actor', actorType: item.type, business: item.business, labelType: item.labelType, ...(item.icon !== undefined ? { icon: item.icon } : {}), ...(item.stereotype !== undefined ? { stereotype: item.stereotype } : {}), ...(item.parentId !== undefined ? { parentId: item.parentId } : {}) } }]),
    ...[...raw.useCases].map(([id, item]) => [id, { ...common(item), shape: item.shape,
      attrs: { kind: 'usecase', useCaseShape: item.shape, business: item.business, labelType: item.labelType, ...(item.stereotype !== undefined ? { stereotype: item.stereotype } : {}), ...(item.parentId !== undefined ? { parentId: item.parentId } : {}) } }]),
    ...[...raw.notes].map(([id, item]) => [id, { label: item.label, shape: 'note', attrs: { kind: 'note', target: item.target, labelType: item.labelType } }]),
    ...[...raw.jsonNodes].map(([id, item]) => [id, { ...common(item), label: id, shape: 'json-table', attrs: { kind: 'json', value: item.value, propertyOrder: Object.fromEntries(item.propertyOrder), labelType: 'text' } }]),
  ])
  const edges = raw.relationships.map(item => ({ id: item.id, source: item.source, target: item.target, ...(item.label !== undefined ? { label: item.label } : {}), ...(item.classes.length ? { classes: [...item.classes] } : {}), ...(item.styles.length ? { styles: [...item.styles] } : {}),
    attrs: { relationshipType: item.type, arrowType: item.arrowType, minlen: item.minlen, explicitId: item.explicitId, animate: item.animate, ...(item.animation !== undefined ? { animation: item.animation } : {}), ...(item.labelType !== undefined ? { labelType: item.labelType } : {}) } }))
  // This is Trident's normalized AST protocol tag, as with the $type tags in
  // other AST adapters. Family/direction come from the native typed model.
  // Mermaid's own builder also publishes the final model direction in header.
  return record({ version: 1, diagramType: raw.type, source: raw.source, header: { keyword: raw.type, direction: raw.direction === 'TD' ? 'TB' : raw.direction, span: raw.headerSpan },
    accTitle: raw.accTitle || undefined, accDescr: raw.accDescription || undefined, statements: raw.statements,
    nodes, edges: [...edges, ...[...raw.notes.values()].map(note => ({
      get id() {
        if (typeof raw.nativeLayout !== 'function') return hooks.unavailable('Agentic UseCase note edge identity requires its public layoutMermaid API')
        const layout = raw.nativeLayout()
        if (layout?.then) return hooks.unavailable('Asynchronous Agentic layout cannot supply the synchronous database interface')
        const matches = layout.edges.filter(edge => edge.from === note.id && edge.to === note.target || edge.to === note.id && edge.from === note.target)
        if (matches.length !== 1) return hooks.unavailable('Agentic native UseCase note attachment has no unique public layout edge')
        return matches[0].id
      }, source: note.id, target: note.target,
      attrs: { relationshipType: 'note', arrowType: 2, pattern: 'dotted', minlen: 1, explicitId: false, animate: false, internal: true } }))],
    groups: Object.fromEntries([...raw.systemBoundaries].map(([id, item]) => [id, { ...(item.label !== id ? { title: item.label } : {}), nodes: [...item.members], ...(item.classes.length ? { classes: [...item.classes] } : {}), ...(item.styles.length ? { styles: [...item.styles] } : {}), attrs: { kind: 'systemBoundary', boundaryType: item.type, labelType: item.labelType } }])),
    classDefs: Object.fromEntries([...raw.classDefs].map(([id, item]) => [id, { styles: [...item.styles] }])),
  }, 'usecase AST', ['source', 'header', 'statements'], {}, hooks)
}
function usecase(raw, hooks) {
  // Public parseUsecaseModel retains the same published state and source
  // occurrences as its Pele-derived grammar; the editing body drops the latter.
  if (raw.nativeParser === 'parseUsecaseModel') return {
    ...usecaseState(raw, hooks, PROJECT, 'Agentic'),
    getDiagramTitle: () => raw.title ?? '',
    getAccTitle: () => raw.accTitle ?? '',
    getAccDescription: () => raw.accDescr ?? '',
    getAST: () => raw.source === undefined ? undefined : usecaseAst(raw, hooks),
  }
  const nodes = kind => new Map(raw.nodes.filter(n => n.kind === kind).map(({ kind: _kind, ...n }) => [n.id, n]))
  const keyed = list => new Map(list.map(n => [n.id, n]))
  return usecaseLookups({ ...text(raw), getDirection: () => raw.direction,
    getActors: () => nodes('actor'), getUseCases: () => nodes('usecase'),
    getSystemBoundaries: () => keyed(raw.boundaries), getRelationships: () => raw.relationships,
    getNotes: () => keyed(raw.notes), getClassDefs: () => keyed(raw.classDefs),
    getJsonNodes: () => keyed(raw.jsonNodes.map(n => ({ ...n, propertyOrder: Object.fromEntries(n.propertyOrder) }))),
    getAST: () => hooks.unsupported('Agentic UsecaseBody retains published records, not the normalized AST and source spans'),
  }, hooks)
}

const AF_RENDERER = 'Agentic parsed AgentflowBody does not retain Mermaid renderer/private DB state'
const AF_SKIP = new Set(['shape', 'view', 'icon', 'img', 'form', 'pos', 'w', 'h', 'class', 'style', 'labelType'])
const AF_ROLE_SHAPES = { task: 'roundedRect', tool: 'subroutine', input: 'lean-right', decision: 'diamond', refdoc: 'lin-doc', action: 'hexagon' }
function agentflow(raw, hooks) {
  const graph = raw.graph, groups = []
  const walk = items => { for (const group of items) { groups.push(group); walk(group.children) } }; walk(graph.subgraphs)
  const metadata = id => raw.metadata.get(id)
  const no = keys => absent(keys, AF_RENDERER)
  const vertexType = n => AF_ROLE_SHAPES[metadata(n.id)?.shape] ?? metadata(n.id)?.shape ?? AF_ROLE_SHAPES[raw.roles.get(n.id)] ?? n.authoredShape ?? shapeOf(n.shape) ?? n.shape
  const vertex = n => record({ id: n.id, text: n.label, type: vertexType(n), ...(n.markdownLabel ? { labelType: 'markdown' } : {}), ...(n.href ? { link: n.href } : {}),
    styles: styleStrings(graph.nodeStyles.get(n.id)), classes: (graph.classAssignments.get(n.id) ?? '').split(/\s+/).filter(Boolean),
    ...(metadata(n.id) ? { metadata: metadata(n.id) } : {}), ...(raw.connectors.has(n.id) ? { isConnector: true } : {}),
  }, 'Agentflow vertex', ['labelType', 'props', 'link', 'linkTarget', 'haveCallback', 'domId', 'dir'], no(['labelType', 'props', 'link', 'linkTarget', 'haveCallback', 'domId', 'dir']), hooks)
  const vertices = () => new Map([...graph.nodes].map(([id, n]) => [id, vertex(n)]))
  const edgeSemantic = e => !e.hasArrowStart && e.style === 'solid' && e.hasArrowEnd && (e.endMarker ?? 'arrow') === 'arrow' ? 'sequence' : !e.hasArrowStart && e.style === 'solid' && e.hasArrowEnd && e.endMarker === 'cross' ? 'failure' : !e.hasArrowStart && !e.hasArrowEnd && e.style === 'dotted' ? 'reference' : hooks.unavailable('No reviewed Agentflow canonical edge semantic for native markers')
  // Native graph.linkStyles/linkCurves retain authored presentation. Their
  // Mermaid DB encodings remain unreviewed at all three edge consumers.
  const edges = () => graph.edges.map(e => record({ start: e.source, end: e.target, text: e.label ?? '', type: edgeType(e.hasArrowStart ? headOf(e.startMarker ?? 'arrow') : 'none', e.hasArrowEnd ? headOf(e.endMarker ?? 'arrow') : 'none'),
    stroke: strokeOf(e.style), length: e.length ?? 1, ...(e.id !== undefined ? { id: e.id } : {}),
    metadata: e.id !== undefined ? metadata(e.id) : undefined, get edgeSemantic() { return edgeSemantic(e) },
  }, 'Agentflow edge', ['id', 'isUserDefinedId', 'labelType', 'classes', 'style', 'interpolate', 'edgeSemantic'], no(['id', 'isUserDefinedId', 'labelType', 'classes', 'edgeSemantic']), hooks))
  const subGraphs = () => groups.map(g => record({ id: g.id, title: g.label, nodes: [...g.nodeIds, ...g.children.map(child => child.id)], type: 'flow', dir: g.direction,
    classes: (graph.classAssignments.get(g.id) ?? '').split(/\s+/).filter(Boolean), ...(metadata(g.id) ? { metadata: metadata(g.id) } : {}),
  }, 'Agentflow flow', ['labelType'], no(['labelType']), hooks))
  const mappings = () => raw.mappings.map(m => ({ id: m.id, type: m.type === 'flow' ? 'subgraph' : m.type, position: record({ startLine: m.line, startColumn: m.col - 1, endLine: m.endLine, endColumn: m.endCol - 1 }, 'Agentflow position', ['startIndex', 'endIndex'], absent(['startIndex', 'endIndex'], 'Agentic Agentflow mappings keep line/column positions, not absolute indices'), hooks) }))
  const byId = id => mappings().find(m => m.id === id)
  const data = () => {
    if (groups.length) {
      if (typeof raw.nativeLayout !== 'function') return hooks.unavailable('Agentic group layout requires its public layoutMermaid API')
      const layout = raw.nativeLayout()
      if (layout?.then) return hooks.unavailable('Asynchronous Agentic layout cannot supply the synchronous database interface')
      const node = (item, isGroup) => {
        const flow = groups.find(group => group.id === item.id)
        if (isGroup && !flow) return hooks.unavailable('Agentic native layout group has no parsed flow identity: ' + item.id)
        // Native roles remain semantic through layout: a collapsed flow paints
        // with a subroutine glyph, but is still a collapsed container, not a tool.
        const shape = isGroup ? 'flowGroup' : flow && metadata(item.id)?.view === 'collapsed' ? 'collapsedGroup'
          : AF_ROLE_SHAPES[raw.roles.get(item.id)] ?? ({ rounded: 'roundedRect', 'lean-r': 'lean-right' })[item.shape] ?? item.shape
        return record({ id: item.id, label: item.label, parentId: item.parentId, isGroup, shape, metadata: metadata(item.id), x: item.x, y: item.y, width: item.w, height: item.h,
        }, 'Agentflow native layout node', ['shape', 'labelType', 'cssClasses', 'cssStyles'], no(['padding', 'look', 'colorIndex', 'cssCompiledStyles', 'labelType', 'cssClasses', 'cssStyles']), hooks)
      }
      return record({ nodes: [...layout.nodes.map(item => node(item, false)), ...layout.groups.map(item => node(item, true))],
        edges: layout.edges.map(item => record({ id: item.id, start: item.from, end: item.to, label: item.label?.text ?? '', parentId: item.parentId, points: item.path.map(([x, y]) => ({ x, y })) }, 'Agentflow native layout edge', ['id', 'start', 'end', 'label', 'parentId', 'style', 'interpolate'], no(['type', 'pattern', 'minlen', 'metadata', 'edgeSemantic', 'isUserDefinedId', 'labelType', 'labelpos', 'thickness', 'classes', 'arrowTypeStart', 'arrowTypeEnd', 'animate', 'animation']), hooks)),
        connectors: [...raw.connectors].map(id => vertex(graph.nodes.get(id))),
      }, 'Agentflow layout data', [], no(['other', 'config']), hooks)
    }
    const parent = new Map(groups.flatMap(g => g.nodeIds.map(id => [id, g.id])))
    const observedEdges = edges()
    const node = fields => record(fields, 'Agentflow layout node', [], no(['padding', 'look', 'colorIndex', 'cssCompiledStyles', 'width', 'height', 'labelType', 'cssClasses', 'cssStyles']), hooks)
    return record({ nodes: [...graph.nodes.values()].map(n => node({ id: n.id, label: n.label, shape: AF_ROLE_SHAPES[raw.roles.get(n.id)] ?? hooks.unavailable('No reviewed Agentflow connector layout shape'), parentId: parent.get(n.id), isGroup: false, metadata: metadata(n.id) })),
      edges: graph.edges.map((e, index) => record({ start: e.source, end: e.target, label: e.label ?? '', type: observedEdges[index].type, pattern: strokeOf(e.style), minlen: e.length ?? 1, ...(e.id !== undefined ? { id: e.id } : {}), metadata: e.id !== undefined ? metadata(e.id) : undefined, get edgeSemantic() { return edgeSemantic(e) } }, 'Agentflow layout edge', ['id', 'isUserDefinedId', 'labelType', 'labelpos', 'thickness', 'classes', 'arrowTypeStart', 'arrowTypeEnd', 'style', 'interpolate', 'animate', 'animation', 'metadata'], no(['id', 'isUserDefinedId', 'labelType', 'labelpos', 'thickness', 'classes', 'arrowTypeStart', 'arrowTypeEnd', 'animate', 'animation', 'metadata']), hooks)), connectors: [...raw.connectors].map(id => vertex(graph.nodes.get(id))),
    }, 'Agentflow layout data', [], no(['other', 'config']), hooks)
  }
  const meta = id => { const value = Object.fromEntries(Object.entries(metadata(id) ?? {}).filter(([key]) => !AF_SKIP.has(key))); return Object.keys(value).length ? { metadata: value } : {} }
  const semantic = () => {
    const observedEdges = edges()
    return record({ direction: graph.direction,
    vertices: [...graph.nodes.values()].filter(n => !raw.connectors.has(n.id) && !groups.some(g => g.id === n.id)).map(n => { const type = vertexType(n); return { id: n.id, label: n.label, shape: type === 'round' ? 'rect' : type, vertexKind: raw.roles.get(n.id), ...meta(n.id) } }),
    connectors: [...raw.connectors].map(id => ({ id, ...(graph.nodes.get(id)?.label !== id ? { title: graph.nodes.get(id)?.label } : {}), ...meta(id) })),
    edges: graph.edges.map((e, index) => ({ start: e.source, end: e.target, ...(e.id !== undefined ? { id: e.id } : {}), ...(e.label ? { label: e.label } : {}), type: observedEdges[index].type, stroke: strokeOf(e.style), length: e.length ?? 1, edgeSemantic: edgeSemantic(e), ...(e.id ? meta(e.id) : {}) })),
    subGraphs: groups.map(g => ({ id: g.id, nodes: [...g.nodeIds, ...g.children.map(c => c.id)], title: g.label, type: 'flow', ...(g.direction ? { direction: g.direction } : {}), ...meta(g.id) })),
  }, 'Agentflow semantic model', ['diagnostics'], { diagnostics: 'Agentic AgentflowBody does not retain a diagnostic list' }, hooks, ['diagnostics'])
  }
  return { ...text(raw), getVertices: vertices, getEdges: edges, getSubGraphs: subGraphs, getDirection: () => graph.direction,
    getData: data, getSemanticModel: semantic, getConnectors: () => [...raw.connectors].map(id => vertex(graph.nodes.get(id))),
    getDiagnostics: () => hooks.unsupported('Agentic AgentflowBody does not retain a diagnostic list'),
    getElementMappings: mappings, getElementById: byId,
    getElementsOnLine: line => mappings().filter(m => line >= m.position.startLine && line <= m.position.endLine),
    getElementAtPosition: (line, column) => mappings().filter(({ position: p }) => !(line < p.startLine || line > p.endLine || line === p.startLine && column < p.startColumn || line === p.endLine && column > p.endColumn)).sort((a, b) => a.position.endLine - a.position.startLine - (b.position.endLine - b.position.startLine) || a.position.endColumn - a.position.startColumn - (b.position.endColumn - b.position.startColumn))[0],
    getMappingStats: () => { const all = mappings(), count = type => all.filter(m => m.type === type).length; return { vertices: count('vertex'), edges: count('edge'), subgraphs: count('subgraph'), connectors: count('connector'), attachments: count('attachment'), totalElements: all.length } },
    isToolDefinition: item => raw.roles.get(item?.id) === 'tool', getTools: () => [...vertices().values()].filter(v => raw.roles.get(v.id) === 'tool'),
    getClasses: () => new Map([...graph.classDefs].map(([id, styles]) => [id, { id, styles: styleStrings(styles) }])),
  }
}

export default {
  schema: { railroad: { [PROJECT]: railroad }, treeview: { [PROJECT]: treeview }, usecase: { [PROJECT]: usecase }, agentflow: { [PROJECT]: agentflow },
    wardley: { [PROJECT]: wardley }, cynefin: { [PROJECT]: cynefin }, venn: { [PROJECT]: venn }, block: { [PROJECT]: block }, timeline: { [PROJECT]: timeline }, eventmodeling: { [PROJECT]: eventmodeling } },
  ast: { Railroad: { [PROJECT]: railroadAst }, TreeView: { [PROJECT]: treeviewAst } },
}
