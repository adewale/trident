import fs from 'node:fs'
import readline from 'node:readline'
import { svgRenderer } from './svg-renderer.mjs'

const send = value => process.stdout.write(JSON.stringify(value) + '\n')
let renderer
try {
  if (process.versions.bun) throw Error('Node SVG collection requires Node, not Bun compatibility')
  renderer = await svgRenderer(JSON.parse(fs.readFileSync(process.argv[2], 'utf8')))
  send({ type: 'ready', boundary: renderer.boundary, runtime: { engine: 'node', version: process.versions.node, executable: process.execPath, platform: process.platform, architecture: process.arch } })
} catch (error) { send({ type: 'blocked', detail: String(error).slice(0, 500) }); process.exit(1) }
for await (const line of readline.createInterface({ input: process.stdin })) {
  const job = JSON.parse(line), started = performance.now()
  let outcome = 'completed', value, error
  try { value = await renderer.invoke(job.source) } catch (thrown) { outcome = 'error'; error = String(thrown?.message ?? thrown).split('\n')[0].slice(0, 160) }
  const ms = performance.now() - started
  // Output crosses IPC only for admission after the API clock; it is never retained.
  const output = typeof value === 'string' ? value : typeof value?.svg === 'string' ? value.svg : null
  send({ type: 'result', id: job.id, outcome, ms, output, ...(error ? { error } : {}) })
}
await renderer.close()
