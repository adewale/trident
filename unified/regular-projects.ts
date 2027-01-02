/** Freeze membership independently of changing registry versions. Review after a
 * full sweep. Keep reference and candidate measurements separately labelled. */
export const regularCategories = [
  ['Syntax control', 'mermaid-js/mermaid', 'Mermaid 12.3.0 is the source of the accepted-input denominator.'],
  ['Node SVG and terminal coverage', 'mermaid-js/mermaid@13', '1,338 accepted completions in each Basalt panel for Node SVG and terminal.'],
  ['Browser coverage', 'Latias94/merman', '1,338 accepted SVG and PNG completions, with no strict XML failures.'],
  ['High-coverage SVG speed', 'wevm/ondine', 'Fastest browser SVG median among renderers completing at least 97% of accepted inputs.'],
  ['SVG labels', 'obsidianmd/pele', '125 verified label cases, tied with Bezel.'],
  ['SVG labels and parser fidelity', 'crabtalk/bezel', '125 verified label cases and 3,141 passed callbacks, highest among peers.'],
  ['Native terminal CLI coverage', 'Dicklesworthstone/frankenmermaid', '1,334 accepted terminal completions in the release panel.'],
  ['Terminal labels', 'adewale/agentic-mermaid', '124 verified terminal label cases.'],
  ['Native PNG', 'pub:mermaid_flutter', 'Only native PNG drawing lane. Retain as a control, with 64 unassessed cases.'],
] as const

const selectionCommands = new Set(['versions', 'prepare', 'davebench', 'davebench:node', 'davebench:terminal', 'drawing:correctness', 'mermaid:fidelity'])

export function campaignArgs(command: string, args: string[]) {
  if (!selectionCommands.has(command) || args.includes('--help') || args.includes('--port')) return args
  if (args.includes('--all-projects')) {
    if (args.includes('--projects') || args.filter(arg => arg === '--all-projects').length !== 1) throw Error('Use either --projects IDS or --all-projects once')
    return args.filter(arg => arg !== '--all-projects')
  }
  if (args.includes('--projects')) return args
  if (args.includes('--candidate-tarball')) throw Error('Specify --projects ID for a candidate archive')
  let ids: string[] = regularCategories.map(([, id]) => id)
  if (command === 'davebench:terminal') ids = ['Dicklesworthstone/frankenmermaid', 'adewale/agentic-mermaid', 'mermaid-js/mermaid@13']
  if (command === 'davebench:node') ids = ['mermaid-js/mermaid@13', 'wevm/ondine', 'obsidianmd/pele', 'adewale/agentic-mermaid']
  // The syntax oracle and the native Flutter bundle have dedicated entry points.
  if (command === 'davebench') ids = ids.filter(id => id !== 'pub:mermaid_flutter')
  // An explicit project list keeps every regular plan scoped to a subset and
  // prevents it from replacing a full published campaign.
  return [...args, '--projects', ids.join(',')]
}
