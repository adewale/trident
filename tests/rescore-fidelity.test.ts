import { expect, test } from 'bun:test'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { rescoreFidelityRun } from '../scripts/rescore-fidelity.ts'
import { useTempDirs } from './helpers/temp-dir.ts'

const temporary = useTempDirs('trident-rescore-fidelity-')
const project = 'adewale/agentic-mermaid', revision = '927b907d79325d8db5b6b892f51fd7b3fd7c94d6', archive = '98a0cc422976e479c25010ac3ebfe8b1c08a70ac26470050c6a6f92f8ce984bb'

function recordedFixture(archiveSha256?: string, version = '0.5.7') {
  const run = temporary.dir(), upstream = '/retained/upstream', file = upstream + '/packages/parser/tests/pie.test.ts'
  const control = { testResults: [{ name: file, assertionResults: ['passes', 'fails'].map(fullName => ({ fullName, status: 'passed' })) }] }
  const candidate = { testResults: [{ name: file, assertionResults: [{ fullName: 'passes', status: 'passed' }, { fullName: 'fails', status: 'failed', failureMessages: ['AssertionError: expected 1 to be 2'] }] }] }
  for (const [id, native] of [['mermaid-js/mermaid', control], [project, candidate]] as const) {
    const directory = join(run, encodeURIComponent(id)); mkdirSync(directory)
    // Jobs carry the identity the original collector verified. Offline rescoring
    // need not reacquire archives or execute a package to classify saved evidence.
    const artifact = { revision, ...(archiveSha256 === undefined ? {} : { candidate: { sha256: archiveSha256, tarball: '/unavailable/historical/candidate.tgz' } }) }
    writeFileSync(join(directory, 'job.json'), JSON.stringify({ upstream, target: { project: id, ...(id === project ? { peer: { artifact } } : {}) } }))
    writeFileSync(join(directory, 'vitest.json'), JSON.stringify(native))
    writeFileSync(join(directory, 'audit.jsonl'), ['passes', 'fails'].map((fullName, index) => JSON.stringify({ file, index, fullName, gaps: [], calls: 1, unsupported: [], faults: [], ...(id === 'mermaid-js/mermaid' ? { protocol: 'pinned-source-control-v1' } : {}) })).join('\n') + '\n')
  }
  writeFileSync(join(run, 'results.json'), JSON.stringify({ results: [{ project: 'mermaid-js/mermaid', version: '12.3.0' }, { project, version, revision }] }))
  return { run, directory: join(run, encodeURIComponent(project)) }
}

test('offline rescoring preserves observed passes and failures for the recorded reviewed candidate archive', () => {
  const fixture = recordedFixture(archive)
  const retained = ['job.json', 'vitest.json', 'audit.jsonl'].map(file => [file, readFileSync(join(fixture.directory, file), 'utf8')] as const)
  rescoreFidelityRun(fixture.run)
  const row = JSON.parse(readFileSync(join(fixture.run, 'results.json'), 'utf8')).results.find((row: any) => row.project === project)
  expect(row.cases.map((row: any) => row.status)).toEqual(['passed', 'failed'])
  expect(row.scored).toEqual({ passed: 1, failed: 1, unsupported: 0, 'trident-blocked': 0 })
  for (const [file, original] of retained) expect(readFileSync(join(fixture.directory, file), 'utf8')).toBe(original)
})

test('offline candidate archive identity cannot be missing, changed, or inherited from a stable version label', () => {
  for (const [candidateArchive, version] of [[undefined, '0.5.7'], ['b'.repeat(64), '0.5.7'], ['b'.repeat(64), '0.5.6']] as const) {
    const fixture = recordedFixture(candidateArchive, version)
    rescoreFidelityRun(fixture.run)
    const row = JSON.parse(readFileSync(join(fixture.run, 'results.json'), 'utf8')).results.find((row: any) => row.project === project)
    expect(row.cases.map((row: any) => row.status)).toEqual(['trident-blocked', 'trident-blocked'])
    expect(row.cases.every((row: any) => row.reason.includes('archive'))).toBe(true)
  }
  const registry = recordedFixture(undefined, '0.5.6')
  rescoreFidelityRun(registry.run)
  const row = JSON.parse(readFileSync(join(registry.run, 'results.json'), 'utf8')).results.find((row: any) => row.project === project)
  expect(row.cases.map((row: any) => row.status)).toEqual(['passed', 'failed'])
})
