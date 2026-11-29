// These public APIs parse the source model consumed by Agentic's renderers.
// Older packages expose only the source-preserving editing API; keep that
// binding when the reviewed source parser is absent, never after it rejects.
const SOURCE_PARSERS = { class: 'parseClassDiagram', sequence: 'parseSequenceDiagram', er: 'parseErDiagram', usecase: 'parseUsecaseModel', agentflow: 'parseAgentflowModel' }

export function parseAgenticSource(api, family, source) {
  const operation = SOURCE_PARSERS[family]
  if (!operation || typeof api[operation] !== 'function') return undefined
  const model = api[operation](source)
  // Class's render model expands namespaces but does not record which path
  // prefixes were explicitly declared. Its editing model retains that fact.
  const editable = ['class', 'sequence', 'er'].includes(family) && typeof api.parseRegisteredMermaid === 'function' ? api.parseRegisteredMermaid(source) : undefined
  let layout
  const nativeLayout = family === 'agentflow' && typeof api.layoutMermaid === 'function' && typeof api.parseRegisteredMermaid === 'function' ? () => {
    if (layout !== undefined) return layout
    const parsed = api.parseRegisteredMermaid(source)
    if (!parsed.ok) throw Error('Candidate layout parser fault: ' + JSON.stringify(parsed.error))
    try { layout = api.layoutMermaid(parsed.value) } catch (error) { throw Error('Candidate layout fault: ' + String(error?.message ?? error), { cause: error }) }
    return layout
  } : undefined
  return { operation, model, editingModel: editable?.ok && editable.value.body.kind === family ? editable.value.body : undefined, nativeLayout }
}
