// Run outside CI on already-prepared local builds. Isolate synchronous JS and WASM too.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertBenchmarkExecutionAllowed } from '../ci-policy.ts'

assertBenchmarkExecutionAllowed(process.env, { mermaidOracle: false })
const dirs = process.argv.slice(2)
if (!dirs.length) throw Error('Usage: node ports/check.mjs BUILD_DIRECTORY ...')
const flow = 'flowchart LR\n A --> B'
const probe = [flow, '!no such diagram!', 'sequenceDiagram\n Alice->>Bob: Hi', flow]
const input = probe.map(source => JSON.stringify({source})).join('\n') + '\n'

for (const dir of dirs) {
  try {
    const {id, adapter} = JSON.parse(readFileSync(join(dir, 'receipt.json')))
    if (adapter === 'al') throw Error('Remote AL verification requires separate operator tests')
    const result = spawnSync(process.execPath, [fileURLToPath(new URL('run.mjs', import.meta.url)), dir],
      {input, encoding: 'utf8', timeout: 45_000, killSignal: 'SIGKILL'})
    if (result.error) throw result.error
    assert.equal(result.status, 0, result.stderr)
    const rows = result.stdout.trim().split('\n').map(line => JSON.parse(line))
    assert.equal(rows.length, probe.length)
    for (const i of [0, 2, 3]) assert.ok(rows[i].svg, rows[i].error)
    assert.ok(rows[1].error, 'Unrecognized header should be rejected')
    assert.equal(rows[3].svg, rows[0].svg, 'Changed output when returning to first input')
    console.log(JSON.stringify({id, ok: true, bytes: rows.map(row => Buffer.byteLength(row.svg ?? ''))}))
  } catch (error) {
    process.exitCode = 1
    console.error(JSON.stringify({dir, ok: false, error: String(error).slice(0, 512)}))
  }
}
