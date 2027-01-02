import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { campaignArgs, regularCategories } from '../unified/regular-projects.ts'
import { comparisonProjects } from '../unified/lineage.ts'
import { communityDeclaresOutput } from '../unified/community.ts'
import { pairedSummary, uniqueSources } from '../unified/profile-svg.ts'

const catalog = JSON.parse(readFileSync(new URL('../catalog/mermaid-community.json', import.meta.url), 'utf8'))
const regular = regularCategories.map(([, id]) => id)
test('regular campaigns are reproducible subsets with explicit overrides', () => {
  expect(new Set(regular).size).toBe(9)
  expect(comparisonProjects(catalog, regular).included.sort()).toEqual([...regular].sort())
  for (const command of ['versions', 'prepare', 'davebench', 'davebench:node', 'davebench:terminal', 'drawing:correctness', 'mermaid:fidelity']) {
    const args = campaignArgs(command, ['--out', 'fresh'])
    expect(args.slice(0, 3)).toEqual(['--out', 'fresh', '--projects'])
    const ids = args[3]!.split(',')
    expect(ids.length).toBeGreaterThan(0)
    for (const id of ids) {
      expect(regular as readonly string[]).toContain(id)
      if (command.startsWith('davebench'))
        expect(
          communityDeclaresOutput(
            catalog.nodes.find((n: any) => n.id === id),
            command.endsWith(':terminal') ? 'terminal' : 'svg',
          ),
        ).toBe(true)
    }
    expect(campaignArgs(command, ['--all-projects', '--out', 'fresh'])).toEqual(['--out', 'fresh'])
    expect(campaignArgs(command, ['--projects', 'x'])).toEqual(['--projects', 'x'])
    expect(() => campaignArgs(command, ['--all-projects', '--projects', 'x'])).toThrow()
  }
  expect(campaignArgs('drawing:correctness', ['--port', 'dir'])).toEqual(['--port', 'dir'])
  expect(campaignArgs('davebench:terminal', []).at(-1)).not.toContain('wevm/ondine')
})

test('profiles preserve exact source differences and exclude unmatched failures from both clocks', () => {
  expect(uniqueSources([{ source: 'a' }, { source: 'a ' }, { source: 'a' }])).toEqual([{ source: 'a' }, { source: 'a ' }])
  const row = { id: 'x', family: 'flowchart', sourceHash: 'x', first: { ms: 5, digest: 'a' }, repeat: { ms: 2, digest: 'b' } }
  const failed = { ...row, repeat: { ms: 0, error: 'unsupported' } }
  expect(pairedSummary([row, failed])).toEqual({ attempted: 2, paired: 1, firstMs: 5, repeatMs: 2, changedBytes: 1, changedAdmission: 1 })
  expect(pairedSummary([failed]).repeatMs).toBeNull()
})

import { ProjectClock } from '../unified/project-clock.ts'

test('record wall time once even when a project loop exits early', () => {
  const clock = new ProjectClock()
  for (const id of ['one', 'two']) {
    using elapsed = clock.measure(id)
    if (id === 'one') continue
    expect(clock.projectWallMs.one).toBeGreaterThanOrEqual(0)
  }
  expect(clock.projectWallMs.two).toBeGreaterThanOrEqual(0)
  expect(() => clock.measure('one')).toThrow()
})
