import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { plannedBenchmarkVersion } from '../unified/benchmark-versions.ts'

const nodeAt = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8')).nodes.find((node: any) => node.id === 'AlexanderGrooff/mermaid-ascii')

test('mermaid-ascii default source pin agrees with its measured release and provided CLI artifact', () => {
  const node = nodeAt('../catalog/mermaid-community.json')
  const measured = nodeAt('../docs/evidence/benchmark-campaign-2026-11-29/catalog.json')
  expect(node.release).toEqual(measured.release)
  expect(node.release.commit).toBe(node.benchmark.cliRelease.revision)
  expect(plannedBenchmarkVersion(node)).toBe('1.6.2')
})
