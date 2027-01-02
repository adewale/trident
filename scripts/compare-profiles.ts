/** Read-only paired comparison. Never compare the sum over different successful inputs. */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { gunzipSync } from 'node:zlib'

type Visit = { ms: number; digest?: string }
type Row = { sourceHash: string; family: string; first: Visit; repeat: Visit }
const median = (values: number[]) => {
  const sorted = values.sort((a, b) => a - b)
  return sorted.length ? (sorted[Math.floor((sorted.length - 1) / 2)]! + sorted[Math.floor(sorted.length / 2)]!) / 2 : null
}

export function compareProfiles(paths: string[]) {
  if (!paths.length) throw Error('Use bun scripts/compare-profiles.ts PROFILE_DIR ...')
  const profiles = paths.map(dir => {
    const report = JSON.parse(readFileSync(join(dir, 'results.json'), 'utf8'))
    if (report.schema !== 'trident-svg-revisit-v1' || report.rounds.length !== 3) throw Error('Expected three complete SVG profile rounds')
    const samples: Map<string, Row>[] = report.rounds.map((round: any, index: number) => {
      const bytes = readFileSync(join(dir, 'round-' + (index + 1) + '.json.gz'))
      if (createHash('sha256').update(bytes).digest('hex') !== round.sha256) throw Error('Profile data changed')
      const rows: Row[] = JSON.parse(gunzipSync(bytes).toString())
      const bySource = new Map(rows.map(row => [row.sourceHash, row]))
      if (!rows.length || rows.length !== report.distinct || bySource.size !== rows.length) throw Error('Incomplete or duplicated profile sources')
      return bySource
    })
    return { report, samples }
  })
  const first = profiles[0]!
  const all = profiles.flatMap(p => p.samples)
  const hashes = [...all[0]!.keys()]
  if (profiles.some(p => p.report.corpus !== first.report.corpus || p.report.boundary !== first.report.boundary) || all.some(rows => rows.size !== hashes.length || hashes.some(h => !rows.has(h)))) throw Error('Different corpus, sources or timing boundary')
  const paired = (r: Row) => !!r.first.digest && !!r.repeat.digest
  const common = hashes.filter(h => all.every(rows => paired(rows.get(h)!)))
  if (!common.length) throw Error('No shared successful pairs')
  return profiles.map(({ report, samples }) => {
    const phase = (key: 'first' | 'repeat') => {
      const clocks = samples.map(rows => common.map(h => rows.get(h)![key].ms))
      if (clocks.flat().some(ms => !Number.isFinite(ms) || ms < 0)) throw Error('Invalid profile timing')
      return { medianTotalMs: median(clocks.map(times => times.reduce((s, n) => s + n, 0))), medianCallMs: median(clocks.flat()) }
    }
    const admitted = hashes.filter(h => samples.every(r => paired(r.get(h)!)))
    const missingByFamily: Record<string, number> = Object.create(null)
    for (const h of hashes)
      if (!samples.every(r => paired(r.get(h)!))) {
        const family = samples[0]!.get(h)!.family
        missingByFamily[family] = (missingByFamily[family] ?? 0) + 1
      }
    const differences = common.filter(h => samples.some((s, i) => s.get(h)!.first.digest !== first.samples[i]!.get(h)!.first.digest))
    return {
      project: report.project,
      version: report.version,
      cache: report.cache,
      elapsedMs: report.elapsedMs,
      distinct: hashes.length,
      pairedAllRounds: admitted.length,
      common: common.length,
      first: phase('first'),
      repeat: phase('repeat'),
      changedWithinPair: admitted.filter(h => samples.some(s => s.get(h)!.first.digest !== s.get(h)!.repeat.digest)).length,
      changedFromFirstProfile: differences.length,
      missingByFamily,
    }
  })
}
if (import.meta.main) console.log(JSON.stringify(compareProfiles(process.argv.slice(2)), null, 2))
