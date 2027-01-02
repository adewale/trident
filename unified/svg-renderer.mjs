import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

/** Public, DOM-free SVG calls. No private model API or browser shim enters this boundary. */
export async function svgRenderer(peer) {
  const artifact = peer.artifact, config = peer.node.benchmark
  if (peer.node.id === 'mermaid-js/mermaid') throw Error('The pinned Mermaid 12 oracle has no Node SVG boundary')
  if (artifact?.kind !== 'node' || !artifact.module || !artifact.root || /bun/i.test(artifact.runtime ?? '') || /\.tsx?$/.test(artifact.module)) throw Error('No prepared public Node SVG module')
  const entry = config.adapter === 'ondine' ? createRequire(resolve(artifact.root, 'package.json')).resolve('ondine/compiler') : artifact.module
  const imported = await import(pathToFileURL(entry).href)
  const api = imported.default && typeof imported.default === 'object' ? { ...imported.default, ...imported } : imported
  let invoke, cleanup
  if (config.adapter === 'mermaid') {
    if (typeof api.initialize !== 'function' || typeof api.render !== 'function') throw Error('Mermaid public initialize/render API is absent')
    api.initialize({ startOnLoad: false, securityLevel: 'strict', logLevel: 'fatal' })
    let sequence = 0
    invoke = source => api.render('davebench_' + sequence++, source)
  } else if (config.adapter === 'ondine') {
    if (typeof api.render !== 'function') throw Error('Ondine public compiler API is absent')
    invoke = source => api.render(source)
  } else if (config.adapter === 'pele') {
    if (typeof api.render !== 'function') throw Error('Pele public render API is absent')
    invoke = source => api.render(source)
  } else if (['agentic', 'beautiful'].includes(config.adapter)) {
    if (peer.node.id === 'dfadler/zombie-mermaid' && typeof api.registerElk === 'function') {
      const require = createRequire(resolve(artifact.root, 'package.json')), elk = require('elkjs/lib/elk.bundled.js')
      api.registerElk(elk.default ?? elk)
    }
    const render = api.renderMermaidSVG ?? api.renderMermaidSVGAsync ?? api.renderMermaidSync ?? api.renderMermaid
    if (typeof render !== 'function') throw Error('Public renderMermaid SVG API is absent')
    invoke = source => render.call(api, source)
  } else if (config.adapter === 'declared' && config.api?.svg) {
    const { declaredRenderer } = await import('./declared-adapter.mjs')
    if (config.package === '@zonks/wasm') await api.default()
    invoke = declaredRenderer(api, config.api.svg, 'svg')
    if (config.package === '@ferrigura/core') {
      const { useFerriguraFonts } = await import('./ferrigura-fonts.mjs')
      cleanup = useFerriguraFonts(artifact)
    }
  } else throw Error('No reviewed public Node SVG binding: ' + config.adapter)
  return { invoke, boundary: 'persistent Node public SVG API', async close() { cleanup?.() } }
}
