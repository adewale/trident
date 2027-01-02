import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { JsonLineSession } from './json-line-session.ts'

export function portIdentity(dir: string) {
  const receipt = JSON.parse(readFileSync(join(dir, 'receipt.json'), 'utf8'))
  const projects = JSON.parse(readFileSync(join(import.meta.dirname, '../ports/inventory.json'), 'utf8'))
  if (!projects.some((p: any) => ['id', 'key', 'revision', 'tag', 'sha256', 'adapter'].every(k => p[k] === receipt[k]))) throw Error('Unknown or stale port build')
  return receipt
}

// The worker also verifies the bytes of the build before accepting any inputs.
export function svgSession(mode: 'node' | 'port', operand: string, onReady?: (version: string) => void, cache = 'public') {
  return new JsonLineSession([process.env.NODE_BIN ?? 'node', join(import.meta.dirname, 'profile-worker.mjs'), mode, operand, cache], {
    ready: r => {
      if (r.type !== 'ready') return false
      onReady?.(r.node)
      return true
    },
    reply: r => Number.isFinite(r.ms) && r.ms >= 0 && (typeof r.svg === 'string' || r.svg === null || typeof r.error === 'string'),
    maxFrameBytes: 64 * 1024 * 1024,
  })
}
