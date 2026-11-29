/** Evidence that turns an unsupported verdict into a known nonpass under Fidelity scoring
 * v3 (scoring.ts). Without evidence a verdict stays unassessed.
 *
 * - A native refusal (outcome-kinds.ts `native-unsupported`) is the candidate's own code
 *   saying it does not recognise or model the diagram. It is verified when Mermaid
 *   recognises every source the candidate refused in that callback as a diagram: the
 *   pinned oracle's parse accepts it, or Mermaid's own detector (`mermaid.detectType`)
 *   classifies it even though Mermaid then rejects its content. Either way the candidate
 *   did not recognise what Mermaid recognises; a test that expects Mermaid to reject the
 *   content cannot be satisfied by a candidate that never got as far as the content. A
 *   source Mermaid's detector does not recognise either (a fragment, text that is no
 *   diagram) is not evidence against the candidate. Verification files written before
 *   the detector was recorded (v1) verify accepted sources only.
 * - A capability assessment is confirmed when a recorded review confirmed every reason
 *   it gives: a model concept by its exact reason for that project
 *   (docs/evidence/fidelity-model-concept-review-*.json), any other basis by basis and
 *   project (docs/evidence/fidelity-capability-review-*.json). */
import { createHash } from 'node:crypto'
import { assessmentBasis, outcomeKind } from './outcome-kinds.ts'

export const REFUSAL_VERIFICATION_PROTOCOL = 'fidelity-refusal-verification-v2'
const READABLE_REFUSAL_PROTOCOLS = ['fidelity-refusal-verification-v1', REFUSAL_VERIFICATION_PROTOCOL]
export const sourceDigest = (source: string) => createHash('sha256').update(source).digest('hex')

export interface OracleVerdict { accepted: boolean; diagramType?: string; error?: string; detectedType?: string | null }
export interface RefusalVerification { protocol: string; oracle: Record<string, string>; verdicts: Record<string, OracleVerdict> }

export function checkRefusalVerification(value: any): RefusalVerification {
  if (!READABLE_REFUSAL_PROTOCOLS.includes(value?.protocol) || !value.verdicts || typeof value.verdicts !== 'object') throw Error('Not a Fidelity refusal verification file')
  return value
}

/** Whether Mermaid recognises a refused source as a diagram: its parse accepts it, or its detector classifies it. */
export const mermaidRecognises = (verdict: OracleVerdict | undefined) => verdict?.accepted === true || (typeof verdict?.detectedType === 'string' && verdict.detectedType.length > 0)

/** Whether a case row is a native refusal of a source Mermaid recognises as a diagram. */
export function verifiedRefusal(row: { status: string; reason?: unknown; unsupportedKind?: any; refusedSources?: string[] }, verification: RefusalVerification | undefined) {
  if (!verification || outcomeKind(row) !== 'native-unsupported' || !row.refusedSources?.length) return false
  return row.refusedSources.every(source => mermaidRecognises(verification.verdicts[sourceDigest(source)]))
}

/** A callback's distinct unsupported verdicts. Case rows carry them as an array; rows
 * collected before that carry only the reason, the verdicts joined with '; '. A verdict's
 * own wording can contain '; ', so such a reason is read as one verdict, repeated or not.
 * In the 14 November runs no callback has two distinct assessment verdicts (their audits
 * record each verdict separately), so this reading loses nothing there. */
export function unsupportedVerdicts(row: { reason?: unknown; unsupportedVerdicts?: string[] }) {
  if (Array.isArray(row.unsupportedVerdicts)) return [...new Set(row.unsupportedVerdicts)]
  const reason = String(row.reason ?? '').trim()
  if (!reason) return []
  for (let end = reason.indexOf('; '); end >= 0; end = reason.indexOf('; ', end + 2)) {
    const verdict = reason.slice(0, end), repeats = (reason.length + 2) / (verdict.length + 2)
    if (Number.isInteger(repeats) && Array(repeats).fill(verdict).join('; ') === reason) return [verdict]
  }
  return [reason]
}

export interface AssessmentArtifact { version: string; revision?: string }
export interface AssessmentConfirmations { confirmed(project: string, reason: string, artifact?: AssessmentArtifact): boolean; files: number }
interface DisproofArtifact { version: string; revision: string | null }

