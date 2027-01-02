import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { gzipSync } from 'node:zlib'
import { assertBenchmarkExecutionAllowed } from '../ci-policy.ts'
import { verifyBenchmarkArtifact } from './benchmark-versions.ts'
import type { PreparedCommunity } from './community-types.ts'
import { davebenchInputs, davebenchFamily } from './davebench-inputs.ts'
import { davebenchSvgValidity } from './davebench-validity.ts'
import { portIdentity, svgSession } from './port-session.ts'
import { atomicWrite, reserveResultDirectory, timingSession } from './result-storage.ts'
import { tridentDirectory } from './trident-paths.ts'

const usage = 'profile:svg (--port BUILD_DIR | --prepared FILE --project ID) --out FRESH_DIR [--upstream CHECKOUT] [--limit N] [--cache off|on (Zonks session only)]'
const hash = (s: string) => createHash('sha256').update(s).digest('hex')
type Sample = { ms: number; digest?: string; error?: string }
type Row = { id: string; family: string; sourceHash: string; first: Sample; repeat: Sample }
export const uniqueSources = <T extends { source: string }>(cases: T[]) => {
  const seen = new Set<string>()
  return cases.filter(({ source }) => !seen.has(source) && seen.add(source))
}
export function pairedSummary(rows: Row[]) {
  const matched = rows.filter(row => row.first.digest && row.repeat.digest)
  const total = (key: 'first' | 'repeat') => (matched.length ? matched.reduce((sum, row) => sum + row[key].ms, 0) : null)
  return { attempted: rows.length, paired: matched.length, firstMs: total('first'), repeatMs: total('repeat'), changedBytes: matched.filter(row => row.first.digest !== row.repeat.digest).length, changedAdmission: rows.filter(row => Boolean(row.first.digest) !== Boolean(row.repeat.digest)).length }
}
export async function main(args = process.argv.slice(2)) {
  if (args.includes('--help')) {
    console.log(usage)
    return
  }
  assertBenchmarkExecutionAllowed(process.env, { mermaidOracle: false })
  const { values: v } = parseArgs({ args, options: { cache: { type: 'string' }, prepared: { type: 'string' }, project: { type: 'string' }, port: { type: 'string' }, upstream: { type: 'string' }, out: { type: 'string' }, limit: { type: 'string' } } })
  if (!v.out || (v.port ? v.prepared || v.project : !v.prepared || !v.project) || (v.limit !== undefined && !/^[1-9]\d*$/.test(v.limit))) throw Error(usage)
  const out = resolve(v.out),
    port = v.port && resolve(v.port)
  let peer: PreparedCommunity | undefined
  if (!port) {
    const peers: PreparedCommunity[] = JSON.parse(readFileSync(v.prepared!, 'utf8'))
    const found = peers.filter(p => p.node.id === v.project)
    if (found.length !== 1 || !found[0]?.artifact) throw Error('Select one prepared public Node artifact')
    peer = found[0]
    verifyBenchmarkArtifact(peer, peer.node)
  }
  if (v.cache !== undefined && (peer?.node.benchmark?.package !== '@zonks/wasm' || !['off', 'on'].includes(v.cache))) throw Error('Only Zonks exposes reviewed off/on session controls')
  const receipt = port ? portIdentity(port) : undefined
  const started = performance.now(),
    startedAt = new Date().toISOString()
  const corpus = davebenchInputs(resolve(v.upstream ?? join(tridentDirectory, '../mermaid')))
  const unique = uniqueSources(corpus.cases).slice(0, v.limit ? Number(v.limit) : undefined)
  const rounds = [],
    operand = join(out, 'operand.json')
  using lock = timingSession()
  reserveResultDirectory(out)
  if (peer) atomicWrite(operand, JSON.stringify(peer))
  for (let round = 0; round < 3; round++) {
    const rows: Row[] = []
    const start = performance.now()
    let node = ''
    const session = svgSession(
      port ? 'port' : 'node',
      port || operand,
      version => {
        node = version
      },
      v.cache,
    )
    try {
      await session.ready
      const readyMs = performance.now() - start
      let seq = 0,
        maxCacheBytes = 0
      const call = async (source: string) => {
        const reply = await session.call({ source }, ++seq, 15_000)
        if (v.cache && typeof reply.svg === 'string') {
          if (!Number.isFinite(reply.cacheBytes) || reply.cacheBytes < 0 || reply.cacheBytes > (v.cache === 'off' ? 0 : 16 * 1024 * 1024)) throw Error('Cache budget violated')
          maxCacheBytes = Math.max(maxCacheBytes, reply.cacheBytes)
        }
        return reply
      }
      const admit = (value: any, source: string): Sample => {
        if (typeof value.svg !== 'string') return { ms: value.ms, error: value.error ?? 'No SVG' }
        const validity = davebenchSvgValidity(value.svg, source)
        return validity.valid ? { ms: value.ms, digest: hash(value.svg) } : { ms: value.ms, error: validity.reason ?? 'invalid' }
      }
      // A visible A/B/A edit checks for stale cache returns. Exclude this
      // synthetic diagram from the corpus clocks, even if it is unsupported.
      const controls = []
      for (const label of ['TRIDENTFIRST', 'TRIDENTEDIT', 'TRIDENTFIRST']) {
        const source = 'flowchart LR\n  a[' + label + '] --> b[End]'
        const response = await call(source)
        const sample = admit(response, source)
        controls.push({ ...sample, label, containsLabel: Boolean(sample.digest && response.svg.includes(label)), wallSinceStartMs: performance.now() - start })
      }
      // Rotate the starting family to avoid always charging lazy initialization to the same source.
      const pivot = Math.floor((unique.length * round) / 3)
      for (const input of [...unique.slice(pivot), ...unique.slice(0, pivot)]) {
        const first = await call(input.source),
          repeat = await call(input.source)
        const a = admit(first, input.source)
        const b = typeof repeat.svg === 'string' && first.svg === repeat.svg ? { ...a, ms: repeat.ms } : admit(repeat, input.source)
        rows.push({ id: input.id, family: davebenchFamily(input.source), sourceHash: hash(input.source), first: a, repeat: b })
      }
      if (!rows.some(row => row.first.digest)) throw Error('No admitted SVG for this build and selection')
      const packed = gzipSync(JSON.stringify(rows))
      const file = 'round-' + (round + 1) + '.json.gz'
      writeFileSync(join(out, file), packed, { flag: 'wx' })
      rounds.push({ node, ...(v.cache ? { maxCacheBytes } : {}), readyMs, controls, ...pairedSummary(rows), file, sha256: createHash('sha256').update(packed).digest('hex') })
    } finally {
      await session.close()
    }
  }
  if (peer) verifyBenchmarkArtifact(peer, peer.node)
  const report = {
    schema: 'trident-svg-revisit-v1',
    ranked: false,
    cache: v.cache ?? 'public defaults',
    project: peer?.node.id ?? receipt.id,
    version: peer?.artifact?.version ?? receipt.tag ?? receipt.revision,
    identity: receipt ?? { integrity: peer?.artifact?.integrity, candidate: peer?.artifact?.candidate, installedClosureSha256: peer?.artifact?.installedClosureSha256 },
    boundary: port ? 'port adapter round trip including transport' : 'Node public API',
    corpus: corpus.commit,
    occurrences: corpus.cases.length,
    distinct: unique.length,
    startedAt,
    elapsedMs: performance.now() - started,
    rounds,
  }
  atomicWrite(join(out, 'results.json'), JSON.stringify(report, null, 2) + '\n')
  console.log(
    report.project,
    report.version,
    report.elapsedMs,
    rounds.map(r => [r.paired, r.firstMs, r.repeatMs, r.changedBytes]),
  )
}
if (import.meta.main) await main()
