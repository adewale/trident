// State's public editing parser coalesces declarations. The root SDK's
// successful renderMermaidASCII operation also publishes its native parser
// writes. Read their boundaries/values only; never parse statement.text or
// recover a lost occurrence from the final body, member list or drawing.
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const strings = value => Array.isArray(value) && value.every(item => typeof item === 'string')
const same = (left, right) => left.length === right.length && left.every((value, index) => value === right[index])
const keys = (value, allowed) => object(value) && Object.keys(value).every(key => allowed.includes(key))
const BOOKKEEPING = new Set(['reset-scope-membership', 'resolve-group-owner', 'resolve-member-owner'])

export function observedStateDocuments(raw, hooks) {
  const refuse = detail => hooks.unavailable('Agentic StateDoc public native observations cannot establish this document: ' + detail)
  if (raw.kind !== 'state' || !Array.isArray(raw.states) || !Array.isArray(raw.transitions)) return refuse('invalid body')
  // This lazy carrier returns only after the whole public operation succeeds.
  // Let a native fault escape; a failed render is not an empty parser document.
  const observation = raw.readNativeParserObservation()
  if (observation?.protocol !== 'agentic-parser-observation-v1' || observation.family !== 'state' || observation.operation !== 'renderMermaidASCII' || !Array.isArray(observation.events)) return refuse('unreviewed carrier')
  const bodies = new Map(), scopes = new Map()
  const index = (body, id) => {
    if (!Array.isArray(body.states) || !Array.isArray(body.transitions) || body.regions !== undefined || scopes.has(id)) return refuse('unreviewed or duplicate scope')
    scopes.set(id, { ...body, id })
    for (const state of body.states) {
      if (!object(state) || typeof state.id !== 'string' || !state.id || bodies.has(state.id) || state.regions !== undefined || state.label !== undefined && typeof state.label !== 'string') return refuse('unreviewed state identity')
      bodies.set(state.id, { state, parent: id })
      if (state.states !== undefined || state.transitions !== undefined) index(state, state.id)
    }
    for (const edge of body.transitions) if (!object(edge) || typeof edge.from !== 'string' || typeof edge.to !== 'string' || edge.label !== undefined && typeof edge.label !== 'string') return refuse('unreviewed transition')
  }
  index(raw, null)
  const frameFor = id => ({ id, body: scopes.get(id), entries: [], members: [], children: [], moves: 0 })
  const stack = [frameFor(null)], frames = new Map(), nodes = new Map(), docs = new Map(), resets = new Set(), owners = new Set(), memberOwners = new Set()
  let pending, line = 0, header = false, finishing = false
  const uncertain = (record, key, reason) => Object.defineProperty(record, key, { get: () => refuse(reason), enumerable: true })
  const declaration = (id, label) => {
    const record = { stmt: 'state', id, type: 'default' }
    // A and state "A" as A publish the same native display node. Its id and
    // position are known; the absent-vs-equal description is not invented.
    return label === id ? uncertain(record, 'description', 'equal-id display label does not identify the authored description') : { ...record, description: label }
  }
  const checkBoundary = (state, frame) => {
    if (!Number.isSafeInteger(state.declarationBeforeTransition) || state.declarationBeforeTransition !== frame.moves) return refuse('declaration order disagrees with the body witness')
  }
  const flush = () => {
    if (!pending) return
    const events = pending; pending = undefined
    const frame = stack.at(-1)
    if (!events.length) return refuse('consumed statement has no structured declaration value (including duplicate declarations)')
    const count = kind => events.filter(event => event.kind === kind)
    const opens = count('open-group'), closes = count('close-group'), edges = count('add-edge')
    const allowed = kinds => events.every(event => kinds.includes(event.kind))
    if (opens.length === 1 && allowed(['open-group'])) {
      const value = opens[0].value, body = bodies.get(value?.id)
      if (!keys(value, ['id', 'label', 'parent']) || !body || !scopes.has(value.id) || frames.has(value.id) || (value.parent ?? null) !== frame.id || body.parent !== frame.id || value.label !== (body.state.label ?? value.id)) return refuse('unmatched, reopened or ambiguous group')
      checkBoundary(body.state, frame)
      const next = frameFor(value.id); next.label = value.label
      frames.set(value.id, next); frame.children.push(value.id); stack.push(next)
      return
    }
    if (closes.length === 1 && allowed(['close-group'])) {
      const value = closes[0].value
      if (stack.length < 2 || !keys(value, ['id', 'label', 'members', 'children', 'parent']) || value.id !== frame.id || value.label !== frame.label || (value.parent ?? null) !== stack.at(-2).id || !strings(value.members) || !same(value.members, frame.members) || !strings(value.children) || !same(value.children, frame.children) || frame.moves !== frame.body.transitions.length) return refuse('incomplete group or transition coverage')
      docs.set(frame.id, frame.entries); stack.pop()
      const entry = declaration(frame.id, frame.label); entry.doc = frame.entries
      stack.at(-1).entries.push(entry)
      return
    }
    for (const event of events) {
      const value = event.value
      if (event.kind === 'add-node') {
        if (!keys(value, ['id', 'label', 'shape']) || typeof value.id !== 'string' || typeof value.label !== 'string' || !['rounded', 'state-start', 'state-end'].includes(value.shape) || nodes.has(value.id)) return refuse('unreviewed or duplicate node write')
        const body = bodies.get(value.id)
        if (value.shape === 'rounded' && (!body || scopes.has(value.id) || value.label !== (body.state.label ?? value.id) || body.state.stereotype !== undefined)) return refuse('node does not match the returned body')
        nodes.set(value.id, { ...value, parent: null })
      } else if (event.kind === 'add-member') {
        if (!keys(value, ['parent', 'id']) || value.parent !== frame.id || frame.id === null || !nodes.has(value.id) || frame.members.includes(value.id)) return refuse('unmatched member write')
        const body = bodies.get(value.id)
        if (body && body.parent !== frame.id) return refuse('member disagrees with body ownership')
        frame.members.push(value.id); nodes.get(value.id).parent = frame.id
      }
    }
    if (edges.length === 1 && allowed(['add-node', 'add-member', 'assign-class', 'add-edge'])) {
      const value = edges[0].value, expected = frame.body.transitions[frame.moves]
      if (!keys(value, ['source', 'target', 'label', 'style', 'hasArrowStart', 'hasArrowEnd']) || !expected || value.style !== 'solid' || value.hasArrowStart !== false || value.hasArrowEnd !== true || value.label !== expected.label) return refuse('transition does not match the returned body')
      const endpoint = (id, expectedId, side) => {
        const node = nodes.get(id), record = { stmt: 'state', id, type: 'default', description: '' }
        if (expectedId === '[*]') {
          const shape = side === 'from' ? 'state-start' : 'state-end', suffix = side === 'from' ? 'start' : 'end'
          if (node?.shape !== shape || node.parent !== frame.id || id !== `${frame.id ?? ''}_${suffix}`) return refuse('unmatched pseudostate endpoint')
          record.start = side === 'from'
        } else if (id !== expectedId || !bodies.has(id)) return refuse('unmatched transition endpoint')
        return record
      }
      const from = endpoint(value.source, expected.from, 'from'), to = endpoint(value.target, expected.to, 'to'), assignments = count('assign-class')
      if (value.source === value.target && assignments.length) return refuse('same-id endpoints cannot attribute inline classes to a side')
      for (const event of assignments) {
        const assigned = event.value, target = assigned?.id === value.source ? from : assigned?.id === value.target ? to : undefined
        const body = bodies.get(assigned?.id)?.state
        if (!keys(assigned, ['id', 'name']) || !target || typeof assigned.name !== 'string' || !assigned.name || !(body?.className?.split(' ').includes(assigned.name) || assigned.id === value.source && expected.fromClass === assigned.name || assigned.id === value.target && expected.toClass === assigned.name)) return refuse('unmatched inline class value')
        target.classes ??= []; target.classes.push(assigned.name)
      }
      if (expected.fromClass !== undefined && !from.classes?.includes(expected.fromClass) || expected.toClass !== undefined && !to.classes?.includes(expected.toClass)) return refuse('incomplete endpoint class writes')
      const relation = { stmt: 'relation', state1: from, state2: to }
      if (value.label !== undefined) relation.description = value.label
      else uncertain(relation, 'description', 'native transition carries no authored description presence')
      frame.entries.push(relation); frame.moves++
      return
    }
    const additions = count('add-node')
    if (additions.length === 1 && allowed(['add-node', 'add-member'])) {
      const value = additions[0].value, body = bodies.get(value.id)
      if (value.shape !== 'rounded' || !body || body.parent !== frame.id || !(body.state.declaredBare || body.state.label !== undefined)) return refuse('unattributable state declaration')
      checkBoundary(body.state, frame)
      frame.entries.push(declaration(value.id, value.label))
      return
    }
    // classDefs outside a composite do not add entries to its document. The
    // final body is only a value witness, never an ordering reconstruction.
    if (frame.id === null && events.length === 1 && events[0].kind === 'define-class') {
      const value = events[0].value, actual = raw.classDefs?.[value?.name]
      if (!keys(value, ['name', 'props']) || !object(value.props) || !object(actual) || !same(Object.keys(value.props), Object.keys(actual)) || Object.keys(actual).some(key => actual[key] !== value.props[key])) return refuse('unmatched class definition')
      return
    }
    return refuse('unreviewed or unattributable statement mutation')
  }
  for (const [position, event] of observation.events.entries()) {
    if (!object(event) || event.family !== 'state' || !['statement', 'mutation'].includes(event.unit) || typeof event.kind !== 'string') return refuse('unreviewed event')
    if (event.unit === 'statement') {
      if (finishing || event.source?.unit !== 'normalized' || !Number.isSafeInteger(event.source.line) || event.source.line < 1 || event.source.line < line) return refuse('unmatched statement boundary')
      flush(); line = event.source.line
      if (!header) {
        if (position !== 0 || event.kind !== 'header' || line !== 1) return refuse('missing native header')
        header = true
      } else {
        if (event.kind !== 'statement') return refuse('unreviewed statement tag')
        pending = []
      }
      continue
    }
    if (!header || !object(event.value)) return refuse('mutation outside native consumption')
    if (BOOKKEEPING.has(event.kind)) {
      if (!finishing) { flush(); finishing = true }
      const value = event.value
      if (stack.length !== 1) return refuse('ownership resolution before scope completion')
      if (event.kind === 'reset-scope-membership') {
        if (!keys(value, ['id', 'members', 'children']) || !frames.has(value.id) || resets.has(value.id) || !strings(value.members) || !strings(value.children)) return refuse('unmatched scope reset')
        resets.add(value.id)
      } else if (event.kind === 'resolve-group-owner') {
        if (!keys(value, ['id', 'parent']) || !frames.has(value.id) || owners.has(value.id) || (value.parent ?? null) !== bodies.get(value.id)?.parent) return refuse('unmatched final group owner')
        owners.add(value.id)
      } else {
        const body = bodies.get(value.id)
        if (!keys(value, ['id', 'parent']) || !nodes.has(value.id) || memberOwners.has(value.id) || body && body.parent !== value.parent || !body && nodes.get(value.id).parent !== value.parent) return refuse('unmatched final member owner')
        memberOwners.add(value.id)
      }
    } else {
      if (finishing || !pending || event.source !== undefined && (event.source.unit !== 'normalized' || event.source.line !== line)) return refuse('mutation outside its statement')
      pending.push(event)
    }
  }
  flush()
  if (!header || stack.length !== 1 || stack[0].moves !== raw.transitions.length || docs.size !== scopes.size - 1 || owners.size !== docs.size || resets.size !== docs.size) return refuse('incomplete native scope coverage')
  for (const [id, body] of bodies) if (body.parent !== null && !scopes.has(id) && !memberOwners.has(id)) return refuse('missing final body member witness')
  return docs
}
