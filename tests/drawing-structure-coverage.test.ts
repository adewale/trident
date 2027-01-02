import { expect, test } from 'bun:test'
import { aggregateStructure, structureReport } from '../unified/drawing-structure.ts'
import type { StructureStatus } from '../fidelity/drawing/structure.ts'

test('structure coverage distinguishes measured failures, missing drawings and unassessed label passes', () => {
  const row = (caseId: string, producerStatus: 'correct' | 'renderer-failure' | 'unrun' | 'unknown', topology: StructureStatus, layout: StructureStatus) => ({
    caseId, project: 'fixture', version: '1', format: 'svg', producerStatus,
    topology: { status: topology, checks: [] }, layout: { status: layout, checks: [] },
  })
  const rows = [
    row('reverse-arrow', 'correct', 'failed', 'passed'),
    row('ambiguous', 'correct', 'unassessed', 'passed'),
    row('clipped', 'unknown', 'passed', 'failed'),
    row('no-output', 'renderer-failure', 'failed', 'failed'),
    row('not-run', 'unrun', 'unassessed', 'unassessed'),
    row('no-graph', 'correct', 'not-applicable', 'passed'),
  ]
  const [svg, terminal] = aggregateStructure([...rows, { ...rows[0]!, format: 'terminal' }])
  expect(svg!.topology).toEqual({ passed: 1, failed: 2, unassessed: 2, 'not-applicable': 1 })
  expect(svg!.coverage).toMatchObject({ cases: 6, noDrawing: 1, labels: { correct: 3, unknown: 1, unrun: 1 },
    topology: { assessed: 2, failed: 1, failedNoDrawing: 1, failedWithCorrectLabels: ['reverse-arrow'], withCorrectLabels: { passed: 0, failed: 1, unassessed: 1, 'not-applicable': 1 } },
    layout: { assessed: 4, failed: 1, failedNoDrawing: 1, failedWithCorrectLabels: [] } })
  expect(terminal!.coverage.cases).toBe(1)
  expect(structureReport(rows)).toContain('| fixture | 1 | svg | 6 | 3 | 1 | 1 | 2 | 1 | 4 | 1 |')
  expect(structureReport(rows)).toContain('0 / 1 / 1 / 1 | reverse-arrow')
})
