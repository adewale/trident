// These public APIs parse the source model consumed by Agentic's renderers.
// Older packages expose only the source-preserving editing API; keep that
// binding when the reviewed source parser is absent, never after it rejects.
const SOURCE_PARSERS = { class: 'parseClassDiagram', sequence: 'parseSequenceDiagram', er: 'parseErDiagram', usecase: 'parseUsecaseModel', agentflow: 'parseAgentflowModel' }

// Native metadata uses physical positions in the original input, including
// wrappers. Project only those exact lines; neither classify comment syntax nor
// guess when repeated text or invalid positions make that association ambiguous.
function nativeCommentLines(source, comments) {
  if (typeof source !== 'string' || !Array.isArray(comments)) return []
  const lines = source.split(/\r\n?|\n/), counts = new Map(), classified = new Map(), positions = new Set()
  for (const line of lines) counts.set(line, (counts.get(line) ?? 0) + 1)
  for (const comment of comments) {
    if (!Number.isInteger(comment?.line) || comment.line < 1 || comment.line > lines.length || positions.has(comment.line) || typeof comment.text !== 'string') return []
    positions.add(comment.line)
    const line = lines[comment.line - 1]
    if (!line.trim() || !line.includes(comment.text)) return []
    classified.set(line, (classified.get(line) ?? 0) + 1)
  }
  return [...classified.keys()].filter(line => classified.get(line) === counts.get(line))
}

export function parseAgenticSource(api, family, source) {
  const operation = SOURCE_PARSERS[family]
  if (!operation || typeof api[operation] !== 'function') return undefined
  const model = api[operation](source)
  // Class's render model expands namespaces but does not record which path
  // prefixes were explicitly declared. Its editing model retains that fact.
  const editable = ['class', 'sequence', 'er'].includes(family) && typeof api.parseRegisteredMermaid === 'function' ? api.parseRegisteredMermaid(source) : undefined
  let layout
  const nativeLayout = ['agentflow', 'usecase'].includes(family) && typeof api.layoutMermaid === 'function' && typeof api.parseRegisteredMermaid === 'function' ? () => {
    if (layout !== undefined) return layout
    const parsed = api.parseRegisteredMermaid(source)
    if (!parsed.ok) throw Error('Candidate layout parser fault: ' + JSON.stringify(parsed.error))
    try { layout = api.layoutMermaid(parsed.value) } catch (error) { throw Error('Candidate layout fault: ' + String(error?.message ?? error), { cause: error }) }
    return layout
  } : undefined
  const editingComments = family === 'sequence' && editable?.ok && editable.value.body.kind === family ? nativeCommentLines(source, editable.value.meta?.comments) : undefined
  return { operation, model, editingComments, editingModel: editable?.ok && editable.value.body.kind === family ? editable.value.body : undefined, nativeLayout }
}
