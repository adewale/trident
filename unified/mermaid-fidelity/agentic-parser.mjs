// These public APIs parse the source model consumed by Agentic's renderers.
// Older packages expose only the source-preserving editing API; keep that
// binding when the reviewed source parser is absent, never after it rejects.
import { observeAgenticParse, agenticIgnoredStatements } from './agentic-observation.mjs'
const SOURCE_PARSERS = { class: 'parseClassDiagram', sequence: 'parseSequenceDiagram', er: 'parseErDiagram', usecase: 'parseUsecaseModel', agentflow: 'parseAgentflowModel', railroad: 'parseRailroad' }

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

function ignoredOpaqueLines(body, ignored) {
  if (!Array.isArray(body?.statements)) return []
  const opaque = new Map(), observed = new Map()
  const visit = statements => {
    for (const statement of statements) {
      if (statement.kind === 'opaque-block') {
        if (!Array.isArray(statement.lines) || statement.lines.some(line => typeof line !== 'string')) return false
        for (const line of statement.lines) opaque.set(line, (opaque.get(line) ?? 0) + 1)
      } else if (statement.kind === 'fragment') {
        for (const branch of statement.fragment.branches) if (!visit((branch.statements ?? []).map(entry => entry.statement))) return false
      }
    }
    return true
  }
  if (!visit(body.statements)) return []
  for (const line of ignored) observed.set(line, (observed.get(line) ?? 0) + 1)
  return [...opaque.keys()].filter(line => observed.get(line) === opaque.get(line))
}

export function parseAgenticSource(api, family, source, observationApi) {
  const operation = SOURCE_PARSERS[family]
  if (!operation || typeof api[operation] !== 'function') return undefined
  const observed = observeAgenticParse(api, family, operation, source, observationApi)
  const model = observed.value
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
  const editingModel = editable?.ok && editable.value.body.kind === family ? editable.value.body : undefined
  let classActions
  const readNativeClassActions = family === 'class' && editingModel && typeof api.collectActionRecords === 'function' ? () => {
    if (classActions === undefined) classActions = api.collectActionRecords(editable.value)
    return classActions
  } : undefined
  return { operation, model, editingComments, editingIgnoredStatements: ignoredOpaqueLines(editingModel, agenticIgnoredStatements(observed.observation)), observation: observed.observation, editingModel, nativeLayout, readNativeClassActions }
}
