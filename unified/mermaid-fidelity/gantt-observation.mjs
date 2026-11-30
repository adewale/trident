// These fields are published parser mutations from the root SDK's public
// renderMermaidASCII operation. The editing parser alone does not publish them.
// Successful completion is owned by the lazy runtime carrier; never reconstruct
// calendar directives from its statement text, terminal output or geometry.
const DAYS = new Set(['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'])
const object = value => value && typeof value === 'object' && !Array.isArray(value)
const sameStrings = (left, right) => Array.isArray(left) && Array.isArray(right) && left.length === right.length && left.every((value, index) => typeof value === 'string' && value === right[index])

export function observedGanttCalendar(raw, hooks) {
  const refuse = () => hooks.unavailable('Agentic Gantt public parser observations do not cover the returned native model and calendar fields')
  // The callback invokes the whole native operation before returning its stream.
  // A thrown native failure must escape, retaining the runtime's fault evidence.
  if (raw.kind !== 'gantt' || !Array.isArray(raw.sections)) return refuse()
  const observation = raw.readNativeParserObservation()
  if (observation?.protocol !== 'agentic-parser-observation-v1' || observation.family !== 'gantt' || observation.operation !== 'renderMermaidASCII' || !Array.isArray(observation.events)) return refuse()
  const tasks = raw.sections.flatMap(section => Array.isArray(section?.tasks) ? section.tasks : [null])
  if (tasks.some(task => !object(task))) return refuse()
  const token = value => {
    if (!object(value)) return refuse()
    if (value.kind === 'weekday' && DAYS.has(value.day) && Object.keys(value).length === 2) return value.day
    if (['weekends', 'weekdays'].includes(value.kind) && Object.keys(value).length === 1) return value.kind
    if (value.kind === 'date' && typeof value.raw === 'string' && value.raw.trim() && !/[\r\n]/.test(value.raw) && Object.keys(value).length === 2) return value.raw
    return refuse()
  }
  // Literal date/duration fields have a direct body witness. The published
  // dependency variants retain typed refs rather than the body's as-written
  // string; do not parse that string merely to strengthen this cross-check.
  const expressionAgrees = (value, body, kinds) => object(value) && (['date', 'duration'].includes(value.kind)
    ? kinds.includes(value.kind) && typeof value.raw === 'string' && value.raw === body
    : kinds.includes(value.kind) && Array.isArray(value.refs) && value.refs.length > 0 && value.refs.every(ref => typeof ref === 'string' && ref.length > 0))
  let initialized = false, weekday, excludes, statement, line = 0, taskCount = 0, attached = 0
  for (const [index, event] of observation.events.entries()) {
    if (!object(event) || event.family !== 'gantt' || !['statement', 'mutation'].includes(event.unit) || typeof event.kind !== 'string') return refuse()
    if (event.unit === 'mutation' && event.kind === 'initialize') {
      const value = event.value
      if (initialized || index !== 1 || statement?.kind !== 'header' || !object(value) || !DAYS.has(value.weekStart) || !Array.isArray(value.excludes) || !Array.isArray(value.tasks) || value.tasks.length !== 0 || !Array.isArray(value.sections) || value.sections.length !== 1 || !sameStrings(value.sections[0]?.taskIndexes, [])) return refuse()
      weekday = value.weekStart
      excludes = value.excludes.map(token)
      initialized = true
      continue
    }
    if (event.source?.unit !== 'normalized' || !Number.isSafeInteger(event.source.line) || event.source.line < 1 || event.source.line < line) return refuse()
    line = event.source.line
    if (event.unit === 'statement') {
      if (typeof event.text !== 'string' || (index === 0 ? event.kind !== 'header' || line !== 1 : !initialized || event.kind === 'header')) return refuse()
      statement = event
      continue
    }
    if (!initialized || !statement || statement.source.line !== line) return refuse()
    const value = event.value
    if (event.kind === 'set:weekStart') {
      if (statement.kind !== 'weekday' || !DAYS.has(value)) return refuse()
      weekday = value
    } else if (event.kind === 'appendExcludes') {
      if (statement.kind !== 'excludes' || !Array.isArray(value)) return refuse()
      excludes.push(...value.map(token))
    } else if (event.kind === 'addTask') {
      const task = tasks[taskCount]
      if (statement.kind !== 'task' || !object(value) || !task || taskCount !== attached || value.index !== taskCount || value.label !== task.label || value.id !== task.taskId || !sameStrings(value.tags, task.tags) || !expressionAgrees(value.start, task.start, ['date', 'after']) || !expressionAgrees(value.end, task.end, ['date', 'duration', 'until'])) return refuse()
      taskCount++
    } else if (event.kind === 'attachTask') {
      if (statement.kind !== 'task' || !object(value) || value.taskIndex !== attached || value.taskIndex !== taskCount - 1 || value.taskId !== tasks[attached]?.taskId) return refuse()
      attached++
    }
  }
  if (!initialized || taskCount !== tasks.length || attached !== taskCount) return refuse()
  return { weekday, excludes }
}
