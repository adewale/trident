import assert from 'node:assert/strict'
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
