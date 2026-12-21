import { expect, test } from 'bun:test'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { SvgCallWorker } from '../unified/svg-call-worker.ts'
import { useTempDirs } from './helpers/temp-dir.ts'

const temp = useTempDirs('davebench-node-')
test('persistent Node SVG calls await the public API, preserve process state, and admit output after timing', async () => {
  const root = temp.dir(), module = join(root, 'render.mjs')
  writeFileSync(join(root, 'package.json'), '{"name":"fixture","version":"1.0.0","type":"module"}')
  writeFileSync(module, `let calls=0;export async function render(source){calls++;if(source==='four' && calls!==4)throw Error('state reset');await new Promise(r=>setTimeout(r,20));if(source==='reject')throw Error('source rejected');if(source==='empty')return '';return '<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"><text>'+calls+'</text></svg>'}`)
  const peer: any = { node: { id: 'fixture/svg', benchmark: { adapter: 'declared', api: { svg: { export: 'render' } } } }, artifact: { kind: 'node', root, module, version: '1.0.0' } }
  const worker = new SvgCallWorker(peer, join(root, 'operand.json'))
  try {
    await worker.ready
    expect(worker.identity.runtime.engine).toBe('node')
    expect(worker.identity.boundary).toBe('persistent Node public SVG API')
    const ok = await worker.call('source', 'one', 2000), error = await worker.call('reject', 'two', 2000), invalid = await worker.call('empty', 'three', 2000)
    expect(ok.outcome).toBe('completed'); expect(ok.ms).toBeGreaterThanOrEqual(15)
    expect(error.outcome).toBe('error'); expect(error.ms).toBeGreaterThanOrEqual(15)
    expect(invalid.outcome).toBe('invalid'); expect(invalid.ms).toBeGreaterThanOrEqual(15)
    expect(Object.keys(ok).sort()).toEqual(['ms', 'outcome'])
    expect((await worker.call('four', 'four', 2000)).outcome).toBe('completed')
  } finally { await worker.close() }
})

test('the Node SVG boundary excludes the pinned DOM oracle and refuses absent public SVG bindings', async () => {
  const root = temp.dir(), module = join(root, 'empty.mjs')
  writeFileSync(module, 'export const unrelated = true'); writeFileSync(join(root, 'package.json'), '{"name":"fixture","version":"1.0.0"}')
  for (const [id, adapter, reason] of [['mermaid-js/mermaid', 'mermaid', 'no Node SVG boundary'], ['fixture/absent', 'beautiful', 'SVG API is absent']]) {
    const worker = new SvgCallWorker({ node: { id: id!, roles: [], outputs: ['svg'], benchmark: { adapter: adapter! } }, artifact: { kind: 'node', root, module, version: '1' } }, join(root, 'operand.json'))
    try { await expect(worker.ready).rejects.toThrow(reason!) } finally { await worker.close() }
  }
})
