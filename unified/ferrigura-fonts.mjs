import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'

// The 0.18.0 package downloads these default faces on its first render. Treat
// the bytes as a prepared dependency so offline runs never time a fetch.
export const fontDigest = '3073d66c335c01cfb2cb140ee0a74a5f5d39e04651e089623a46e1c04e874ad2'
const filename = fontDigest + '.json'
function check(bytes) {
  if (createHash('sha256').update(bytes).digest('hex') !== fontDigest) throw Error('Ferrigura default font SHA-256 mismatch')
}
export async function prepareFerriguraFonts(cache) {
  const directory = join(cache, 'ferrigura-fonts'), path = join(directory, filename)
  if (!existsSync(path)) {
    const response = await fetch('https://assets.sebastian-software.com/ferrigura/fonts/defaults/1.0.0/' + filename, { redirect: 'error', signal: AbortSignal.timeout(30000) })
    if (!response.ok) throw Error('Ferrigura default fonts HTTP ' + response.status)
    const bytes = new Uint8Array(await response.arrayBuffer())
    check(bytes)
    mkdirSync(directory, { recursive: true })
    try { writeFileSync(path, bytes, { flag: 'wx' }) } catch (error) { if (error.code !== 'EEXIST') throw error }
  }
  check(readFileSync(path))
  return { path, sha256: fontDigest }
}

// Each SVG worker hosts one renderer. Restore the environment on shutdown.
export function useFerriguraFonts(artifact) {
  const file = artifact.files?.find(file => file.sha256 === fontDigest && basename(file.path) === filename)
  if (!file) throw Error('Missing prepared Ferrigura default fonts')
  check(readFileSync(file.path))
  const keys = ['FERRIGURA_FONT_CACHE', 'FERRIGURA_FONT_DIR', 'FERRIGURA_OFFLINE']
  const before = keys.map(key => process.env[key])
  delete process.env.FERRIGURA_FONT_DIR
  process.env.FERRIGURA_FONT_CACHE = dirname(file.path)
  process.env.FERRIGURA_OFFLINE = '1'
  return () => keys.forEach((key, i) => {
    if (before[i] === undefined) delete process.env[key]
    else process.env[key] = before[i]
  })
}
