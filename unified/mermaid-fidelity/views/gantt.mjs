import { observedGanttCalendar } from '../gantt-observation.mjs'

export default {
  schema: { gantt: { 'adewale/agentic-mermaid': (raw, hooks) => {
    if (raw.readNativeParserObservation === undefined) return undefined
    const read = () => {
      if (typeof raw.readNativeParserObservation !== 'function') return hooks.unavailable('Agentic Gantt native parser observation reader is not callable')
      return calendar ??= observedGanttCalendar(raw, hooks)
    }
    let calendar
    return { getWeekday: () => read().weekday, getExcludes: () => [...read().excludes] }
  } } },
}
