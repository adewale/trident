import { atomicWrite, exclusiveFile } from './result-storage.ts'
import { existsSync, mkdirSync, readFileSync, realpathSync, rmSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { currentBenchmarkResultFiles, projectVersion, readCurrentBenchmarkResults, renderBenchmarkLeagues, renderDavebenchFamilies } from './three-benchmark-report.ts'
import { renderDavebenchAcceptedCompletion } from './davebench-report.ts'
import { PUBLISHED_FACTS_PAGE, publishedFacts, renderPublishedFacts } from './published-facts.ts'
import { FIDELITY_UNASSESSED_PAGE, renderFidelityUnassessed } from './fidelity-unassessed.ts'

/** League-table display names that differ from the catalog's comparison branding. */
export const projectNames: Record<string, string> = {
  'adewale/agentic-mermaid': 'Agentic Mermaid', 'lukilabs/beautiful-mermaid': 'Beautiful Mermaid', 'Dicklesworthstone/frankenmermaid': 'Frankenmermaid',
  'orestesgaolin/mermaid': 'Mermaid Dart', 'mermaid-js/mermaid': 'Mermaid', 'obsidianmd/pele': 'Pele', 'dfadler/zombie-mermaid': 'Zombie Mermaid',
  'xai-org/grok-build': 'Grok renderer', 'Latias94/merman': 'Latias Merman', 'kitlangton/merman': 'Kitlangton Merman', 'crafter-station/mermaid': 'Crafter Mermaid',
  'evangwt/xmermaid': 'XMermaid', 'sandyyst/dsh-plugin-mermaid-gb-svg': 'DSH Mermaid GB SVG', '1jehuang/mermaid-rs-renderer': 'Mermaid RS Renderer',
  'emtyty/merslim': 'Merslim', 'KlangHaus/vitepress-plugin-diagram': 'VitePress Plugin Diagram', 'AlexanderGrooff/mermaid-ascii': 'Mermaid ASCII',
  'anomalyco/opencode': 'OpenCode Merman', 'fasouto/termaid': 'Termaid', 'Mootikins/figurehead-rs': 'Figurehead', 'tariqshams/mermaidtui': 'MermaidTUI',
  'Yassimba/loom': 'Loom renderer',
}

/** Regenerates owned reports and the standalone current facts page from the
 * current result files; with check, verifies the tracked copies instead of writing.
 * Cooperative generations exclude each other; observed result-input changes abort.
 * This is optimistic conflict detection, not a transaction against arbitrary writers. */
export function writeSnapshot(root: string, check = false, names = projectNames) {
  root = realpathSync(root)
  using owner = exclusiveFile(join(root, '.results-snapshot.lock'))
  const read = (path: string) => {
    try { return readFileSync(path) } catch (error: any) { if (error.code === 'ENOENT') return undefined; throw error }
  }
  // Only numeric/catalog inputs are read. Handwritten docs are outside this
  // generator's ownership: no read, comparison, replacement or cleanup of prose.
  const watched = new Map(currentBenchmarkResultFiles.map(file => { const path = join(root, file); return [path, read(path)] as const }))
  const assertUnchanged = () => {
    for (const [path, expected] of watched) {
      const actual = read(path)
      if (expected === undefined ? actual !== undefined : actual === undefined || !expected.equals(actual)) throw Error('File changed during results snapshot: ' + path + ' (retry after edits or result updates finish)')
    }
  }
  const model = readCurrentBenchmarkResults(root)
  if (model === undefined) throw Error('Current league tables require all three benchmark result files and the frozen catalog')
  const { davebench, drawing, fidelity, catalog } = model
  const leagues = renderBenchmarkLeagues(davebench, drawing, fidelity, catalog, names)
  const display = { ...Object.fromEntries(catalog.nodes.filter((node: any) => node.comparisonBranding?.name).map((node: any) => [node.id, node.comparisonBranding.name])), ...names }
  const families = renderDavebenchFamilies(davebench, catalog, names)
  const completion = davebench.credit ? renderDavebenchAcceptedCompletion(davebench, (project, version) => projectVersion(project, version, display)) + '\n' : undefined
  // Written only when the published Fidelity result records who can close each unassessed callback.
  const unassessed = renderFidelityUnassessed(fidelity, (project, version) => projectVersion(project, version, display), catalog)
  // These optional pages are owned by this generator even when the current model
  // no longer supplies their content. Handwritten docs only link to generated facts.
  const outputs: [string, string | undefined][] = [
    [join(root, 'RESULTS.md'), leagues],
    [join(root, 'docs/davebench-families.md'), families],
    [join(root, 'docs/davebench-completion.md'), completion],
    [join(root, FIDELITY_UNASSESSED_PAGE), unassessed],
    [join(root, PUBLISHED_FACTS_PAGE), renderPublishedFacts(publishedFacts(davebench, drawing, fidelity, display))],
  ]
  assertUnchanged()
  for (const [path, expected] of outputs) {
    assertUnchanged()
    if (expected === undefined) {
      if (check) { if (existsSync(path)) throw Error('Results snapshot is stale: obsolete output ' + path + ' (run bun commands.ts results:snapshot)') }
      else rmSync(path, { force: true })
    } else if (check) { if (!existsSync(path) || readFileSync(path, 'utf8') !== expected) throw Error('Results snapshot is stale: ' + path + ' (run bun commands.ts results:snapshot)') }
    else {
      mkdirSync(dirname(path), { recursive: true })
      atomicWrite(path, expected, assertUnchanged)
    }
  }
  assertUnchanged()
}

export function main(argv = process.argv.slice(2)) {
  if (argv.includes('--help')) { console.log('bun commands.ts results:snapshot [--out REPOSITORY_ROOT] [--check]\nRegenerates owned reports and docs/current-benchmark-facts.md from the current result files, without running benchmarks or rewriting handwritten docs. --check verifies tracked output without modifying it; both modes reserve the output root while running.'); return }
  let out = resolve(import.meta.dir, '..'), check = false
  for (let index = 0; index < argv.length; index++) {
    const flag = argv[index]!
    if (flag === '--check' && !check) { check = true; continue }
    const value = argv[++index]
    if (flag === '--out' && value && !value.startsWith('--')) { out = resolve(value); continue }
    throw Error('Unknown, duplicate or incomplete option: ' + flag)
  }
  writeSnapshot(out, check)
  console.log(check ? 'Results snapshot is current.' : 'Updated ' + join(out, 'RESULTS.md'))
}
if (import.meta.main) main()
