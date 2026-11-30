// Native class observation snapshots expose declaration/assignment/definition order.
// Never parse statement.text: cssClass's native fast path emits no mutation, so its
// final membership is usable only when native statement kinds prove it precedes all defs.
import { styleStrings } from '../view-core.mjs'

const ownRecord = value => value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Map)
const copy = value => JSON.parse(JSON.stringify(value))
const canonical = value => JSON.stringify(value, (_key, item) => ownRecord(item) ? Object.fromEntries(Object.keys(item).sort().filter(key => item[key] !== undefined).map(key => [key, item[key]])) : item)
const members = node => (node.className ?? '').split(/\s+/).filter(Boolean)
const mergeProps = (before, after) => {
  const pairs = new Map(Object.entries(before ?? {}))
  for (const [key, value] of Object.entries(after)) { pairs.delete(key); pairs.set(key, value) }
  return Object.fromEntries(pairs)
}
const statementKinds = new Set(['header', 'trivia', 'close', 'source-only', 'namespace', 'class', 'member', 'body-annotation', 'annotation', 'interaction', 'note', 'title', 'direction', 'relationship', 'classDef', 'assignment', 'style'])
const unrelatedMutations = new Set(['claim-member', 'add-namespace', 'set-namespace-label', 'add-note', 'set-title', 'set-direction', 'add-relationship'])

