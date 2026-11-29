// Structured records emitted by the same public root parse that returned the
// body. Statement text and appendPendingCurve's opaque scalar are never parsed.
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const equal = (left, right) => {
  if (left === right) return true
  if (Array.isArray(left)) return Array.isArray(right) && left.length === right.length && left.every((value, index) => equal(value, right[index]))
  if (!object(left) || !object(right)) return false
  const keys = Object.keys(left).filter(key => left[key] !== undefined), other = Object.keys(right).filter(key => right[key] !== undefined)
  return keys.length === other.length && keys.every(key => Object.hasOwn(right, key) && equal(left[key], right[key]))
}
function eventsFor(raw, family, refuse) {
  const observation = raw.nativeParserObservation
  if (observation === undefined) return undefined
  if (raw.kind !== family || observation?.protocol !== 'agentic-parser-observation-v1' || observation.family !== family || observation.operation !== 'parseRegisteredMermaid' || !Array.isArray(observation.events)) return refuse()
  if (observation.events.some(event => event?.family !== family || !['statement', 'mutation', 'token'].includes(event.unit) || typeof event.kind !== 'string')) return refuse()
  return observation.events.filter(event => event.unit === 'mutation')
}
const OPTION_FIELDS = { setMin: 'min', setMax: 'max', setTicks: 'ticks', setGraticule: 'graticule', setShowLegend: 'showLegend' }
const META_WRITES = new Set(['setTitle', 'setFrontmatterTitle', 'setAccessibilityTitle', 'setAccessibilityDescription'])

