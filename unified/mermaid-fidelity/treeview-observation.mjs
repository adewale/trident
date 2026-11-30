// The public root SDK's observation stream is emitted after its own box-prefix
// preprocessing. A node statement's text is exactly the normalized `raw` value
// whose leading-width scalar the native parser consumes next. Decode that
// format only; never inspect authored source, recognize box grammar, or infer
// indentation from parent/depth. Mutation snapshots associate native identities.
export function observedTreeviewIndentation(raw, hooks) {
  const observation = raw.nativeTreeviewObservation
  if (observation === undefined) return undefined
  const refuse = () => hooks.unavailable('Agentic Treeview normalized observations do not uniquely cover the returned native nodes')
  if (raw.kind !== 'treeview' || observation?.protocol !== 'agentic-treeview-observation-v1' || !Array.isArray(observation.events) || !Array.isArray(raw.nodes)) return refuse()
  const byId = new Map(raw.nodes.map(node => [node.id, node]))
  if (byId.size !== raw.nodes.length || raw.nodes.some(node => typeof node.id !== 'string')) return refuse()
  const widths = new Map()
  let pending
  for (const event of observation.events) {
    if (event?.family !== 'treeview' || event.source?.unit !== 'normalized' || !Number.isSafeInteger(event.source.line) || event.source.line < 1) return refuse()
    if (event.unit === 'statement' && event.kind === 'node') {
      if (pending || typeof event.text !== 'string' || !event.text.trimStart() || /[\r\n]/.test(event.text)) return refuse()
      pending = event
    } else if (event.unit === 'mutation' && event.kind === 'add-node') {
      if (!pending || event.source.line !== pending.source.line || !event.value || typeof event.value !== 'object' || Array.isArray(event.value)) return refuse()
      const node = byId.get(event.value.id), expected = raw.nodes[widths.size]
      if (!node || node !== expected || widths.has(node.id)) return refuse()
      const keys = Object.keys(node).filter(key => node[key] !== undefined)
      if (Object.keys(event.value).length !== keys.length || keys.some(key => typeof node[key] !== 'string' || event.value[key] !== node[key])) return refuse()
      // This is the native parser's scalar encoding, not a second preprocessor.
      widths.set(node.id, pending.text.length - pending.text.trimStart().length)
      pending = undefined
    } else return refuse()
  }
  if (pending || widths.size !== raw.nodes.length) return refuse()
  return widths
}
