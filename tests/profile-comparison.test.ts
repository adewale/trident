import { expect, test } from 'bun:test'
import { createHash } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { join } from 'node:path'
import { compareProfiles } from '../scripts/compare-profiles.ts'
import { useTempDirs } from './helpers/temp-dir.ts'

const temp = useTempDirs('trident-revisit-')
test('match on distinct inputs across every round, exclude one-sided successes, verify retained data', () => {
  const root = temp.dir()
  const profile = (project: string, second: string) => {
    const dir = join(root, project)
    mkdirSync(dir)
    const rounds = [1, 2, 3].map(round => {
      const first = { ms: round, digest: 'v1' }
      const repeat = { ms: round / 2, digest: 'v1' }
      const rows = [
        { sourceHash: 'a', family: 'flow', first, repeat },
        { sourceHash: second, family: 'sequence', first, repeat: round === 2 && project === 'b' ? { ms: 0, error: 'failed' } : repeat },
      ]
      const packed = gzipSync(JSON.stringify(round === 2 ? rows.reverse() : rows))
      writeFileSync(join(dir, 'round-' + round + '.json.gz'), packed)
      return { sha256: createHash('sha256').update(packed).digest('hex') }
    })
    writeFileSync(join(dir, 'results.json'), JSON.stringify({ project, schema: 'trident-svg-revisit-v1', corpus: 'same', boundary: 'node', distinct: 2, rounds }))
    return dir
  }
  const a = profile('a', 'b'),
    b = profile('b', 'b')
  const result = compareProfiles([a, b])
  expect(result[0]).toMatchObject({ pairedAllRounds: 2, common: 1, first: { medianTotalMs: 2 }, repeat: { medianTotalMs: 1 } })
  expect(result[1]).toMatchObject({ pairedAllRounds: 1, common: 1, missingByFamily: { sequence: 1 } })
  expect(() => compareProfiles([a, profile('c', 'c')])).toThrow('Different corpus')
  writeFileSync(join(b, 'round-1.json.gz'), 'changed')
  expect(() => compareProfiles([a, b])).toThrow('Profile data changed')
})
