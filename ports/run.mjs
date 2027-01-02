// Local candidate bridge. One process per build, one outstanding input per worker.
import { readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { spawn } from 'node:child_process'
import { delimiter, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createInterface } from 'node:readline'
import { releasedRenderer } from './workers/releases.mjs'

const inventory = JSON.parse(readFileSync(new URL('inventory.json', import.meta.url)))
const maxFrame = 64 * 1024 * 1024
const now = 1768478400000
const digest = path => createHash('sha256').update(readFileSync(path)).digest('hex')

function verify(dir) {
  const receipt = JSON.parse(readFileSync(join(dir, 'receipt.json')))
  const project = inventory.find(row => row.id === receipt.id)
  if (!project || Object.keys(project).some(field => project[field] !== receipt[field])) {
    throw Error('Unknown or stale port identity')
  }
  const files = { al: ['extension/Trident.Codeunit.al', 'extension/app.json'], javascript: ['nimaki.js'], wasm: ['plugin.wasm'], kotlin: ['worker.jar', 'renderer.jar'] }
  const expected = project.key === 'vijay'
    ? readdirSync(join(dir, 'source/package'), { recursive: true })
      .filter(name => /\.(js|json|wasm)$/.test(name)).map(name => join('source/package', name))
    : files[project.adapter] ?? ['worker']
  if (project.key === 'vijay' && expected.length !== Object.keys(receipt.files).length) {
    throw Error('Port package changed')
  }
  for (const file of expected) {
    if (receipt.files[file] !== digest(join(dir, file))) throw Error('Port build changed: ' + file)
  }
  return project
}

function native(dir, project) {
  const jvm = project.adapter === 'kotlin'
  const args = jvm ? ['-Duser.timezone=UTC', '-cp', ['worker.jar', 'renderer.jar'].map(name => join(dir, name)).join(delimiter), 'WorkerKt'] : []
  const proc = spawn(jvm ? 'java' : join(dir, 'worker'), args, {
    cwd: dir,
    env: { PATH: process.env.PATH, LANG: 'C.UTF-8', TZ: 'UTC' },
    stdio: ['pipe', 'pipe', 'inherit'],
  })
  let pending, failure
  function stop(error) {
    failure ??= error
    clearTimeout(pending?.timer)
    pending?.reject(failure)
    pending = undefined
    proc.kill('SIGKILL')
  }
  proc.on('error', stop)
  proc.stdin.on('error', stop)
  proc.stdout.on('error', stop)
  proc.on('close', (code, signal) => stop(Error('Worker exited: ' + (signal ?? code))))
  const header = Buffer.alloc(4)
  let at = 0, data
  proc.stdout.on('data', chunk => {
    if (!pending) return stop(Error('Unexpected worker data'))
    if (!data) {
      const copied = chunk.copy(header, at)
      at += copied
      if (at !== 4) return
      const size = header.readUInt32LE()
      if (size > maxFrame) return stop(Error('Oversize worker response'))
      data = Buffer.alloc(size)
      at = 0
      chunk = chunk.subarray(copied)
    }
    if (chunk.length > data.length - at) return stop(Error('Trailing worker output'))
    at += chunk.copy(data, at)
    if (at === data.length) {
      clearTimeout(pending.timer)
      try { pending.resolve(new TextDecoder('utf-8', {fatal:true}).decode(data)) }
      catch (error) { return stop(error) }
      pending = data = undefined
      at = 0
    }
  })
  return {
    get failed() { return Boolean(failure) },
    render(source) {
      if (failure) throw failure
      if (pending) throw Error('Use one request at a time')
      const bytes = Buffer.from(source)
      if (bytes.length > maxFrame) throw Error('Oversize input')
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => stop(Error('Worker response deadline exceeded (30000ms)')), 30_000)
        pending = { resolve, reject, timer }
        const size = Buffer.alloc(4)
        size.writeUInt32LE(bytes.length)
        proc.stdin.write(Buffer.concat([size, bytes]))
      })
    },
    close() { stop(Error('Worker closed')) }
  }
}

// External Business Central deployment, always reported separately from local API calls.
function businessCentral() {
  const endpoint = new URL(process.env.TRIDENT_AL_DRAW_URL)
  if (endpoint.protocol !== 'https:') throw Error('Use the HTTPS Business Central action URL')
  const token = process.env.TRIDENT_AL_ACCESS_TOKEN
  if (!token) throw Error('Business Central access token required')
  return {
    async render(source) {
      const response = await fetch(endpoint, {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(30_000),
        headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ source })
      })
      if (!response.ok) throw Error('Business Central draw returned ' + response.status)
      return (await response.json()).value
    },
    close() {}
  }
}

function compatibilityRenderer(dir) {
  const root = join(dir, 'source/package')
  let api
  return {
    async render(source) {
      if (!api) {
        const { loadRenderer } = await import(pathToFileURL(join(root, 'full.js')))
        api = await loadRenderer(readFileSync(join(root, 'pkg/pele_bg.wasm')))
      }
      return api.render(source, { now }).svg
    },
    close() {}
  }
}

export function createRenderer(path) {
  const dir = resolve(path)
  const project = verify(dir)
  const plugin = { nimaki: 'Nimaki', moonbit: 'MoonBit', typst: 'Typst' }[project.key]
  const draw = plugin ? releasedRenderer(plugin, dir, now) : null
  let worker
  if (project.key === 'vijay') worker = compatibilityRenderer(dir)
  else if (project.adapter === 'al') worker = businessCentral()
  else if (!plugin) worker = native(dir, project)
  let closed = false
  return {
    project,
    get failed() { return Boolean(worker?.failed) },
    async render(source) {
      if (closed) throw Error('Renderer closed')
      if (typeof source !== 'string') throw Error('Expected source string')
      const svg = worker ? await worker.render(source) : draw(source)?.svg
      if (!svg) throw Error('No drawing returned')
      if (!/^\s*(?:<\?xml[^>]*>\s*)?<svg[\s>]/.test(svg)) throw Error('Malformed SVG root')
      return svg
    },
    close() { closed = true; worker?.close() }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  let port = createRenderer(process.argv[2])
  let restarts = 0
  try {
    for await (const line of createInterface({ input:process.stdin, crlfDelay:Infinity })) {
      try { console.log(JSON.stringify({svg:await port.render(JSON.parse(line).source)})) }
      catch (error) {
        console.log(JSON.stringify({error:String(error)}))
        if (port.failed && process.argv[3] === '--recover') {
          // Count the triggering request as a fault. Resume at the next source.
          if (++restarts > 16) throw Error('Worker restart budget exhausted')
          port.close()
          port = createRenderer(process.argv[2])
        }
      }
    }
  } finally { port.close() }
}