function classOrderStyles(raw, carrier, operation, hooks, editing = false) {
  const gap = reason => hooks.unavailable('Agentic native class observation: ' + reason)
  if (carrier?.protocol !== 'agentic-parser-observation-v1' || carrier.family !== 'class' || carrier.operation !== operation || !Array.isArray(carrier.events)) return gap('public parser trace is unavailable or invalid')
  if (!Array.isArray(raw.classes) || !(raw.classDefs instanceof Map)) return gap('class model shape is invalid')
  const events = carrier.events
  if (!events.length || events.some(event => event.family !== 'class' || !['statement', 'mutation'].includes(event.unit))) return gap('trace family or event unit is invalid')
  const firstMutation = events.findIndex(event => event.unit === 'mutation')
  if (firstMutation < 0 || events.slice(firstMutation).some(event => event.unit !== 'mutation')) return gap('trace does not retain a complete native grammar phase followed by mutations')
  const header = events.slice(0, firstMutation).findLastIndex(event => event.kind === 'header')
  if (header < 0) return gap('native header classification is missing')
  const statements = events.slice(header, firstMutation)
  if (statements.some(event => !statementKinds.has(event.kind))) return gap('unknown native statement classification')
  const mutations = events.slice(firstMutation)
  // A statement may define several names, but these events lack per-statement
  // grouping. Do not guess that association or accept a truncated/repeated trace.
  if (mutations.filter(event => event.kind === 'define-class').length !== statements.filter(event => event.kind === 'classDef').length) return gap('definition mutations do not correspond one-for-one to native definition statements')
  if (mutations.filter(event => event.kind === 'declare-class').length !== statements.filter(event => event.kind === 'class').length) return gap('declaration mutations do not correspond to native declarations')
  if (mutations.filter(event => event.kind === 'set-style').length !== statements.filter(event => event.kind === 'style').length) return gap('style mutations do not correspond one-for-one to native style statements')
  const firstDefinition = statements.findIndex(event => event.kind === 'classDef')
  const finalMembership = statements.some(event => ['assignment', 'annotation'].includes(event.kind))
  if (finalMembership && statements.some((event, index) => index > firstDefinition && ['class', 'assignment', 'annotation', 'relationship'].includes(event.kind))) return gap('assignment membership is not fully observed between definitions')
  const finalNodes = new Map(raw.classes.map(node => [node.id, node]))
  if (finalNodes.size !== raw.classes.length || raw.classes.some(node => typeof node.id !== 'string')) return gap('duplicate or invalid native class identity')
  const nodes = new Map(), lists = new Map(), definitions = new Map(), styled = new Set()
  const nodeFor = id => nodes.get(id) ?? gap('mutation names an unobserved class')
  const fullNode = (value, fresh = false) => {
    if (!ownRecord(value) || typeof value.id !== 'string' || !Array.isArray(value.attributes) || !Array.isArray(value.methods)) return gap('invalid native class snapshot')
    if (fresh ? nodes.has(value.id) : !nodes.has(value.id)) return gap('class snapshot ownership differs from native creation')
    nodes.set(value.id, copy(value))
    if (fresh) lists.set(value.id, [])
  }
  for (const event of mutations) {
    const value = event.value
    if (event.kind === 'add-class') fullNode(value, true)
    else if (['declare-class', 'assign-class', 'set-generic'].includes(event.kind)) fullNode(value)
    else if (event.kind === 'set-style') {
      const previous = nodeFor(value?.id)
      // A merged style snapshot cannot distinguish repeated declarations from
      // an unchanged property carried over from a prior style statement.
      if (styled.has(value.id) || Object.keys(previous.inlineStyle ?? {}).length) return gap('repeated inline styles lose their per-statement declarations')
      fullNode(value)
      styled.add(value.id)
      lists.get(value.id).push(...styleStrings(value.inlineStyle))
    } else if (event.kind === 'add-member') {
      if (!ownRecord(value) || typeof value.method !== 'boolean' || !ownRecord(value.member)) return gap('invalid native member snapshot')
      nodeFor(value.id)[value.method ? 'methods' : 'attributes'].push(copy(value.member))
    } else if (event.kind === 'set-annotation') {
      const node = nodeFor(value?.id)
      for (const key of ['annotation', 'label']) if (Object.hasOwn(value, key)) node[key] = copy(value[key])
    } else if (event.kind === 'set-interaction') {
      const node = nodeFor(value?.id)
      delete node.href
      for (const key of ['href', 'tooltip']) if (Object.hasOwn(value, key)) node[key] = value[key]
    } else if (event.kind === 'define-class') {
      if (!ownRecord(value) || typeof value.name !== 'string' || !ownRecord(value.props) || Object.values(value.props).some(item => typeof item !== 'string')) return gap('invalid native style definition')
      definitions.set(value.name, mergeProps(definitions.get(value.name), value.props))
      for (const [id, node] of nodes) {
        const membership = finalMembership ? finalNodes.get(id) : node
        if (!membership) return gap('definition targets a class absent from the final model')
        if (members(membership).includes(value.name)) lists.get(id).push(...styleStrings(value.props))
      }
    } else if (!unrelatedMutations.has(event.kind)) return gap('unknown native mutation ' + event.kind)
  }
  if (nodes.size !== finalNodes.size || definitions.size !== raw.classDefs.size) return gap('trace and final class/definition populations differ')
  for (const [name, props] of raw.classDefs) if (JSON.stringify(definitions.get(name)) !== JSON.stringify(props)) return gap('definition snapshots disagree with the returned model')
  for (const [id, finalNode] of finalNodes) {
    const projected = nodes.get(id)
    if (!projected) return gap('returned class has no native creation')
    if (finalMembership) {
      // Only className is omitted by cssClass/annotation's native fast paths.
      // Its final value is valid at every definition only under the phase guard.
      if (finalNode.className === undefined) delete projected.className
      else projected.className = finalNode.className
    }
    if (editing) {
      // The editing API does not expose renderer member records. Compare only
      // the native fields this style getter consumes, never parse member rows
      // or invent a strict renderer model from the observation stream.
      if (canonical({ generic: projected.generic, className: projected.className, style: projected.inlineStyle }) !== canonical({ generic: finalNode.generic, className: finalNode.className, style: finalNode.style })) return gap('class style ownership disagrees with the editing model')
    } else if (canonical(projected) !== canonical(finalNode)) return gap('class mutation snapshots disagree with the returned model')
  }
  return lists
}


export function agenticClassOrderStyles(raw, hooks) {
  return classOrderStyles(raw, raw.nativeParserObservation, 'parseClassDiagram', hooks)
}

// Older releases expose renderer parser observations rather than a public
// strict class model. Runtime owns successful lazy rendering and its faults;
// output text/geometry never supplies a field. IDs, final native membership,
// inline styles and definitions are paired with the original editing body.
export function agenticEditingClassOrderStyles(raw, hooks) {
  const gap = reason => hooks.unavailable('Agentic native class observation: ' + reason)
  if (raw.kind !== 'class' || !Array.isArray(raw.classes) || (raw.classDefs !== undefined && !ownRecord(raw.classDefs))) return gap('editing class model shape is invalid')
  if (typeof raw.readNativeParserObservation !== 'function') return gap('released class renderer observation reader is unavailable')
  const observation = raw.readNativeParserObservation()
  return classOrderStyles({ ...raw, classDefs: new Map(Object.entries(raw.classDefs ?? {})) }, observation, 'renderMermaidASCII', hooks, true)
}