/** Confirmations from capability and model-concept review files. A scoped `disproved`
 * vetoes the exact artifact's historical/global or scoped confirmation, independently
 * of file order. Historical unscoped disproofs do not revoke other artifacts. */
/** Reasons as review files record them: the merged result's reason tables, which the
 * model-concept review was drawn from, replace every number with N ("per CN element" for
 * the verdict "per C4 element"), so reasons are compared in that form. */
const reasonKey = (reason: string) => reason.replace(/\d+/g, 'N')

export function assessmentConfirmations(reviews: readonly any[]): AssessmentConfirmations {
  const byBasis = new Set<string>(), byReason = new Set<string>()
  const scopedReasons = new Map<string, AssessmentArtifact[]>(), scopedDisproofs = new Map<string, DisproofArtifact[]>()
  for (const review of reviews) {
    const disproofOnly = review?.protocol === 'fidelity-model-concept-disproof-v1'
    if (review?.protocol === 'fidelity-model-concept-review-v1' || review?.protocol === 'fidelity-model-concept-review-v2' || disproofOnly) {
      const scoped = review.protocol === 'fidelity-model-concept-review-v2' || disproofOnly
      if (scoped && (!Array.isArray(review.artifacts) || !review.artifacts.length || review.artifacts.some((artifact: any) => !artifact || typeof artifact !== 'object' || Array.isArray(artifact) || typeof artifact.project !== 'string' || !artifact.project.trim() || typeof artifact.version !== 'string' || !artifact.version.trim() || !(disproofOnly && artifact.revision === null) && (typeof artifact.revision !== 'string' || !/^[a-f0-9]{40}$/.test(artifact.revision))))) throw Error('A revision-scoped model review requires explicit artifact identities')
      if (disproofOnly && (!Array.isArray(review.concepts) || !review.concepts.length || review.concepts.some((concept: any) => concept?.verdict !== 'disproved'))) throw Error('A scoped disproof file can only revoke confirmations')
      for (const concept of review.concepts ?? [])
        if ((concept.verdict === 'confirmed' || scoped && concept.verdict === 'disproved') && !concept.supersededBy) for (const [project, reasons] of Object.entries(concept.projects ?? {})) for (const reason of Object.keys(reasons as object)) {
          const key = project + '\u0000' + reasonKey(reason)
          if (scoped) {
            const artifacts = review.artifacts.filter((artifact: any) => artifact.project === project)
            if (!artifacts.length) throw Error('Model review has no artifact identity for ' + project)
            if (concept.verdict === 'disproved') scopedDisproofs.set(key, [...(scopedDisproofs.get(key) ?? []), ...artifacts])
            else scopedReasons.set(key, [...(scopedReasons.get(key) ?? []), ...artifacts])
          } else byReason.add(key)
        }
    } else if (Array.isArray(review?.assessments)) {
      for (const entry of review.assessments)
        if (entry.verdict === 'confirmed' && entry.basis !== 'model-concept' && Array.isArray(entry.projects)) for (const project of entry.projects) byBasis.add(entry.basis + '\u0000' + project)
    } else throw Error('Not a Fidelity capability or model-concept review file')
  }
  return {
    files: reviews.length,
    confirmed(project, reason, artifact) {
      const basis = assessmentBasis(reason)
      const key = project + '\u0000' + reasonKey(reason)
      if (artifact && (scopedDisproofs.get(key) ?? []).some(reviewed => reviewed.version === artifact.version && (reviewed.revision === null ? artifact.revision === undefined : reviewed.revision === artifact.revision))) return false
      return basis === 'model-concept' ? byReason.has(key) || !!artifact && (scopedReasons.get(key) ?? []).some(reviewed => reviewed.version === artifact.version && reviewed.revision === artifact.revision) : byBasis.has(basis + '\u0000' + project)
    },
  }
}

/** Whether a case row is a capability assessment whose every reason a review confirmed. */
export function confirmedAbsence(project: string, row: { status: string; reason?: unknown; unsupportedKind?: any; unsupportedVerdicts?: string[] }, confirmations: AssessmentConfirmations | undefined, artifact?: AssessmentArtifact) {
  if (!confirmations || outcomeKind(row) !== 'capability-assessment') return false
  const verdicts = unsupportedVerdicts(row)
  return verdicts.length > 0 && verdicts.every(reason => confirmations.confirmed(project, reason, artifact))
}
