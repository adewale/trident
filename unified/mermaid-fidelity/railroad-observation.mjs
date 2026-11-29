// Public registered parsing emits the grammar AST before its own toRules fold
// collapses singleton expressions. Associate those native values with the
// returned rule records; never rebuild grammar nodes from normalized output.
const sameNativeJson = (left, right) => {
  const pending = [[left, right]]
  while (pending.length) {
    const [a, b] = pending.pop()
    if (a === b) continue
    if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false
    const keys = Object.keys(a).filter(key => a[key] !== undefined), other = Object.keys(b).filter(key => b[key] !== undefined)
    if (keys.length !== other.length || Array.isArray(a) && a.length !== b.length) return false
    for (const key of keys) {
      if (!Object.hasOwn(b, key)) return false
      pending.push([a[key], b[key]])
    }
  }
  return true
}
export function observedRailroadRules(raw, hooks) {
  const observation = raw.nativeParserObservation
  if (observation === undefined) return undefined
  const refuse = () => hooks.unavailable('Agentic Railroad observations do not uniquely associate native grammar rules with the returned model')
  if (raw.kind !== 'railroad' || raw.notation !== 'railroad' || observation?.protocol !== 'agentic-parser-observation-v1' || observation.family !== 'railroad' || !['parseRegisteredMermaid', 'parseRailroad'].includes(observation.operation) || !Array.isArray(observation.events) || !Array.isArray(raw.rules)) return refuse()
  const grammar = [], sources = []
  let pending, consumed = 0, building = false
  for (const event of observation.events) {
    const source = event?.source
    if (event?.family !== 'railroad' || source?.unit !== 'physical' || !Number.isSafeInteger(source.offset) || !Number.isSafeInteger(source.endOffset) || source.offset < 0 || source.endOffset <= source.offset) return refuse()
    if (event.unit === 'statement' && event.kind === 'rule') {
      if (building || pending || typeof event.text !== 'string') return refuse()
      pending = event
    } else if (event.unit === 'mutation' && event.kind === 'append-rule') {
      if (building || !pending || pending.source.offset !== source.offset || pending.source.endOffset !== source.endOffset || event.value?.$type !== 'RailroadRule' || typeof event.value.name !== 'string' || typeof event.value.definition?.$type !== 'string') return refuse()
      grammar.push(event.value); sources.push(source); pending = undefined
    } else if (event.unit === 'mutation' && event.kind === 'add-rule') {
      building = true
      if (pending || event.value?.index !== consumed || !grammar[consumed] || grammar[consumed].name !== event.value.rule?.name || sources[consumed].offset !== source.offset || sources[consumed].endOffset !== source.endOffset || !sameNativeJson(event.value.rule, raw.rules[consumed])) return refuse()
      consumed++
    } else return refuse()
  }
  if (pending || consumed !== raw.rules.length || grammar.length !== raw.rules.length) return refuse()
  return grammar
}
