import { expect, test } from 'bun:test'
import { mergeFidelityRuns, mergeIntoPublished } from '../scripts/merge-fidelity-runs.ts'

const run = (results: any[], extra: any = {}) => ({ pin: 'p', selection: 'all core package tests', selectedFiles: 3, inventory: {}, outsideSelectedRunner: [], blocked: [], updatedAt: '2026-11-03T00:00:00Z', collectedThrough: '2026-11-03T00:00:00Z', results, ...extra })
const referenceCases = ['passed', 'passed', 'passed', 'passed', 'reference-unqualified', 'reference-unqualified', 'upstream-skipped'].map((status, i) => ({ file: 'packages/mermaid/src/diagrams/x/x.spec.ts', name: 't' + i, status }))
const reference = { project: 'mermaid-js/mermaid', version: '12.2.0', missingFiles: [], cases: referenceCases }
const candidate = (project: string, passed: number, failed: number) => ({ project, version: '1', missingFiles: [], cases: referenceCases.map((c, i) => ({ ...c, ...(i < 4 ? { status: i < passed ? 'passed' : i < passed + failed ? 'failed' : 'trident-blocked', ...(i >= passed + failed ? { reason: 'TRIDENT_ADAPTER_GAP: parser 12' } : {}) } : {}) })) })

test('merging derives counts from the shared control population and keeps candidate gaps explicit', () => {
  const a = { ...candidate('a', 3, 1), counts: { passed: 999 } }
  const merged = mergeFidelityRuns([run([reference, a]), run([reference, candidate('b', 1, 0)], { blocked: [{ project: 'c', reason: 'no binding' }, { project: 'a', reason: 'stale' }] })])
  expect(merged.referenceQualifiedCallbacks).toBe(4)
  expect(merged.results.map(r => r.project)).toEqual(['mermaid-js/mermaid', 'a', 'b'])
  expect(merged.results[1]!.counts.passed).toBe(3)
  expect(merged.blocked).toEqual([{ project: 'c', reason: 'no binding' }])
  expect(merged.results[2]!.gapReasons).toEqual({ 'TRIDENT_ADAPTER_GAP: parser N': 3 })
  expect(merged.results[1]!.perFile).toEqual([{ path: 'packages/mermaid/src/diagrams/x/x.spec.ts', counts: { passed: 3, failed: 1, 'reference-unqualified': 2, 'upstream-skipped': 1 }, scored: { passed: 3, nonpass: 1, unassessed: 0 } }])
})

test('a candidate with no assessable callback is unassessed, not a measured zero', () => {
  const merged = mergeFidelityRuns([run([reference, candidate('renderer-only', 0, 0)])])
  expect(merged.results.map(r => r.project)).toEqual(['mermaid-js/mermaid'])
  expect(merged.blocked).toEqual([{ project: 'renderer-only', reason: 'No original test reached a candidate operation: TRIDENT_ADAPTER_GAP: parser N' }])
})

test('an unassessed callback without a diagnostic cannot be published', () => {
  for (const reason of [undefined, '', '  ']) {
    const row = candidate('a', 0, 0)
    row.cases[0]!.reason = reason
    expect(() => mergeFidelityRuns([run([reference, row])])).toThrow('without a reason')
  }
})

test('different controls, selections and incomplete or substituted callbacks cannot merge', () => {
  expect(() => mergeFidelityRuns([run([reference], { controlIdentity: 'first' }), run([reference], { controlIdentity: 'second' })])).toThrow('executing control identity')
  expect(() => mergeFidelityRuns([run([reference]), run([reference], { selectedFiles: 2 })])).toThrow('one pin and file selection')
  expect(() => mergeFidelityRuns([run([candidate('a', 1, 0)])])).toThrow('no Mermaid control')
  expect(() => mergeFidelityRuns([run([reference, { ...candidate('a', 1, 0), cases: referenceCases.slice(0, 1) }])])).toThrow('every reference callback')
  const swapped = { ...reference, cases: referenceCases.map((c, i) => ({ ...c, status: i === 0 ? 'reference-unqualified' : i === 4 ? 'passed' : c.status })) }
  expect(() => mergeFidelityRuns([run([reference]), run([swapped, candidate('b', 4, 0)])])).toThrow('referenceDigest')
  const substituted = candidate('a', 4, 0); substituted.cases[1]!.name = 'a different test'
  expect(() => mergeFidelityRuns([run([reference, substituted])])).toThrow('callback population')
})

