// Controlled experiment with Zebra's public parse and render cache.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { globSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertBenchmarkExecutionAllowed } from '../ci-policy.ts'
import { corpusCases } from './corpus.mjs'

assertBenchmarkExecutionAllowed(process.env, { mermaidOracle: false })
const [build, corpus, siren] = process.argv.slice(2)
if (!siren) throw Error('Usage: node ports/cache.mjs ZEBRA_BUILD tests/corpus siren/tests/corpora')
const sha = file => createHash('sha256').update(readFileSync(file)).digest('hex')
const project = JSON.parse(readFileSync(new URL('inventory.json', import.meta.url))).find(r => r.key === 'zebra')
const receipt = JSON.parse(readFileSync(join(build, 'receipt.json')))
for (const [key, value] of Object.entries(project)) assert.equal(receipt[key], value)
assert.equal(sha(join(build, 'worker')), receipt.files.worker)
const lib = resolve(build, 'target/release')
const depPaths = ['deps', ...globSync('build/*/*/out', {cwd: lib})].sort()
const library = join(lib, 'libzebra_mermaid.rlib')
const helper = fileURLToPath(new URL('workers/zebra-cache.rs', import.meta.url))
const input = Buffer.concat(corpusCases(corpus, siren).flatMap(({source}) => {
  const data = Buffer.from(source)
  const length = Buffer.alloc(4)
  length.writeUInt32LE(data.length)
  return [length, data]
}))
const dir = mkdtempSync(join(tmpdir(), 'trident-zebra-'))
function invoke(command, args, stdin) {
  const result = spawnSync(command, args, {cwd: dir, input: stdin, encoding: 'utf8', timeout: 240_000})
  if (result.error) throw result.error
  assert.equal(result.status, 0, result.stderr)
  return result.stdout.trim()
}
try {
  const executable = join(dir, 'probe')
  invoke('rustc', ['--edition=2021', '-Copt-level=3', '-Cpanic=abort',
    '--extern', 'zebra_mermaid=' + library, ...depPaths.flatMap(path => ['-L', 'dependency=' + join(lib, path)]),
    helper, '-o', executable])
  const trials = Array.from({length: 3}, () =>
    invoke(executable, [], input).split('\n').map(line => JSON.parse(line)))
  const settings = trials[0].at(-1)
  const rows = trials[0].slice(0, -1).map(({seconds, ...counts}, i) => ({
    ...counts,
    seconds: trials.map(trial => {
      assert.deepEqual(trial.at(-1), settings)
      const {seconds, ...actual} = trial[i]
      assert.deepEqual(actual, counts)
      return seconds
    })
  }))
  console.log(JSON.stringify({
    id: project.id, revision: project.revision, date: new Date().toISOString().slice(0, 10),
    platform: process.platform, arch: process.arch, node: process.versions.node,
    rustc: invoke('rustc', ['--version']), librarySha256: sha(library), helperSha256: sha(helper),
    framedInputSha256: createHash('sha256').update(input).digest('hex'), settings, rows
  }, null, 2))
} finally {
  rmSync(dir, {recursive: true, force: true})
}
