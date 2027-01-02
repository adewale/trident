// A single wall-clocked sweep. Record each process separately, validate after exit.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { corpusCases } from './corpus.mjs'
import { SaxesParser } from 'saxes'
import { assertBenchmarkExecutionAllowed } from '../ci-policy.ts'

assertBenchmarkExecutionAllowed(process.env, { mermaidOracle: false })
const details = process.argv[2] === '--details'
const args = process.argv.slice(details ? 3 : 2)
const core = args[0] === '--core'
if (core) args.shift()
const siren = args[0] === '--siren' ? args.splice(0, 2)[1] : null
const [corpus, bundle, ...dirs] = args
if (!dirs.length) throw Error('Usage: node ports/docs.mjs [--details] [--core] [--siren tests/corpora] tests/corpus dist/pele.js BUILD_OR_OPERAND ...')
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const cases = corpusCases(corpus, siren)
const docs = cases.map(item => item.source)
assert.equal(sha(readFileSync(bundle)), '37bea5005aa6d2dde929032ced5d2958cf642667cbc1fe675f9dfacf4ba15a51')
process.env.TZ = 'UTC'
const pele = await import(pathToFileURL(resolve(bundle)))
const families = []
const expected = docs.map(source => {
  try {
    const drawing = pele.render(source, {now: 1768478400000})
    families.push(drawing.type)
    return sha(drawing.svg)
  }
  catch (error) {
    if (!siren || !['syntax', 'semantic', 'unsupported-diagram', 'limit'].includes(error.code)) throw error
    families.push(null)
    return null
  }
})
assert.equal(expected.filter(Boolean).length, siren ? 5634 : 522)
const input = docs.map(source => JSON.stringify({source})).join('\n') + '\n'
const script = fileURLToPath(new URL(core ? 'core.mjs' : 'run.mjs', import.meta.url))
for (const dir of dirs) {
  try {
    const record = JSON.parse(readFileSync(core ? dir : join(dir, 'receipt.json')))
    if (core) {
      const { verifyBenchmarkArtifact } = await import('../unified/benchmark-versions.ts')
      verifyBenchmarkArtifact(record, record.node)
    } else if (record.adapter === 'al') throw Error('Remote AL requires separate operator tests')
    const identity = core
      ? {id: record.node.id, version: record.artifact.version, revision: record.artifact.revision,
         moduleSha256: sha(readFileSync(record.artifact.module)), closure: record.artifact.installedClosureSha256}
      : {id: record.id, revision: record.revision}
    const timeout = siren ? (identity.id === 'adewale/agentic-mermaid' ? 1_200_000 : 240_000) : 120_000
    const start = performance.now()
    const result = spawnSync(process.execPath, [script, dir, ...(siren && !core ? ['--recover'] : [])], {
      input, encoding: 'utf8', timeout, maxBuffer: 256 * 1024 * 1024, killSignal: 'SIGKILL'
    })
    const wallSeconds = (performance.now() - start) / 1000
    if (result.error?.code === 'ETIMEDOUT') {
      const completedLines = (result.stdout?.match(/\n/g) ?? []).length
      throw Error(`${identity.id} exceeded ${timeout / 1000}s after ${completedLines} complete lines`)
    }
    if (result.error) throw result.error
    assert.equal(result.status, 0, result.stderr)
    const rows = result.stdout.trim().split('\n').map(line => JSON.parse(line))
    assert.equal(rows.length, docs.length)
    let svgCount = 0, exact = 0, malformed = 0
    const suites = {}
    const errors = Object.create(null)
    const differences = []
    const firstResults = new Map()
    const distinct = { inputs: 0, pele: 0, returned: 0, exact: 0, differentByFamily: {}, missesByFamily: {}, changedRepeats: 0 }
    function recordDifference(i, outcome) {
      if (details) differences.push({file: cases[i].file, index: cases[i].index, family: families[i], outcome})
    }
    // Compare later occurrences with the first response to the same literal input.
    function recordResult(i, digest) {
      if (!details) return
      const source = docs[i]
      if (firstResults.has(source)) {
        if (firstResults.get(source) !== digest) distinct.changedRepeats++
        return
      }
      firstResults.set(source, digest)
      distinct.inputs++
      if (expected[i]) distinct.pele++
      if (digest === null) return
      distinct.returned++
      if (digest === expected[i]) distinct.exact++
      else if (expected[i]) {
        const counts = distinct.differentByFamily
        counts[families[i]] = (counts[families[i]] ?? 0) + 1
      }
    }
    for (const [i, {svg, error, rejected}] of rows.entries()) {
      const stats = suites[cases[i].suite ?? 'docs'] ??= {
        inputs: 0, pele: 0, returned: 0, exact: 0, onlyPele: 0, onlyPort: 0, bothRejected: 0, faults: 0
      }
      stats.inputs++
      if (expected[i]) stats.pele++
      if (error) {
        const firstOccurrence = details && !firstResults.has(docs[i])
        recordResult(i, null)
        if (!(rejected ?? (error === 'Error: No drawing returned' || error.startsWith('PeleError:')))) {
          stats.faults++
          stats.firstFault ??= { file: cases[i].file, index: cases[i].index }
          recordDifference(i, 'fault')
        } else if (expected[i]) {
          stats.onlyPele++
          if (firstOccurrence) {
            const counts = distinct.missesByFamily
            counts[families[i]] = (counts[families[i]] ?? 0) + 1
          }
          recordDifference(i, 'onlyPele')
        } else stats.bothRejected++
        const reason = error.slice(0, 100)
        errors[reason] = (errors[reason] ?? 0) + 1
        continue
      }
      stats.returned++
      if (!expected[i]) stats.onlyPort++
      const digest = sha(svg)
      recordResult(i, digest)
      const identical = digest === expected[i]
      if (identical) stats.exact++
      try { new SaxesParser({xmlns: true}).write(svg).close() }
      catch { recordDifference(i, 'malformed'); malformed++; continue }
      svgCount++
      if (identical) exact++
      else recordDifference(i, expected[i] ? 'different' : 'onlyPort')
    }
    console.log(JSON.stringify({...identity, inputs: rows.length, wallSeconds, svgCount, exact, malformed, errors, suites: siren ? suites : undefined, distinct: details ? distinct : undefined, differences: details ? differences : undefined}))
  } catch (error) {
    process.exitCode = 1
    console.error(JSON.stringify({dir, error: String(error).slice(0, 512)}))
  }
}
