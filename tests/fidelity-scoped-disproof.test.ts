import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { assessmentConfirmations, confirmedAbsence } from '../unified/mermaid-fidelity/verification.ts'

const project = 'fixture/parser', reason = 'fixture parser keeps no native order', other = 'fixture parser keeps no actor properties'
const revision = 'a'.repeat(40), artifact = { version: '2.0.0', revision }
const historical = { protocol: 'fidelity-model-concept-review-v1', concepts: [{ verdict: 'confirmed', projects: { [project]: { [reason]: 1, [other]: 1 } } }] }
const scoped = (verdict: string) => ({ protocol: 'fidelity-model-concept-review-v2', artifacts: [{ project, ...artifact }], concepts: [{ verdict, projects: { [project]: { [reason]: 1 } } }] })

test('current diagnostic and implicit-wrap retractions also apply to older reviewed source artifacts', () => {
  const evidence = join(import.meta.dir, '../docs/evidence')
  const correction = JSON.parse(readFileSync(join(evidence, 'fidelity-model-concept-disproof-2026-11-30-agentic-consistency.json'), 'utf8'))
  const reasons = correction.concepts.flatMap((concept: any) => Object.keys(concept.projects['adewale/agentic-mermaid']))
  const previous = { protocol: 'fidelity-model-concept-review-v1', concepts: [{ verdict: 'confirmed', projects: { 'adewale/agentic-mermaid': Object.fromEntries(reasons.map((reason: string) => [reason, 1])) } }] }
  for (const files of [[previous, correction], [correction, previous]]) {
    const reviews = assessmentConfirmations(files)
    for (const reason of reasons) {
      for (const artifact of correction.artifacts) expect(reviews.confirmed('adewale/agentic-mermaid', reason, artifact)).toBe(false)
      expect(reviews.confirmed('adewale/agentic-mermaid', reason, { version: '0.5.6' })).toBe(true)
      expect(reviews.confirmed('adewale/agentic-mermaid', reason, { version: '0.5.7', revision: 'f'.repeat(40) })).toBe(true)
    }
  }
})

test('artifact-scoped disproof overrides global and scoped confirmations in either file order', () => {
  for (const files of [[historical, scoped('confirmed'), scoped('disproved')], [scoped('disproved'), scoped('confirmed'), historical]]) {
    const reviews = assessmentConfirmations(files)
    expect(reviews.confirmed(project, reason, artifact)).toBe(false)
    expect(reviews.confirmed(project, other, artifact)).toBe(true)
    expect(reviews.confirmed(project, reason, { version: '1.0.0' })).toBe(true)
    expect(reviews.confirmed(project, reason, { version: artifact.version, revision: 'b'.repeat(40) })).toBe(true)
    expect(reviews.confirmed(project, reason, { version: '3.0.0', revision })).toBe(true)
    expect(reviews.confirmed(project, reason)).toBe(true)
    const row = { status: 'unsupported', unsupportedKind: 'assessment', reason }
    expect(confirmedAbsence(project, row, reviews, artifact)).toBe(false)
    expect(confirmedAbsence(project, row, reviews, { version: '1.0.0' })).toBe(true)
  }
})

test('historical unscoped disproof does not retroactively revoke other artifacts', () => {
  const reviews = assessmentConfirmations([historical, { protocol: 'fidelity-model-concept-review-v1', concepts: scoped('disproved').concepts }])
  expect(reviews.confirmed(project, reason, artifact)).toBe(true)
})

test('a disproof also overrides another concept within the same scoped review', () => {
  const review = { ...scoped('confirmed'), concepts: [...scoped('confirmed').concepts, ...scoped('disproved').concepts] }
  expect(assessmentConfirmations([historical, review]).confirmed(project, reason, artifact)).toBe(false)
})

test('malformed or unrelated artifact scopes cannot silently establish a disproof', () => {
  for (const artifacts of [undefined, [], [null], [{}], [{ project, version: '', revision }], [{ project: '', ...artifact }], [{ project, version: artifact.version }], [{ project, version: artifact.version, revision: null }], [{ project, version: artifact.version, revision: 'short' }], [{ project, version: artifact.version, revision: 123 }], [{ project: 'other/project', ...artifact }]]) {
    expect(() => assessmentConfirmations([{ ...scoped('disproved'), artifacts }])).toThrow()
  }
})

