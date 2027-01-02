// Node baselines for docs.mjs. Use verified profile operands and public renderers only.
import { createInterface } from 'node:readline'
import { pathToFileURL } from 'node:url'
import { readFileSync } from 'node:fs'
import { svgRenderer } from '../unified/svg-renderer.mjs'
import { assertBenchmarkExecutionAllowed } from '../ci-policy.ts'

assertBenchmarkExecutionAllowed(process.env, { mermaidOracle: false })
const peer = JSON.parse(readFileSync(process.argv[2]))
const now = 1768478400000
const compatible = ['obsidianmd/pele', 'adewale/siren', 'wevm/ondine'].includes(peer.node.id)
if (!compatible && peer.node.id !== 'adewale/agentic-mermaid') throw Error('Unknown core renderer')
const api = compatible ? await import(pathToFileURL(peer.artifact.module)) : await svgRenderer(peer)
try {
  for await (const line of createInterface({input: process.stdin, crlfDelay: Infinity})) {
    const {source} = JSON.parse(line)
    try {
      const result = compatible ? await api.render(source, {now}) : await api.invoke(source)
      const svg = typeof result === 'string' ? result : result?.svg
      if (typeof svg !== 'string' || !/^\s*(?:<\?xml[^>]*>\s*)?<svg[\s>]/.test(svg)) throw Error('Malformed SVG')
      console.log(JSON.stringify({svg}))
    } catch (error) {
      const code = error?.code
      const rejected = compatible ? ['syntax', 'semantic', 'unsupported-diagram', 'limit'].includes(code)
        : typeof code === 'string' && !code.startsWith('ERR_')
      console.log(JSON.stringify({ error: [error?.name ?? 'Thrown', code].filter(Boolean).join(' '), rejected }))
    }
  }
} finally {
  if (!compatible) await api.close()
}