test('independent file completion order preserves callback ordinals and duplicate titles', () => {
  const control = { ...reference, cases: [
    { file: 'packages/mermaid/src/diagrams/x/x.spec.ts', name: 'repeated title', status: 'reference-unqualified' },
    { file: 'packages/mermaid/src/diagrams/x/x.spec.ts', name: 'repeated title', status: 'passed' },
    { file: 'packages/parser/tests/y.test.ts', name: 'another file', status: 'passed' },
  ] }
  const b = { ...candidate('b', 0, 0), cases: control.cases.map(c => ({ ...c, status: c.status === 'passed' ? 'failed' : c.status })) }
  const reorderFiles = (row: any) => ({ ...row, cases: [...row.cases.filter((c: any) => c.file === 'packages/parser/tests/y.test.ts'), ...row.cases.filter((c: any) => c.file === 'packages/mermaid/src/diagrams/x/x.spec.ts')] })
  const merged = mergeFidelityRuns([run([control]), run([reorderFiles(control), reorderFiles(b)])])
  expect(merged.referenceQualifiedCallbacks).toBe(2)
  expect(merged.results.find(row => row.project === 'b')!.counts).toMatchObject({ passed: 0, failed: 2, 'reference-unqualified': 1 })

  const substituted = reorderFiles(b)
  substituted.cases[1].status = 'passed'
  substituted.cases[2].status = 'reference-unqualified'
  expect(() => mergeFidelityRuns([run([control]), run([reorderFiles(control), substituted])])).toThrow('callback population')
})

test('matching duplicate titles cannot hide a changed reference qualification', () => {
  const control = { ...reference, cases: [
    { file: 'packages/mermaid/src/diagrams/x/x.spec.ts', name: 'repeated title', status: 'reference-unqualified' },
    { file: 'packages/mermaid/src/diagrams/x/x.spec.ts', name: 'repeated title', status: 'passed' },
  ] }
  const swapped = { ...control, cases: [...control.cases].reverse() }
  const b = { ...candidate('b', 0, 0), cases: swapped.cases }
  expect(() => mergeFidelityRuns([run([control]), run([swapped, b])])).toThrow('reference callback order')
})

test('a partial re-run cannot swap qualification between repeated callback titles', () => {
  const control = { ...reference, cases: [
    { file: 'packages/mermaid/src/diagrams/x/x.spec.ts', name: 'repeated title', status: 'reference-unqualified' },
    { file: 'packages/mermaid/src/diagrams/x/x.spec.ts', name: 'repeated title', status: 'passed' },
  ] }
  const a = { ...candidate('a', 0, 0), cases: control.cases.map(c => ({ ...c, status: c.status === 'passed' ? 'failed' : c.status })) }
  const published = mergeFidelityRuns([run([control, a])])
  const swapped = { ...control, cases: [...control.cases].reverse() }
  expect(() => mergeIntoPublished(published, [run([swapped, { ...a, cases: swapped.cases }])])).toThrow('referenceOrdinalDigest')
})

test('a partial re-run replaces only its projects, and only against the published control', () => {
  const published = mergeFidelityRuns([run([reference, candidate('a', 1, 3), candidate('b', 1, 0)])])
  expect(published.referenceDigest).toMatch(/^[0-9a-f]{64}$/)
  expect(published.referenceOrdinalDigest).toMatch(/^[0-9a-f]{64}$/)
  const updated = mergeIntoPublished(published, [run([reference, candidate('a', 3, 1)], { collectedThrough: '2026-11-05T00:00:00Z' })])
  expect(updated.results.map((r: any) => [r.project, r.counts.passed])).toEqual([['mermaid-js/mermaid', 4], ['a', 3], ['b', 1]])
  expect(updated.partialReruns).toEqual([{ projects: ['a'], collectedThrough: '2026-11-05T00:00:00Z' }])
  expect(updated).not.toHaveProperty('coverage') // old numeric totals cannot reconstruct the new callback intersection
  const otherControl = { ...reference, cases: referenceCases.map((c, i) => i === 4 ? { ...c, status: 'upstream-skipped' } : c) }
  expect(() => mergeIntoPublished(published, [run([otherControl])])).toThrow('referenceDigest')
  const { referenceDigest: _, ...undigested } = published
  expect(() => mergeIntoPublished(undigested, [run([reference, candidate('a', 3, 1)])])).toThrow('records no control digest')
  const { referenceOrdinalDigest: _ordinal, ...unordered } = published
  expect(() => mergeIntoPublished(unordered, [run([reference, candidate('a', 3, 1)])])).toThrow('records no ordinal control digest')
})

