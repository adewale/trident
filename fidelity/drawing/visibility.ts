import type { BrowserContext } from 'playwright'
import type { DrawingCase } from './corpus.ts'
import { boundedDrawing, DrawingTimeout, mountDrawing, type DrawingDeadline } from './deadline.ts'
import { observeSvgStructure, structureGraphFamilies, type StructureStatus } from './structure.ts'
import { visibleInk, type InkInput, type InkResult } from './visible-ink.ts'

export type VisibilityDiagnostic = {
  status: 'observed' | 'missing-content' | 'topology-conflict' | 'observation-error' | 'unassessed' | 'no-drawing'
  detail?: string
  timeout?: DrawingDeadline
  topology?: StructureStatus
  failed?: string[]
  ink?: InkResult
}

export function observationError(error: unknown): VisibilityDiagnostic {
  return { status: 'observation-error', detail: String(error).slice(0, 500), ...(error instanceof DrawingTimeout ? { timeout: error.timeout } : {}) }
}

/** A geometry discrepancy, unavailable projection, failed observation and
 * demonstrably absent ink have different meanings. None awards points. */
export async function observeVisibility(context: BrowserContext, test: DrawingCase, svg: string, ms: number): Promise<VisibilityDiagnostic> {
  if (!structureGraphFamilies.includes(test.family) || !test.expected.edges?.length || test.sourceGaps.length) {
    return { status: 'unassessed', detail: 'No reviewed graph relationships for this observer' }
  }
  const page = await context.newPage()
  let structural: Pick<VisibilityDiagnostic, 'topology' | 'failed'> = {}
  try {
    await mountDrawing(page, svg, 'Visibility mount')
    const { paint, assessment } = await boundedDrawing('Visibility owners', ms, () => observeSvgStructure(test, page))
    const failures = assessment.topology.checks.filter(c => c.status === 'failed')
    const failed = failures.map(c => c.criterion)
    structural = { topology: assessment.topology.status, failed }
    if (!paint) return { ...structural, status: 'unassessed', detail: assessment.topology.checks[0]?.detail }
    const edges = paint.connections as InkInput['connections']
    const nodes = paint.nodes as InkInput['nodes']
    const groups = (test.expected.groups ?? []).map(g => g.id)
    const markerCount = (items: { startMarker?: string; endMarker?: string }[]) =>
      items.flatMap(e => [e.startMarker, e.endMarker]).filter(m => m && m !== 'none').length
    const missing = failed.includes('visible-authored-labels') ||
      (failed.includes('painted-relationships') && test.expected.edges.length > edges.length) ||
      (failed.includes('painted-relationship-markers') && markerCount(test.expected.edges) > markerCount(edges))
    const ink = edges.length
      ? await boundedDrawing('Visibility pixels', ms, () => page.evaluate(visibleInk, { connections: edges, nodes, groups }))
      : { checks: [], unavailable: 'No measured route to isolate' }
    if (missing || ink.checks.some(c => c.status === 'missing-content')) return { ...structural, status: 'missing-content', ink }
    if (failed.length) return { ...structural, status: 'topology-conflict', ink }
    if (ink.unavailable || ink.checks.some(c => c.status === 'unassessed') || structural.topology !== 'passed') {
      return { ...structural, status: 'unassessed', ink, detail: ink.unavailable ?? 'Partial owner or shape evidence' }
    }
    return { ...structural, status: 'observed', ink }
  } catch (error) {
    return { ...structural, ...observationError(error) }
  } finally { await page.close() }
}
