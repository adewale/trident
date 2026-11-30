// The package root's public observer reports the candidate parser's own
// consumption and writes. It is never a lexer for the authored input.
export function observeAgenticParse(api, family, operation, source, observationApi) {
  if (typeof observationApi?.withParserObservation !== 'function' || typeof observationApi[operation] !== 'function') return { value: api[operation](source) }
  const events = []
  const value = observationApi.withParserObservation(family, event => events.push(event), () => observationApi[operation](source))
  // A refusal never publishes a partial observation as successful native data.
  return { value, observation: { protocol: 'agentic-parser-observation-v1', family, operation, events } }
}

// Only these editing-model views consume a root parser trace. Keep other
// families on their original public entry: layoutMermaid is exported by
// agent/core, and its GraphCustody belongs to that same bundle's parse.
export function observeAgenticRegisteredParse(api, family, source, observationApi) {
  const observed = ['treeview', 'railroad', 'radar', 'treemap'].includes(family) ? observationApi : undefined
  return observeAgenticParse(api, family, 'parseRegisteredMermaid', source, observed)
}

// Successful strict parsing distinguishes native-skipped statements from the
// same unrecognized event emitted just before a syntax error. A recognized
// directive (including autonumber off) is never an ignored statement.
export function agenticIgnoredStatements(observation) {
  if (observation?.protocol !== 'agentic-parser-observation-v1' || observation.family !== 'sequence' || observation.operation !== 'parseSequenceDiagram' || !Array.isArray(observation.events)) return []
  const ignored = []
  let pending
  for (const event of observation.events) {
    if (event?.family !== 'sequence' || !['statement', 'mutation', 'token'].includes(event.unit)) return []
    if (event.unit === 'statement') {
      if (pending) ignored.push(pending)
      pending = event.kind === 'unrecognized' && typeof event.text === 'string' && event.text.trim() && event.value === undefined && event.source?.unit === 'normalized' && Number.isSafeInteger(event.source.line) && event.source.line > 0 && Number.isSafeInteger(event.source.column) && event.source.column > 0 ? event.text : undefined
    } else if (event.unit === 'mutation') pending = undefined
  }
  if (pending) ignored.push(pending)
  return ignored
}
