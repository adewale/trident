// Public dispatch over pure base mappings and reviewed extension views.
import { reviewedSchemaView, reviewedAstView, unavailableAstView } from './view-core.mjs'
import { extraSchemaView, extraAstView } from './views/index.mjs'
export * from './view-core.mjs'

// Siren generates its JS model classes from the pinned Pele grammar. Share
// the field readers only. Artifact selection, execution, version review and
// scores stay keyed by the actual candidate, including the archive digest.
export function modelSchema(project) {
  return project === 'adewale/siren' ? 'obsidianmd/pele' : project
}

// mermaid_core 0.5's public LabelText.text is the semantic text, already parsed by
// the candidate. Only the bridge's explicit native class tag admits this unwrap;
// a note or other ordinary {text: ...} record must retain its own structure.
function dartLabels(project, raw, hooks) {
  if (!['orestesgaolin/mermaid', 'pub:mermaid_flutter'].includes(project)) return raw
  const visit = value => {
    if (value == null || typeof value !== 'object' || value instanceof Date) return value
    if (value.$class === 'LabelText') return typeof value.text === 'string' ? value.text : hooks.unavailable('Unmapped mermaid_core LabelText.text')
    if (value instanceof Map) return new Map([...value].map(([key, item]) => [key, visit(item)]))
    if (value instanceof Set) return new Set([...value].map(visit))
    if (Array.isArray(value)) return value.map(visit)
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, visit(item)]))
  }
  return visit(raw)
}

export function nativeSchemaView(project, family, raw, hooks) {
  project = modelSchema(project)
  raw = dartLabels(project, raw, hooks)
  // Frankenmermaid's IR names its own diagram type; this file's ER, class and flowchart
  // views read only the IR of that same type (views/frankenmermaid.mjs checks its own).
  const franken = project === 'Dicklesworthstone/frankenmermaid' && raw && typeof raw === 'object'
  const base = franken && String(raw.diagram_type).toLowerCase() !== family ? undefined : reviewedSchemaView(project, family, raw, hooks)
  if (base?.whole || raw == null || typeof raw !== 'object') return base
  const more = extraSchemaView(project, family, raw, { ...hooks, schemaView: nativeSchemaView })
  return more ? { ...(base ?? {}), ...more } : base
}
export function nativeAstView(project, family, raw, hooks) {
  project = modelSchema(project)
  raw = dartLabels(project, raw, hooks)
  return reviewedAstView(project, family, raw, hooks) ?? (raw && typeof raw === 'object' ? extraAstView(project, family, raw, hooks) : undefined) ?? unavailableAstView(project, family, hooks)
}
