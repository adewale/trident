import { expect, test } from 'bun:test'
import { mkdtempSync, writeFileSync, readFileSync, mkdirSync, cpSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { PUBLISHED_FACTS_PAGE, publishedFacts, renderPublishedFacts } from '../unified/published-facts.ts'
import { currentBenchmarkResultFiles } from '../unified/three-benchmark-report.ts'
import { writeSnapshot } from '../unified/results-snapshot.ts'
import { fidelityScoring } from '../unified/mermaid-fidelity/scoring.ts'

const root = resolve(import.meta.dir, '..')
const read = (path: string) => JSON.parse(readFileSync(join(root, path), 'utf8'))

test('every published fact has a stable anchor and unknown facts are errors', () => {
  const [davebench, drawing, fidelity] = currentBenchmarkResultFiles.slice(0, 3).map(read)
  const facts = publishedFacts(davebench, drawing, fidelity), rendered = renderPublishedFacts(facts)
  expect(facts['fidelity-population']).toBe(fidelityScoring(fidelity).population.toLocaleString('en-US'))
  for (const [name, value] of Object.entries(facts)) {
    expect(rendered).toContain(`id="fact-${name}"`)
    expect(rendered).toContain(`| ${value} |`)
  }
  expect(rendered).toContain('This entire file is generated')
  expect(() => renderPublishedFacts({ nonsense: '1' })).toThrow('Unknown published fact')
})

test('results:snapshot checks generated fact drift and never replaces or checks handwritten documents', () => {
  const copy = mkdtempSync(join(tmpdir(), 'trident-facts-'))
  for (const path of currentBenchmarkResultFiles) { mkdirSync(join(copy, path, '..'), { recursive: true }); cpSync(join(root, path), join(copy, path)) }
  const humanFiles = ['README.md', 'docs/benchmark-portfolio.md', 'docs/benchmark-results-details.md', 'docs/davebench-definition.md', 'docs/overall-scoring.md', 'results/release/README.md']
  for (const file of humanFiles) { mkdirSync(join(copy, file, '..'), { recursive: true }); writeFileSync(join(copy, file), 'Handwritten prose.\n') }
  writeSnapshot(copy)
  const factsPath = join(copy, PUBLISHED_FACTS_PAGE), generated = readFileSync(factsPath, 'utf8')
  expect(() => writeSnapshot(copy, true)).not.toThrow()
  writeFileSync(factsPath, generated.replace(/(id="fact-fidelity-population"><\/a>[^|]*\| )[^|]*/, '$1stale '))
  expect(() => writeSnapshot(copy, true)).toThrow(PUBLISHED_FACTS_PAGE)
  writeSnapshot(copy)
  expect(readFileSync(factsPath, 'utf8')).toBe(generated)
  for (const file of humanFiles) {
    expect(readFileSync(join(copy, file), 'utf8')).toBe('Handwritten prose.\n')
    writeFileSync(join(copy, file), 'An editor changed this document.\n')
  }
  expect(() => writeSnapshot(copy, true)).not.toThrow()
  writeSnapshot(copy)
  for (const file of humanFiles) expect(readFileSync(join(copy, file), 'utf8')).toBe('An editor changed this document.\n')
})

test('handwritten documents link to generated facts instead of embedding managed fact values', () => {
  for (const file of ['README.md', 'docs/benchmark-portfolio.md', 'docs/benchmark-results-details.md', 'results/release/README.md']) {
    const text = readFileSync(join(root, file), 'utf8')
    expect(text).not.toContain('<!-- fact:')
    expect(text).toContain('current-benchmark-facts.md')
  }
})

test('a leader fact names ties and is marked while an unassessed case could still overtake it', () => {
  const [davebench, drawing, fidelity] = currentBenchmarkResultFiles.slice(0, 3).map(read)
  const svg = drawing.results.filter((row: any) => row.format === 'svg')
  for (const [index, row] of svg.entries()) Object.assign(row.counts, { correct: index < 2 ? 100 : 80, unknown: 0, unrun: 0 })
  const tied = svg.slice(0, 2)
  expect(publishedFacts(davebench, drawing, fidelity)['drawing-svg-leader']).toBe(tied.map((row: any) => row.project).sort().join(' and ') + ' with 100 each')
  // A trailing row whose unassessed cases could reach the leader makes the lead unsettled.
  const trailing = svg[2]
  trailing.counts.unknown = 20
  expect(publishedFacts(davebench, drawing, fidelity)['drawing-svg-leader']).toEndWith('(not yet settled)')
})

test("the README's install commands check out the pinned Mermaid reference's tag", async () => {
  const { MERMAID_ORACLE_PIN } = await import('../portable/mermaid-oracle.ts')
  const readme = readFileSync(join(root, 'README.md'), 'utf8')
  const tags = [...readme.matchAll(/checkout (mermaid@[0-9.]+)/g)].map(match => match[1])
  expect(tags.length).toBeGreaterThan(0)
  expect(new Set(tags)).toEqual(new Set([`mermaid@${MERMAID_ORACLE_PIN.version}`]))
})
