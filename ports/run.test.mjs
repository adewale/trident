import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { createRenderer } from './run.mjs'

const inventory = JSON.parse(readFileSync(new URL('inventory.json', import.meta.url)))
test('each renderer has a unique identity and pinned input', () => {
  for (const field of ['key', 'id']) {
    assert.equal(new Set(inventory.map(row => row[field])).size, inventory.length)
  }
  for (const row of inventory) {
    assert.match(row.revision, /^[a-f0-9]{40}$/)
    assert.match(row.sha256, /^[a-f0-9]{64}$/)
    assert.match(row.url, /^https:\/\//)
    assert.ok(row.kind === 'source' || row.tag)
  }
})

// Exercise the actual bridge with a deliberately fragmented local response.
const fixture = `#!/usr/bin/env node
const fs = require('node:fs')
function read(n) {
  const data = Buffer.alloc(n)
  for (let i = 0; i < n;) {
    const count = fs.readSync(0, data, i, n - i)
    if (!count) process.exit(0)
    i += count
  }
  return data
}
for (;;) {
  const source = read(read(4).readUInt32LE()).toString()
  if (source === 'crash') process.exit(1)
  const data = Buffer.from(source)
  const header = Buffer.alloc(4)
  header.writeUInt32LE(source === 'oversize' ? 0xffffffff : data.length)
  fs.writeSync(1, header.subarray(0, 1))
  fs.writeSync(1, header.subarray(1))
  fs.writeSync(1, data)
}
`

function prepare(t) {
  const dir = mkdtempSync(join(tmpdir(), 'trident-ports-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const project = inventory.find(row => row.adapter === 'go')
  const files = { worker: createHash('sha256').update(fixture).digest('hex') }
  writeFileSync(join(dir, 'worker'), fixture, {mode: 0o700})
  writeFileSync(join(dir, 'receipt.json'), JSON.stringify({...project, files}))
  return dir
}

test('worker recovers after refusals, handles UTF-8 and rejects concurrent calls', async t => {
  const renderer = createRenderer(prepare(t))
  t.after(() => renderer.close())
  const svg = '<svg>📈</svg>'
  const result = renderer.render(svg)
  await assert.rejects(renderer.render(svg), /one request/)
  assert.equal(await result, svg)
  await assert.rejects(renderer.render(''), /No drawing/)
  await assert.rejects(renderer.render('Error'), /Malformed SVG/)
  await assert.rejects(renderer.render(undefined), /Expected source/)
  assert.equal(await renderer.render(svg), svg)
  renderer.close()
  await assert.rejects(renderer.render(svg), /closed/)
})

test('worker exits and protocol errors reject the pending call', async t => {
  for (const source of ['crash', 'oversize']) {
    const renderer = createRenderer(prepare(t))
    t.after(() => renderer.close())
    await assert.rejects(renderer.render(source), /Worker exited|Oversize/)
    await assert.rejects(renderer.render('<svg></svg>'), /Worker exited|Oversize/)
  }
})

test('changing the executable invalidates a receipt', t => {
  const dir = prepare(t)
  writeFileSync(join(dir, 'worker'), '')
  assert.throws(() => createRenderer(dir), /Port build changed/)
})

test('wide sweep records a crash once and resumes on the following input', t => {
  const input = ['crash', '<svg>next</svg>'].map(source => JSON.stringify({source})).join('\n') + '\n'
  const result = spawnSync(process.execPath, [fileURLToPath(new URL('run.mjs', import.meta.url)), prepare(t), '--recover'],
    { input, encoding: 'utf8', timeout: 15_000 })
  assert.equal(result.status, 0, result.stderr)
  const rows = result.stdout.trim().split('\n').map(line => JSON.parse(line))
  assert.equal(rows.length, 2)
  assert.match(rows[0].error, /Worker exited/)
  assert.equal(rows[1].svg, '<svg>next</svg>')
})

test('retained documentation sweeps and gaps account for every inventory revision', () => {
  const docs = JSON.parse(readFileSync(new URL('verification.json', import.meta.url)))
  const all = [...docs.runs, ...docs.unverified]
  assert.deepEqual(all.map(r => r.id).sort(), inventory.map(r => r.id).sort())
  for (const row of all) {
    assert.equal(row.revision, inventory.find(p => p.id === row.id).revision, row.id)
  }
  for (const row of docs.runs) {
    assert.equal(row.inputs, 522)
    assert.ok(row.wallSeconds > 0 && row.exact <= row.svgCount)
    assert.ok(Object.keys(row.files).length > 0)
    for (const hash of Object.values(row.files)) assert.match(hash, /^[a-f0-9]{64}$/)
  }
  for (const gap of docs.unverified) assert.ok(gap.reason && !('wallSeconds' in gap))
})

test('wide results reconcile across suites, build receipts, faults and rejections', () => {
  const docs = JSON.parse(readFileSync(new URL('verification.json', import.meta.url)))
  const wide = JSON.parse(readFileSync(new URL('wide.json', import.meta.url)))
  assert.equal(wide.docsSha256, docs.corpusSha256)
  assert.equal(wide.reference, docs.reference)
  const rows = [...wide.core, ...wide.ports]
  assert.deepEqual(wide.ports.map(row => row.id).sort(), docs.runs.map(row => row.id).sort())
  assert.equal(new Set(rows.map(r => r.id)).size, rows.length)
  for (const row of wide.ports) {
    const doc = docs.runs.find(r => r.id === row.id)
    assert.equal(doc.revision, row.revision)
    assert.deepEqual(doc.files, row.files)
    assert.equal(doc.exact, row.suites.docs.exact)
    assert.equal(doc.svgCount + doc.malformed, row.suites.docs.returned)
  }
  for (const row of rows) {
    assert.equal(row.inputs, 5790)
    assert.ok(row.wallSeconds > 0)
    for (const [key, s] of Object.entries(row.suites)) {
      assert.equal(s.inputs, key === 'docs' ? 522 : wide.sources[key].total)
      assert.equal(s.returned + s.bothRejected + s.onlyPele + s.faults, s.inputs, row.id)
      const shared = s.returned - s.onlyPort
      assert.ok(s.exact <= shared && shared + s.onlyPele <= s.pele)
      assert.ok(s.pele <= shared + s.onlyPele + s.faults)
    }
    const sum = field => Object.values(row.suites).reduce((n, suite) => n + suite[field], 0)
    assert.equal(sum('inputs'), row.inputs)
    assert.equal(sum('pele'), 5634)
    assert.equal(sum('returned'), row.svgCount + row.malformed)
    assert.equal(sum('exact'), row.exact)
    assert.ok(row.repeatAudit, row.id)
    const audit = row.repeatAudit
    assert.equal(Object.values(row.missesByFamily).reduce((n, count) => n + count, 0), sum('onlyPele'))
    for (const [family, count] of Object.entries(audit.missesByFamily)) {
      assert.ok(count <= row.missesByFamily[family])
    }
    assert.equal(audit.inputs, 4585)
    assert.equal(audit.pele, 4447)
    assert.ok(audit.wallSeconds > 0 && audit.changedRepeats <= row.inputs - audit.inputs)
    const differences = Object.values(audit.differentByFamily).reduce((n, count) => n + count, 0)
    assert.ok(audit.exact + differences <= Math.min(audit.returned, audit.pele))
    assert.ok(audit.returned - audit.exact - differences <= sum('onlyPort'))
    assert.equal(Object.values(row.errors).reduce((n, count) => n + count, 0), row.inputs - sum('returned'))
  }
})

test('bounded cache evidence tracks public counters and full font invalidation', () => {
  const cache = JSON.parse(readFileSync(new URL('cache.json', import.meta.url)))
  assert.equal(cache.revision, inventory.find(row => row.id === cache.id).revision)
  const helper = readFileSync(new URL('workers/zebra-cache.rs', import.meta.url))
  assert.equal(cache.helperSha256, createHash('sha256').update(helper).digest('hex'))
  const modes = Object.fromEntries(cache.rows.map(row => [row.mode, row]))
  assert.equal(cache.settings.fontChanges, 522)
  assert.equal(modes.wideBounded.returned, modes.wideDirect.returned)
  assert.ok(modes.wideBounded.renderHits > 0 && modes.wideBounded.renderHits < 1205)
  assert.equal(modes.first.renderMisses, 522)
  assert.equal(modes.repeat.renderHits, 522)
  assert.equal(modes.font23.parseHits, 522)
  assert.equal(modes.font23.renderMisses, 522)
  assert.equal(modes.restore.renderHits, 522)
  for (const row of cache.rows) {
    assert.equal(row.seconds.length, 3)
    assert.ok(row.seconds.every(value => value > 0))
    if (row.mode.endsWith('Direct')) continue
    assert.equal(row.parseHits + row.parseMisses, row.calls)
    const lookups = row.renderHits + row.renderMisses + row.bypasses
    assert.ok(lookups >= row.returned && lookups <= row.calls)
  }
})
