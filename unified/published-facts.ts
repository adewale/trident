// Current facts are published in one fully generated document. Handwritten docs
// link to its stable anchors; regeneration never reads or replaces their prose.
import { fidelityScoring } from './mermaid-fidelity/scoring.ts'

export const PUBLISHED_FACTS_PAGE = 'docs/current-benchmark-facts.md'

const count = (n: number) => n.toLocaleString('en-US')
const day = (iso: string | undefined) => (iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : 'unknown')

const series = (items: string[]) => (items.length < 2 ? items.join('') : items.slice(0, -1).join(', ') + ' and ' + items.at(-1))

/** "Name with N", or "A, B and C with N each" for a tie. A leader that an
 * unassessed case could still overtake is marked, never stated as settled. */
function leader(rows: { project: string; score: number; gaps?: number }[], names: Record<string, string>) {
  const best = Math.max(...rows.map(row => row.score)), top = rows.filter(row => row.score === best)
  const open = rows.some(row => row.score < best && row.score + (row.gaps ?? 0) >= best)
  return series(top.map(row => names[row.project] ?? row.project).sort()) + ' with ' + count(best) + (top.length > 1 ? ' each' : '') + (open ? ' (not yet settled)' : '')
}

/** Every generated fact, from the three current result files [DaveBench report, Drawing, Fidelity].
 * names maps project ids to display names for the leader facts. */
export function publishedFacts(davebench: any, drawing: any, fidelity: any, names: Record<string, string> = {}): Record<string, string> {
  const control = fidelity.results.find((row: any) => row.project === 'mermaid-js/mermaid')
  const scoring = fidelityScoring(fidelity)
  // Candidates exclude the reference and every project Fidelity does not apply to.
  const candidates = scoring.results.filter((row: any) => row.project !== 'mermaid-js/mermaid')
  const scored = candidates.map((row: any) => ({ project: row.project, ...scoring.score(row) }))
  const assessed = drawing.results.reduce((sum: number, row: any) => sum + Object.values(row.counts as Record<string, number>).reduce((a, n) => a + n, 0), 0)
  const projects = new Set([...(davebench.runs ?? []).map((run: any) => run.project), ...drawing.results.map((row: any) => row.project), ...fidelity.results.map((row: any) => row.project)])
  return {
    'davebench-inputs': count(davebench.corpus.occurrences),
    'davebench-collected': day(davebench.collection?.terminal?.finishedAt ?? davebench.collection?.images?.finishedAt),
    'drawing-cases': count(drawing.corpus.cases),
    'drawing-rows': count(assessed),
    'drawing-unassessed': count((drawing.totals.unknown ?? 0) + (drawing.totals.unrun ?? 0)),
    'drawing-correct': count(drawing.totals.correct),
    'drawing-collected': day(drawing.updatedAt),
    'mermaid-reference': control.version,
    'fidelity-expanded': count(fidelity.expandedCallbacks),
    'fidelity-population': count(scoring.population),
    'fidelity-inventory': count(scoring.inventory ?? 0),
    'fidelity-unqualified': count(control.counts['reference-unqualified']),
    'fidelity-skipped': count(control.counts['upstream-skipped']),
    'fidelity-files': count(fidelity.selectedFiles),
    'fidelity-candidates': count(candidates.length),
    'fidelity-gaps': count(scored.reduce((sum: number, row: any) => sum + row.unassessed, 0)),
    // v3: callbacks in the scored areas that test Mermaid internals, and the unsupported
    // verdicts evidence made known nonpasses.
    'fidelity-internals': count(fidelity.scopedOut?.internals ?? 0),
    'fidelity-verified-refusals': count(scored.reduce((sum: number, row: any) => sum + row.verifiedRefusals, 0)),
    'fidelity-confirmed-absences': count(scored.reduce((sum: number, row: any) => sum + row.confirmedAbsences, 0)),
    'fidelity-collected': day(fidelity.collectedThrough ?? fidelity.updatedAt),
    // One date, or the span from the first benchmark collected to the last.
    'campaign-collected': [...new Set([davebench.collection?.terminal?.finishedAt ?? davebench.collection?.images?.finishedAt, drawing.updatedAt, fidelity.collectedThrough ?? fidelity.updatedAt].filter(Boolean).sort().map(day))].filter((value, index, all) => index === 0 || index === all.length - 1).join(' to ') || 'unknown',
    projects: count(projects.size),
    'davebench-svg-renderers': count(davebench.rankings.svg.length),
    'davebench-svg-range': count(Math.min(...davebench.rankings.svg.map((row: any) => row.completed))) + ' to ' + count(Math.max(...davebench.rankings.svg.map((row: any) => row.completed))),
    // Leaders exactly as RESULTS.md ranks them: DaveBench rank 1, the most correct
    // Drawing cases, and the candidate passing the most Fidelity tests.
    ...Object.fromEntries(['svg', 'png', 'terminal'].map(format => ['davebench-' + format + '-leader', leader(davebench.rankings[format].filter((row: any) => row.rank === 1).map((row: any) => ({ project: row.project, score: row.completed })), names)])),
    ...Object.fromEntries(['svg', 'terminal'].map(format => ['drawing-' + format + '-leader', leader(drawing.results.filter((row: any) => row.format === format).map((row: any) => ({ project: row.project, score: row.counts.correct, gaps: (row.counts.unknown ?? 0) + (row.counts.unrun ?? 0) })), names)])),
    'fidelity-leader': leader(scored.map((row: any) => ({ project: row.project, score: row.passed, gaps: row.unassessed })), names),
  }
}