export function observedRadar(raw, hooks) {
  const refuse = () => hooks.unavailable('Agentic Radar observations do not cover the returned native axes, curves and options')
  const events = eventsFor(raw, 'radar', refuse)
  if (events === undefined) return undefined
  // The public editing parser also accepts an empty Radar draft. Empty native
  // arrays need zero identity writes; the same complete coverage checks apply.
  if (!Array.isArray(raw.axes) || !Array.isArray(raw.curves)) return refuse()
  if (raw.axes.length === 0 && raw.curves.length !== 0) return refuse()
  const axes = new Map(raw.axes.map(axis => [axis.id, axis])), curves = new Map(raw.curves.map(curve => [curve.id, curve]))
  if (axes.size !== raw.axes.length || curves.size !== raw.curves.length || [...axes.keys(), ...curves.keys()].some(id => typeof id !== 'string')) return refuse()
  const options = [], kinds = new Map(), keyed = new Map(), resolvedAxes = new Map(), entries = new Map()
  const hasEntries = events.some(event => event.kind === 'consumeCurveEntry')
  // Native parseRadarChart starts with these defaults and emits only actual
  // authored option writes. Replaying those scalar writes checks final values.
  const finalOptions = { min: 0, max: undefined, ticks: 5, graticule: 'circle', showLegend: true }
  let axisIndex = 0, curveIndex = 0, pendingCount = 0
  for (const event of events) {
    const { kind, value } = event
    if (META_WRITES.has(kind)) continue
    if (Object.hasOwn(OPTION_FIELDS, kind)) {
      const name = OPTION_FIELDS[kind]
      if (name === 'showLegend' ? typeof value !== 'boolean' : name === 'graticule' ? !['circle', 'polygon'].includes(value) : typeof value !== 'number' || !Number.isFinite(value)) return refuse()
      options.push({ name, value }); finalOptions[name] = value
    } else if (kind === 'appendAxis') {
      if (!equal(value, raw.axes[axisIndex++])) return refuse()
    } else if (kind === 'appendPendingCurve') {
      if (typeof value !== 'string') return refuse()
      pendingCount++ // Count only; never decode the opaque curve expression.
    } else if (kind === 'consumeCurveEntry') {
      if (!object(value) || !curves.has(value.curve) || kinds.has(value.curve) || !['positional', 'keyed'].includes(value.mode) || typeof value.value !== 'number' || !Number.isFinite(value.value)) return refuse()
      const consumed = entries.get(value.curve) ?? []
      if (value.index !== consumed.length || consumed.length && consumed[0].mode !== value.mode || (value.mode === 'keyed' ? typeof value.axis !== 'string' : value.axis !== undefined)) return refuse()
      consumed.push(value); entries.set(value.curve, consumed)
    } else if (kind === 'setCurveAxisValue' || kind === 'resolveCurveAxisValue') {
      if (!object(value) || !curves.has(value.curve) || (!hasEntries && !axes.has(value.axis)) || typeof value.axis !== 'string' || typeof value.value !== 'number' || !Number.isFinite(value.value)) return refuse()
      const curve = curves.get(value.curve), index = raw.axes.findIndex(axis => axis.id === value.axis)
      if (!Array.isArray(curve.values) || index >= 0 && value.value !== curve.values[index] || kinds.has(value.curve)) return refuse()
      if (hasEntries) {
        const first = entries.get(value.curve)?.find(entry => entry.mode === 'keyed' && entry.axis === value.axis)
        if (!first || first.value !== value.value) return refuse()
      }
      const store = kind === 'setCurveAxisValue' ? keyed : resolvedAxes
      const writes = store.get(value.curve) ?? []
      if (writes.some(entry => entry.axis === value.axis)) return refuse()
      if (kind === 'resolveCurveAxisValue' && (!keyed.get(value.curve)?.some(entry => equal(entry, value)) || raw.axes[writes.length]?.id !== value.axis)) return refuse()
      writes.push(value); store.set(value.curve, writes)
    } else if (kind === 'resolveCurve') {
      const curve = raw.curves[curveIndex++]
      if (!equal(value, curve) || !Array.isArray(curve?.values) || curve.values.some(number => typeof number !== 'number' || !Number.isFinite(number)) || curve.values.length !== raw.axes.length || kinds.has(curve.id)) return refuse()
      const isKeyed = keyed.has(curve.id)
      if (isKeyed && ((!hasEntries && keyed.get(curve.id).length !== raw.axes.length) || resolvedAxes.get(curve.id)?.length !== raw.axes.length)) return refuse()
      if (hasEntries) {
        const consumed = entries.get(curve.id)
        if (!consumed?.length || consumed[0].mode !== (isKeyed ? 'keyed' : 'positional')) return refuse()
        if (isKeyed) {
          const first = new Map()
          for (const entry of consumed) if (!first.has(entry.axis)) first.set(entry.axis, entry.value)
          if (first.size !== keyed.get(curve.id).length || [...first].some(([axis, number]) => !keyed.get(curve.id).some(entry => entry.axis === axis && entry.value === number))) return refuse()
        } else if (!equal(consumed.map(entry => entry.value), curve.values)) return refuse()
      }
      kinds.set(curve.id, isKeyed ? 'keyed' : 'positional')
    } else return refuse()
  }
  if (axisIndex !== raw.axes.length || curveIndex !== raw.curves.length || pendingCount !== raw.curves.length || Object.entries(finalOptions).some(([name, value]) => !equal(raw[name], value))) return refuse()
  return { options, kinds, entries }
}

export function observedTreemap(raw, hooks) {
  const refuse = () => hooks.unavailable('Agentic Treemap observations do not cover the returned native nodes and class definitions')
  const events = eventsFor(raw, 'treemap', refuse)
  if (events === undefined) return undefined
  if (!Array.isArray(raw.nodes) || !object(raw.classDefs) || new Set(raw.nodes.map(node => node.id)).size !== raw.nodes.length || raw.nodes.some(node => typeof node.id !== 'string')) return refuse()
  const rows = [], classDefs = Object.create(null)
  let nodeIndex = 0
  for (const { kind, value } of events) {
    if (kind === 'set-title') continue
    if (kind === 'add-node') {
      if (!equal(value, raw.nodes[nodeIndex++])) return refuse()
      rows.push({ kind: 'node', node: value })
    } else if (kind === 'define-class') {
      if (!object(value) || typeof value.name !== 'string' || !object(value.style) || Object.values(value.style).some(item => typeof item !== 'string')) return refuse()
      classDefs[value.name] = { ...(classDefs[value.name] ?? {}), ...value.style }
      rows.push({ kind: 'class', name: value.name })
    } else return refuse()
  }
  if (nodeIndex !== raw.nodes.length || !equal(classDefs, raw.classDefs)) return refuse()
  return rows
}