test('shared parser claims are derived from assessed final rows, including separately collected peers', () => {
  const dart = { ...candidate('orestesgaolin/mermaid', 3, 1), version: '0.5.0' }
  // This identity is available even with only Flutter in --prepared. Prepared
  // Dart peers excluded by --projects must not decide the final relationship.
  const flutter = { ...candidate('pub:mermaid_flutter', 3, 1), version: '0.9.0', parserProject: dart.project, parserVersion: '0.5.0' }
  const own = mergeFidelityRuns([run([reference, flutter])])
  expect(own.results.find(row => row.project === flutter.project)).not.toHaveProperty('sharedParserWith')
  const combined = mergeFidelityRuns([run([reference, flutter]), run([reference, dart])])
  expect(combined.results.find(row => row.project === flutter.project)).toMatchObject({ sharedParserWith: dart.project, parserVersion: '0.5.0' })
  const outdated = mergeFidelityRuns([run([reference, { ...dart, version: '0.3.2' }, { ...flutter, sharedParserWith: dart.project }])])
  expect(outdated.results.find(row => row.project === flutter.project)).toMatchObject({ parserProject: dart.project, parserVersion: '0.5.0' })
  expect(outdated.results.find(row => row.project === flutter.project)).not.toHaveProperty('sharedParserWith')
  const unboundOwner = mergeFidelityRuns([run([reference, flutter, { ...candidate(dart.project, 0, 0), version: '0.5.0' }])])
  expect(unboundOwner.results.find(row => row.project === flutter.project)).not.toHaveProperty('sharedParserWith')
})

test('partial reruns recompute parser sharing for new and retained rows in either direction', () => {
  const dart = { ...candidate('orestesgaolin/mermaid', 3, 1), version: '0.5.0' }
  const flutter = { ...candidate('pub:mermaid_flutter', 3, 1), version: '0.9.0', parserProject: dart.project, parserVersion: '0.5.0' }
  const published = mergeFidelityRuns([run([reference, dart, flutter])])
  // Flutter-only prepared/selected, Dart measured earlier at the same version.
  const flutterOnly = mergeIntoPublished(published, [run([reference, flutter])])
  expect(flutterOnly.results.find((row: any) => row.project === flutter.project)).toHaveProperty('sharedParserWith', dart.project)
  // A Dart-only update must also revisit a retained Flutter row.
  const changedOwner = mergeIntoPublished(published, [run([reference, { ...dart, version: '0.3.2' }])])
  expect(changedOwner.results.find((row: any) => row.project === flutter.project)).not.toHaveProperty('sharedParserWith')
  const restoredOwner = mergeIntoPublished(changedOwner, [run([reference, dart])])
  expect(restoredOwner.results.find((row: any) => row.project === flutter.project)).toHaveProperty('sharedParserWith', dart.project)
  // An old same-parser flag from a run with an excluded prepared Dart peer
  // cannot override the actual older Dart row retained by this publication.
  const staleClaim = mergeIntoPublished(changedOwner, [run([reference, { ...flutter, sharedParserWith: dart.project }])])
  expect(staleClaim.results.find((row: any) => row.project === flutter.project)).not.toHaveProperty('sharedParserWith')
  const blockedOwner = mergeIntoPublished(published, [run([reference], { blocked: [{ project: dart.project, reason: 'parser unavailable' }] })])
  expect(blockedOwner.results.find((row: any) => row.project === flutter.project)).not.toHaveProperty('sharedParserWith')
  expect(published.results.find((row: any) => row.project === flutter.project)).toHaveProperty('sharedParserWith', dart.project)
})

test('shared gaps use file-local callback ordinals across file completion orders and repeated titles', () => {
  const control = { ...reference, cases: [
    { file: 'packages/mermaid/src/diagrams/x/x.spec.ts', name: 'same', status: 'passed' },
    { file: 'packages/mermaid/src/diagrams/x/x.spec.ts', name: 'same', status: 'passed' },
    { file: 'packages/parser/tests/y.test.ts', name: 'other', status: 'passed' },
  ] }
  const a = { ...candidate('a', 0, 0), cases: control.cases.map((c, index) => ({ ...c, status: index === 1 ? 'passed' : 'trident-blocked', reason: index === 0 ? 'Candidate test not collected' : 'Missing native field' })) }
  const reorder = (row: any) => ({ ...row, cases: [row.cases[2], row.cases[0], row.cases[1]] })
  const b = { ...a, project: 'b' }
  const merged = mergeFidelityRuns([run([control, a]), run([reorder(control), reorder(b)])])
  expect(merged.coverage).toEqual({ candidates: 2, commonUnassessedCallbacks: 2, commonUncollectedCallbacks: 1, additionalGapObservations: 0, perFile: [{ path: 'packages/mermaid/src/diagrams/x/x.spec.ts', unassessed: 1, uncollected: 1 }, { path: 'packages/parser/tests/y.test.ts', unassessed: 1, uncollected: 0 }] })
  const c = { ...a, project: 'c', cases: a.cases.map((callback, index) => index < 2 ? { ...callback, status: index === 0 ? 'passed' : 'trident-blocked' } : callback) }
  const differentOrdinal = mergeFidelityRuns([run([control, a, b, c])])
  expect(differentOrdinal.coverage).toMatchObject({ commonUnassessedCallbacks: 1, commonUncollectedCallbacks: 0, additionalGapObservations: 3 })
})
