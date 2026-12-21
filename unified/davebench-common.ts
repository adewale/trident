import { davebenchFailedInputs, type DavebenchRun } from './davebench-model.ts'

const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b), middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2
}

/** Equal work only: an input must succeed in all three runs of every selected
 * project. Each cell is the median of its per-input three-run medians. Browser,
 * Node and CLI clocks stay in separate tables; corpus rankings are unchanged. */
export function davebenchCommonSuccess(runs: readonly DavebenchRun[], cases: readonly string[], families: readonly string[], planned?: readonly { project: string; format: string }[]) {
  if (cases.length !== families.length) throw Error('DaveBench families must align with plan.cases')
  const groups = [...new Set(runs.map(run => JSON.stringify([run.format, run.boundary])))]
  return groups.map(key => {
    const [format, boundary] = JSON.parse(key) as [string, string]
    const own = runs.filter(run => run.format === format && run.boundary === boundary)
    const projects = [...new Set(own.map(run => run.project))]
    const unavailable: { project: string; reason: string }[] = []
    // An expected but entirely absent project cannot silently make the common set larger.
    for (const lane of planned ?? []) if (lane.format === format && !runs.some(run => run.project === lane.project && run.format === format)) unavailable.push({ project: lane.project, reason: 'No completed collection for selected project' })
    for (const project of projects) {
      const rows = own.filter(run => run.project === project)
      if (rows.length !== 3 || JSON.stringify(rows.map(row => row.run).sort()) !== '[1,2,3]' || rows.some(row => row.attempted !== cases.length || row.completed + row.failed !== cases.length || row.version !== rows[0]!.version || !row.inputMs || row.inputMs.length !== cases.length || !row.failures && row.failed > 0)) unavailable.push({ project, reason: 'Three full runs with one version, per-input durations and failure identities are required' })
      else for (const row of rows) if (row.inputMs!.some(ms => ms !== null && (!Number.isFinite(ms) || ms < 0))) throw Error('Invalid DaveBench per-input duration')
    }
    const failures = unavailable.length ? [] : own.map(run => davebenchFailedInputs(run, cases))
    const positions = unavailable.length ? [] : cases.flatMap((id, index) => own.every((run, r) => failures[r]![id] === undefined && run.inputMs![index] !== null) ? [index] : [])
    const rows = [...new Set(families)].sort().flatMap(family => {
      const subset = positions.filter(position => families[position] === family)
      return projects.map(project => {
        const repeats = own.filter(run => run.project === project)
        const perInput = subset.map(position => median(repeats.map(run => run.inputMs![position]!)))
        return { project, version: repeats[0]!.version, family, inputs: subset.length, medianMs: subset.length ? median(perInput) : null }
      })
    })
    return { format, boundary, projects, commonInputs: positions.length, cases: positions.map(position => cases[position]!), rows, unavailable }
  })
}

export function renderDavebenchCommon(tables: ReturnType<typeof davebenchCommonSuccess>) {
  const lines = ['## Equal-work family times', '', 'Only inputs completed in every run of every compared project in this boundary contribute. Cells show the median of per-input three-run medians in milliseconds and the common input count. These tables do not change corpus rankings.', '']
  for (const table of tables) {
    lines.push(`### ${table.format.toUpperCase()} — ${table.boundary}`, '')
    if (table.unavailable.length) { for (const row of table.unavailable) lines.push(`- ${row.project}: ${row.reason}`); lines.push(''); continue }
    lines.push('| Family | Project | Common inputs | Median ms |', '|---|---|---:|---:|')
    for (const row of table.rows) lines.push(`| ${row.family} | ${row.project} | ${row.inputs} | ${row.medianMs === null ? '—' : row.medianMs.toFixed(4)} |`)
    lines.push('')
  }
  return lines.join('\n')
}
