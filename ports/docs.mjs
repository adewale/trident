// A single wall-clocked sweep. Record each process separately, validate after exit.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { SaxesParser } from 'saxes'
import { assertBenchmarkExecutionAllowed } from '../ci-policy.ts'

assertBenchmarkExecutionAllowed(process.env, { mermaidOracle: false })
const details = process.argv[2] === '--details'
const [corpus, bundle, ...dirs] = process.argv.slice(details ? 3 : 2)
if (!dirs.length) throw Error('Usage: node ports/docs.mjs [--details] tests/corpus dist/pele.js BUILD_DIRECTORY ...')
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const cases = readdirSync(corpus).filter(file => file.endsWith('-docs.json')).sort()
  .flatMap(file => JSON.parse(readFileSync(join(corpus, file))).map((source, index) => ({file, index, source})))
const docs = cases.map(item => item.source)
assert.equal(docs.length, 522)
assert.equal(sha(JSON.stringify(docs)), '146d86507dcef8f4a66e2f9baeb3a7c69303ee6c56da339a98bbea17ad408a36')
assert.equal(sha(readFileSync(bundle)), '37bea5005aa6d2dde929032ced5d2958cf642667cbc1fe675f9dfacf4ba15a51')
process.env.TZ = 'UTC'
const pele = await import(pathToFileURL(resolve(bundle)))
const expected = docs.map(source => pele.render(source, {now: 1768478400000}).svg)
const input = docs.map(source => JSON.stringify({source})).join('\n') + '\n'
const script = fileURLToPath(new URL('run.mjs', import.meta.url))
for (const dir of dirs) {
  try {
    const { id, revision, adapter } = JSON.parse(readFileSync(join(dir, 'receipt.json')))
    if (adapter === 'al') throw Error('Remote AL requires separate operator tests')
    const start = performance.now()
    const result = spawnSync(process.execPath, [script, dir], {
      input, encoding: 'utf8', timeout: 120_000, maxBuffer: 128 * 1024 * 1024, killSignal: 'SIGKILL'
    })
    const wallSeconds = (performance.now() - start) / 1000
    if (result.error) throw result.error
    assert.equal(result.status, 0, result.stderr)
    const rows = result.stdout.trim().split('\n').map(line => JSON.parse(line))
    assert.equal(rows.length, docs.length)
    let svgCount = 0, exact = 0, malformed = 0
    const errors = {}
    const differences = []
    function record(i, outcome) {
      if (details) differences.push({file: cases[i].file, index: cases[i].index, outcome})
    }
    for (const [i, {svg, error}] of rows.entries()) {
      if (error) {
        record(i, 'error')
        const reason = error.slice(0, 100)
        errors[reason] = (errors[reason] ?? 0) + 1
        continue
      }
      try { new SaxesParser({xmlns: true}).write(svg).close() }
      catch { record(i, 'malformed'); malformed++; continue }
      svgCount++
      if (svg === expected[i]) exact++
      else record(i, 'different')
    }
    console.log(JSON.stringify({id, revision, inputs: rows.length, wallSeconds, svgCount, exact, malformed, errors, differences: details ? differences : undefined}))
  } catch (error) {
    process.exitCode = 1
    console.error(JSON.stringify({dir, error: String(error).slice(0, 512)}))
  }
}
