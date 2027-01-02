import { expect, test } from 'bun:test'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { compareProfiles } from '../scripts/compare-profiles.ts'

test('port bridge and pinned inventory pass the standalone Node fixtures', () => {
  const path = join(import.meta.dir, '../ports/run.test.mjs')
  execFileSync(process.env.NODE_BIN ?? 'node', ['--test', path], { timeout: 20000, encoding: 'utf8' })
}, 25000)

test('recorded first-visit claims can be replayed from hashed per-input receipts', () => {
  const root = join(import.meta.dir, '../docs/evidence/2027-01-renderers')
  const profiles = ['pele', 'siren', 'agentic-mermaid', 'ondine'].map(name => join(root, name))
  const all = compareProfiles(profiles)
  expect(all.map(r => r.pairedAllRounds)).toEqual([644, 644, 524, 644])
  expect(all.every(r => r.common === 508 && !r.changedWithinPair)).toBe(true)
  const pair = compareProfiles(profiles.slice(0, 2))
  expect(pair[1]).toMatchObject({ common: 644, changedFromFirstProfile: 8 })
})

test('controlled cache modes preserve the common admitted SVGs', () => {
  const root = join(import.meta.dir, '../docs/evidence/2027-01-renderers')
  const modes = ['zonks-off', 'zonks-on'].map(name => join(root, name))
  const results = compareProfiles(modes)
  expect(results.map(r => r.cache)).toEqual(['off', 'on'])
  expect(results[1]).toMatchObject({ common: 658, changedWithinPair: 0, changedFromFirstProfile: 0 })
})
