import { expect, test } from 'bun:test'
import { davebenchCommonSuccess, renderDavebenchCommon } from '../unified/davebench-common.ts'
import type { DavebenchRun } from '../unified/davebench-model.ts'

const cases = ['first', 'second', 'third', 'fourth'], families = ['flowchart', 'flowchart', 'sequence', 'sequence']
const lane = (project: string, inputMs: (number | null)[], failed = false, boundary = 'Chromium public SVG API'): DavebenchRun[] => [1, 2, 3].map((run): DavebenchRun => ({ project, version: '1', format: 'svg', run, boundary, attempted: 4, completed: failed && run === 2 ? 3 : 4, failed: failed && run === 2 ? 1 : 0, failures: failed && run === 2 ? { timeout: '1' } : {}, timeouts: 0, totalMs: 100, inputMs }))

test('equal-work family cells exclude any input failed by any peer in any round and keep zero times', () => {
  const tables = davebenchCommonSuccess([...lane('a', [0, 1000, 10, 30]), ...lane('b', [2, null, 20, 40], true)], cases, families)
  expect(tables[0]!.cases).toEqual(['first', 'third', 'fourth'])
  expect(tables[0]!.rows).toEqual([
    { project: 'a', version: '1', family: 'flowchart', inputs: 1, medianMs: 0 }, { project: 'b', version: '1', family: 'flowchart', inputs: 1, medianMs: 2 },
    { project: 'a', version: '1', family: 'sequence', inputs: 2, medianMs: 20 }, { project: 'b', version: '1', family: 'sequence', inputs: 2, medianMs: 30 },
  ])
  expect(renderDavebenchCommon(tables)).toContain('| flowchart | a | 1 | 0.0000 |')
})

test('Node clocks never join browser rows, and missing repeats or legacy durations cannot produce a speed claim', () => {
  const tables = davebenchCommonSuccess([...lane('a', [1, 2, 3, 4]), ...lane('b', [1, 2, 3, 4], false, 'Node public SVG API')], cases, families)
  expect(tables).toHaveLength(2)
  expect(tables.map(table => table.projects)).toEqual([['a'], ['b']])
  const incomplete = davebenchCommonSuccess(lane('a', [1, 2, 3, 4]).slice(0, 2), cases, families)[0]!
  expect(incomplete.commonInputs).toBe(0); expect(incomplete.unavailable).toHaveLength(1)
  const legacy = lane('a', [1, 2, 3, 4]); for (const run of legacy) delete run.inputMs
  expect(davebenchCommonSuccess(legacy, cases, families)[0]!.commonInputs).toBe(0)
  expect(davebenchCommonSuccess(lane('a', [1, 2, 3, 4]), cases, families, [{ project: 'a', format: 'svg' }, { project: 'missing', format: 'svg' }])[0]!.unavailable[0]!.project).toBe('missing')
})
