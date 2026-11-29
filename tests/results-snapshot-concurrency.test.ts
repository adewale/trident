import { expect, test } from 'bun:test'
import { existsSync, mkdirSync, readdirSync, symlinkSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import { currentBenchmarkResultFiles, threeBenchmarkReport } from '../unified/three-benchmark-report.ts'
import { writeSnapshot } from '../unified/results-snapshot.ts'
import { useTempDirs } from './helpers/temp-dir.ts'

const temporary = useTempDirs('snapshot-concurrency-')
function fixture() {
  const root = temporary.dir()
  const runs = (format: string) => [1, 2, 3].flatMap(run => ['a', 'b'].map((project, index) => ({ project, version: '1', format, run, boundary: 'fixture public API', attempted: 10, completed: 10 - index, failed: index, timeouts: 0, totalMs: 100 + index })))
  const common = { blocked: [], state: 'complete', corpus: { commit: 'fixed', occurrences: 10 }, method: { admission: 'fixture' } }
  const davebench = threeBenchmarkReport({ ...common, runs: [...runs('svg'), ...runs('png')] }, { ...common, runs: runs('terminal') })
  const drawing = { state: 'complete', corpus: { cases: 2 }, totals: { correct: 2, unknown: 2 }, blocked: [], results: ['a', 'b'].map(project => ({ project, version: '1', format: 'svg', counts: { correct: 1, incorrect: 0, 'renderer-failure': 0, 'invalid-format': 0, unknown: 1, unrun: 0 } })) }
  const fidelity = { referenceQualifiedCallbacks: 2, expandedCallbacks: 2, selectedFiles: 1, results: ['a', 'b', 'mermaid-js/mermaid'].map(project => ({ project, version: '1', counts: { passed: 2, failed: 0, unsupported: 0, 'trident-blocked': 0, 'reference-unqualified': 0, 'upstream-skipped': 0 } })), blocked: [] }
  const catalog = { nodes: ['a', 'b', 'mermaid-js/mermaid'].map(id => ({ id, benchmark: { version: '1', outputs: ['svg'] } })) }
  ;[davebench, drawing, fidelity, catalog].forEach((data, index) => { const file = join(root, currentBenchmarkResultFiles[index]!); mkdirSync(join(file, '..'), { recursive: true }); writeFileSync(file, JSON.stringify(data)) })
  writeFileSync(join(root, 'README.md'), 'Original prose.\n<!-- fact:drawing-correct -->0<!-- /fact -->\n')
  writeSnapshot(root)
  return root
}

function run(root: string, mode: string, peerRoot = root) {
  const driver = resolve(import.meta.dir, 'fixtures/results-snapshot-race-driver.mjs')
  const result = spawnSync(process.execPath, [driver, 'run', root, mode, peerRoot], { encoding: 'utf8', timeout: 20_000 })
  expect(result.status, result.stderr).toBe(0)
  return JSON.parse(result.stdout)
}

test('snapshot replacement detects a separate editor save immediately before committing a fact document', () => {
  const root = fixture(), result = run(root, 'edit')
  expect(result.error).toContain('changed during results snapshot')
  expect(result.error).toContain('README.md')
  expect(result.editorPhase).toBe('temporary prepared')
  expect(result.document).toContain('Edited prose.')
  expect(result.recoveryError).toBeUndefined()
  expect(result.recoveredDocument).toContain('Edited prose.')
  expect(readdirSync(root).filter(file => file.includes('.pending-'))).toEqual([])
})

test('snapshot conflict detection preserves a separately deleted fact document', () => {
  const root = fixture(), result = run(root, 'delete')
  expect(result.error).toContain('changed during results snapshot')
  expect(result.editorPhase).toBe('temporary prepared')
  expect(result.document).toBeUndefined()
  expect(result.recoveryError).toBeUndefined()
  expect(existsSync(join(root, 'README.md'))).toBe(false)
})

for (const mode of ['write', 'check', 'alias', 'temp']) test(`snapshot ownership excludes a concurrent ${mode} generation before publication`, () => {
  const root = fixture()
  let peerRoot = root
  if (mode === 'alias') { peerRoot = join(temporary.dir(), 'alias'); symlinkSync(root, peerRoot, 'dir') }
  const result = run(root, mode, peerRoot)
  expect(result.error).toBeUndefined()
  expect(result.peer.completed).toBe(false)
  expect(result.peer.error).toContain('Operation already owned or interrupted')
  expect(result.recoveryError).toBeUndefined()
})

test('a changed benchmark input aborts generation and a subsequent stable retry recovers', () => {
  const result = run(fixture(), 'input')
  expect(result.error).toContain('changed during results snapshot')
  expect(result.error).toContain('drawing-correctness.json')
  expect(result.recoveryError).toBeUndefined()
  expect(result.recoveredDocument).toContain('<!-- fact:drawing-correct -->3<!-- /fact -->')
})

test('the reproduced mixed-generation schedule cannot complete either overlapping generation against changed inputs', () => {
  const result = run(fixture(), 'mixed')
  expect(result.peer.completed).toBe(false)
  expect(result.peer.error).toContain('Operation already owned or interrupted')
  expect(result.error).toContain('changed during results snapshot')
  expect(result.recoveryError).toBeUndefined()
  expect(result.recoveredDocument).toContain('<!-- fact:drawing-correct -->3<!-- /fact -->')
})
