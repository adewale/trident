// Startup, API and transport are deliberately distinct measurements.
import { readFileSync } from 'node:fs'
import { createInterface } from 'node:readline'
import { svgRenderer } from './svg-renderer.mjs'
import { pathToFileURL } from 'node:url'
const [mode, path, cache] = process.argv.slice(2)
const send = row => process.stdout.write(JSON.stringify(row) + '\n')
let renderer
try {
  if (mode === 'port') {
    const port = (await import('../ports/run.mjs')).createRenderer(path)
    renderer = { invoke: port.render, close: port.close }
  } else {
    const peer = JSON.parse(readFileSync(path, 'utf8'))
    if (cache === 'public') renderer = await svgRenderer(peer)
    else {
      if (peer.node.benchmark.package !== '@zonks/wasm' || !['off', 'on'].includes(cache)) throw Error('No reviewed cache control')
      const api = await import(pathToFileURL(peer.artifact.module).href)
      const { fonts } = await api.default()
      const session = new api.Renderer()
      session.setFonts(fonts)
      session.setCacheBudget(cache === 'off' ? 0 : 16 * 1024 * 1024)
      renderer = { invoke: source => session.render(source), cacheBytes: () => session.cacheBytes(), close: () => session.free() }
    }
  }
} catch (error) { send({ type: 'blocked', detail: String(error) }); process.exit(1) }
send({ type: 'ready', node: process.version })
try {
  for await (const line of createInterface({ input: process.stdin })) {
    const { id, source } = JSON.parse(line)
    const start = performance.now()
    try {
      const result = await renderer.invoke(source)
      const ms = performance.now() - start
      send({ id, ms, cacheBytes: renderer.cacheBytes?.(), svg: typeof result === 'string' ? result : result?.svg ?? null })
    } catch (error) { send({ id, ms: performance.now() - start, error: String(error).slice(0, 250) }) }
  }
} finally { await renderer.close() }