const factLabels: Record<string, string> = {
  'davebench-inputs': 'DaveBench documentation occurrences',
  'davebench-collected': 'DaveBench collection date',
  'drawing-cases': 'Drawing cases per project and format',
  'drawing-rows': 'Drawing result observations',
  'drawing-unassessed': 'Drawing unassessed observations',
  'drawing-correct': 'Drawing correct results',
  'drawing-collected': 'Drawing collection date',
  'mermaid-reference': 'Mermaid reference version',
  'fidelity-expanded': 'Fidelity expanded callbacks',
  'fidelity-population': 'Fidelity scored callbacks',
  'fidelity-inventory': 'Fidelity inventory callbacks',
  'fidelity-unqualified': 'Fidelity reference-unqualified callbacks',
  'fidelity-skipped': 'Fidelity skipped callbacks',
  'fidelity-files': 'Fidelity selected test files',
  'fidelity-candidates': 'Fidelity applicable candidates',
  'fidelity-gaps': 'Fidelity unassessed candidate callbacks',
  'fidelity-internals': 'Fidelity callbacks testing Mermaid internals',
  'fidelity-verified-refusals': 'Fidelity verified native refusals',
  'fidelity-confirmed-absences': 'Fidelity confirmed capability absences',
  'fidelity-collected': 'Fidelity collection date',
  'campaign-collected': 'Campaign collection dates',
  projects: 'Collected implementations',
  'davebench-svg-renderers': 'DaveBench SVG renderers',
  'davebench-svg-range': 'DaveBench SVG completion range',
  'davebench-svg-leader': 'DaveBench SVG leader',
  'davebench-png-leader': 'DaveBench PNG leader',
  'davebench-terminal-leader': 'DaveBench terminal leader',
  'drawing-svg-leader': 'Drawing SVG leader',
  'drawing-terminal-leader': 'Drawing terminal leader',
  'fidelity-leader': 'Fidelity candidate leader',
}

/** Fully generated facts with stable anchors, never mixed with handwritten prose. */
export function renderPublishedFacts(facts: Record<string, string>) {
  const cell = (value: string) => value.replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>')
  const rows = Object.entries(facts).map(([name, value]) => {
    if (!Object.hasOwn(factLabels, name)) throw Error('Unknown published fact: ' + name)
    return `| <a id="fact-${name}"></a> ${factLabels[name]} | ${cell(value)} |`
  })
  return '# Current benchmark facts\n\n' +
    'Generated by `bun commands.ts results:snapshot` from the current retained result files. ' +
    'This entire file is generated; write explanations in the linked human documentation.\n\n' +
    '[League tables](../RESULTS.md) · [Methods](benchmark-results-details.md) · [Collection evidence](../results/release/README.md)\n\n' +
    '| Fact | Current value |\n|---|---|\n' + rows.join('\n') + '\n'
}