test('disproof-only explicit null revision vetoes only that unrevisioned release and cannot grant confirmations', () => {
  const veto = { ...scoped('disproved'), protocol: 'fidelity-model-concept-disproof-v1', artifacts: [{ project, version: '1.0.0', revision: null }] }
  for (const files of [[historical, veto], [veto, historical]]) {
    const reviews = assessmentConfirmations(files)
    expect(reviews.confirmed(project, reason, { version: '1.0.0' })).toBe(false)
    expect(reviews.confirmed(project, reason, { version: '1.0.0', revision })).toBe(true)
    expect(reviews.confirmed(project, reason, { version: '0.9.0' })).toBe(true)
    expect(reviews.confirmed(project, other, { version: '1.0.0' })).toBe(true)
    expect(reviews.confirmed(project, reason)).toBe(true)
  }
  expect(assessmentConfirmations([veto]).confirmed(project, other, { version: '1.0.0' })).toBe(false)
  expect(() => assessmentConfirmations([{ ...veto, artifacts: [{ project, version: '1.0.0' }] }])).toThrow()
  expect(() => assessmentConfirmations([{ ...veto, concepts: scoped('confirmed').concepts }])).toThrow('only revoke')
  expect(() => assessmentConfirmations([{ ...veto, concepts: [] }])).toThrow('only revoke')
})

test('actual public-observer retractions are limited to the two reviewed Agentic artifacts', () => {
  const evidence = join(import.meta.dir, '../docs/evidence')
  const review = JSON.parse(readFileSync(join(evidence, 'fidelity-model-concept-disproof-2026-11-29-agentic-head.json'), 'utf8'))
  const legacy = { protocol: 'fidelity-model-concept-review-v1', concepts: review.concepts.map((concept: any) => ({ ...concept, verdict: 'confirmed' })) }
  for (const files of [[legacy, review], [review, legacy]]) {
    const reviews = assessmentConfirmations(files)
    for (const concept of review.concepts) for (const [project, reasons] of Object.entries(concept.projects)) for (const reason of Object.keys(reasons as object)) {
      for (const artifact of review.artifacts) expect(reviews.confirmed(project, reason, artifact)).toBe(false)
      expect(reviews.confirmed(project, reason, { version: '0.5.6' })).toBe(true)
    }
    expect(reviews.confirmed('adewale/agentic-mermaid', 'Agentic Radar structured observations retain distinct keyed values but omit duplicate keyed-entry occurrences', review.artifacts[0])).toBe(false)
  }
  const realReviews = ['fidelity-model-concept-review-2026-11-14.json', 'fidelity-model-concept-review-2026-11-15.json', 'fidelity-model-concept-review-2026-11-29.json', 'fidelity-model-concept-review-2026-11-29-agentic-head.json'].map(file => JSON.parse(readFileSync(join(evidence, file), 'utf8')))
  const actual = assessmentConfirmations([...realReviews, review])
  for (const reason of [
    'agentic-mermaid merges radar option defaults, so the written options are not kept',
    "agentic-mermaid keeps a class's style statements, its class and the classDefs apart, not the styles list Mermaid merges from them in statement order",
  ]) {
    expect(actual.confirmed('adewale/agentic-mermaid', reason, review.artifacts[0])).toBe(false)
    expect(actual.confirmed('adewale/agentic-mermaid', reason, { version: '0.5.6' })).toBe(true)
  }
  expect(actual.confirmed('adewale/agentic-mermaid', 'Agentic AgentflowBody does not retain a diagnostic list', review.artifacts[0])).toBe(true)
})

test('actual stable disproof revokes only independently observed reasons on the unrevisioned release', () => {
  const evidence = join(import.meta.dir, '../docs/evidence')
  const stable = JSON.parse(readFileSync(join(evidence, 'fidelity-model-concept-disproof-2026-11-29-agentic-stable.json'), 'utf8'))
  const historical = JSON.parse(readFileSync(join(evidence, 'fidelity-model-concept-review-2026-11-14.json'), 'utf8'))
  const reason = 'agentic-mermaid merges radar option defaults, so the written options are not kept'
  const unrelated = 'agentic-mermaid stores a commit without type: as NORMAL'
  for (const files of [[historical, stable], [stable, historical]]) {
    const reviews = assessmentConfirmations(files)
    expect(reviews.confirmed('adewale/agentic-mermaid', reason, { version: '0.5.6' })).toBe(false)
    expect(reviews.confirmed('adewale/agentic-mermaid', reason, { version: '0.5.6', revision })).toBe(true)
    expect(reviews.confirmed('adewale/agentic-mermaid', reason, { version: '0.5.5' })).toBe(true)
    expect(reviews.confirmed('adewale/agentic-mermaid', unrelated, { version: '0.5.6' })).toBe(true)
  }
})
