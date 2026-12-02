import { expect, test } from 'bun:test'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { version } from '../package.json'

const root = join(import.meta.dir, '../results/release')
const read = (name: string) => JSON.parse(readFileSync(join(root, name), 'utf8'))
const receipt = read('collection.json')

test('the release receipt binds the actual version, numeric assets and replay evidence', () => {
  expect(receipt.version).toBe(version)
  expect(['prepared', 'published']).toContain(receipt.status)
  expect(createHash('sha256').update(JSON.stringify(read('catalog.json').nodes)).digest('hex')).toBe(receipt.versionFreeze.frozenNodesSha256)
  for (const name of ['catalog.json', 'images.json', 'terminal.json', 'native-png.json', 'report.json', 'drawing-correctness.json', 'mermaid-fidelity.json']) expect(receipt.files[name]).toBeDefined()
  for (const [name, identity] of Object.entries(receipt.files) as [string, { sha256: string; bytes: number }][]) {
    const bytes = readFileSync(join(root, name))
    expect(bytes.length, name).toBe(identity.bytes)
    expect(createHash('sha256').update(bytes).digest('hex'), name).toBe(identity.sha256)
  }
  const drawing = read('drawing-correctness.json')
  for (const evidence of [drawing.collection.captureArchive, drawing.obligationEvidence]) expect(receipt.files[evidence.path].sha256).toBe(evidence.sha256)
})

test('every ranked artifact matches its frozen public operand rather than an experimental replacement', () => {
  interface PublicArtifact { project: string; version: string; candidate: boolean }
  const artifacts = new Map<string, PublicArtifact>(receipt.artifacts.map((artifact: PublicArtifact) => [artifact.project, artifact]))
  expect(artifacts.size).toBe(receipt.artifacts.length)
  const measured = new Set<string>()
  const rows: { project: string; version: string }[] = ['images.json', 'terminal.json'].flatMap(file => read(file).runs).concat(read('drawing-correctness.json').results, read('mermaid-fidelity.json').results)
  for (const row of rows) {
    measured.add(row.project)
    const artifact = artifacts.get(row.project)
    if (!artifact) throw Error('No frozen public operand for measured project ' + row.project)
    expect(artifact.candidate, row.project).toBe(false)
    expect(row.version, row.project).toBe(artifact.version)
  }
  expect([...measured].sort()).toEqual([...artifacts.keys()].sort())
})
