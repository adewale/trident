import { fidelityNotApplicableReason } from '../unified/mermaid-fidelity/scoring.ts'
import { nodeSvgProjects } from '../unified/davebench-node.ts'
import { davebenchFormats } from '../unified/davebench.ts'
import { expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { declaredRenderer } from '../unified/declared-adapter.mjs'
import { svgRenderer } from '../unified/svg-renderer.mjs'
import { fontDigest, prepareFerriguraFonts, useFerriguraFonts } from '../unified/ferrigura-fonts.mjs'
import { reviewedCommunitySourcePresentation } from '../unified/community-source-prepare.ts'
import type { CommunityNode } from '../unified/community-types.ts'

const { nodes }: { nodes: CommunityNode[] } = JSON.parse(readFileSync(join(import.meta.dir, '../catalog/mermaid-community.json'), 'utf8'))
const lookup = (id: string) => nodes.find(n => n.id === id)!

test('Ursula terminal binding preserves line breaks and spaces, rejects non-string lines', async () => {
  const binding = lookup('yjun1806/ursula-diagram').benchmark!.api!.terminal
  const api = { async renderText(source: string, width: number) {
    expect(width).toBe(120)
    return { lines: [source, '   ', '  B'] }
  } }
  expect(await declaredRenderer(api, binding, 'terminal')('A')).toEqual('A\n   \n  B')
  expect(() => declaredRenderer({ renderText: () => ({ lines: [42] }) }, binding, 'terminal')('A')).toThrow('terminal output lines')
})

test('reviewed release CLI presentations agree with their primary output and pinned archive', () => {
  for (const id of ['jaemk/sirene', 'keonik/eel', 'kevinswiber/mmdflux', 'yungSNAT/ApollinaireASCII', 'rickthegreatest/boxmaid']) {
    const node = lookup(id), spec = node.benchmark!.cliRelease!
    const presentation = reviewedCommunitySourcePresentation(node)
    expect(Object.keys(spec.outputs)).toEqual(node.benchmark!.outputs!)
    expect(spec.outputs[presentation.format]!.args).toEqual(presentation.args)
    expect(spec.platforms['linux-x64']!.sha256).toMatch(/^[a-f0-9]{64}$/)
    expect(spec.revision).toBe(node.release!.commit)
    expect(spec.tag).toBe(node.release!.tag)
  }
})

test('SVG bindings load Ondine through the compiler export and initialize Zonks before rendering', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'renderer-api-'))
  try {
    const root = join(dir, 'node_modules/ondine')
    mkdirSync(root, { recursive: true })
    writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'ondine', type: 'module', exports: { './compiler': './compiler.mjs' } }))
    writeFileSync(join(root, 'compiler.mjs'), 'export const render = source => ({ svg: "<svg>" + source + "</svg>" })')
    const module = join(root, 'index.mjs')
    writeFileSync(module, 'let calls = 0;export default async function init(){calls++}export const render = source => calls + ":" + source')
    const artifact = { kind: 'node', root, module }
    const ondine = await svgRenderer({ node: lookup('wevm/ondine'), artifact })
    expect(await ondine.invoke('one')).toEqual({ svg: '<svg>one</svg>' })
    await ondine.close()
    const zonks = await svgRenderer({ node: lookup('LinkeTh/zonks'), artifact })
    expect(await zonks.invoke('one')).toBe('1:one')
    expect(await zonks.invoke('two')).toBe('1:two')
    await zonks.close()
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('Ferrigura refuses missing or modified default fonts without fetching replacements during measurement', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'renderer-fonts-'))
  try {
    const folder = join(dir, 'ferrigura-fonts'), path = join(folder, fontDigest + '.json')
    mkdirSync(folder)
    writeFileSync(path, 'different font bytes')
    expect(() => useFerriguraFonts({})).toThrow('Missing prepared')
    expect(() => useFerriguraFonts({ files: [{ path, sha256: fontDigest }] })).toThrow('SHA-256 mismatch')
    await expect(prepareFerriguraFonts(dir)).rejects.toThrow('SHA-256 mismatch')
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('browser DaveBench rasterizes browser SVG and only schedules published native formats', () => {
  expect(davebenchFormats(lookup('kevinswiber/mmdflux'))).toEqual(['svg'])
  expect(davebenchFormats(lookup('jaemk/sirene'))).toEqual(['svg', 'png'])
  expect(davebenchFormats(lookup('keonik/eel'))).toEqual(['svg', 'png'])
  expect(davebenchFormats(lookup('yjun1806/ursula-diagram'))).toEqual(['svg', 'png'])
  expect(davebenchFormats(lookup('LinkeTh/zonks'))).toEqual([])
  expect(davebenchFormats(lookup('rickthegreatest/boxmaid'))).toEqual([])
})

test('Node SVG selection skips native CLI projects and explains an explicit CLI request', () => {
  const ids = ['keonik/eel', 'LinkeTh/zonks', 'jaemk/sirene', 'yjun1806/ursula-diagram']
  expect(nodeSvgProjects(nodes, ids)).toEqual(['LinkeTh/zonks', 'yjun1806/ursula-diagram'])
  expect(() => nodeSvgProjects(nodes, ids, true)).toThrow('keonik/eel uses a native CLI')
})

test('render-only APIs document parser scope while native parser candidates stay unassessed', () => {
  for (const id of ['p10node/office-engine', 'szostak.slawomir/seeduml', 'rickthegreatest/boxmaid', 'yungSNAT/ApollinaireASCII']) {
    expect(fidelityNotApplicableReason(lookup(id))).toContain('No public')
  }
  for (const id of ['platformatic/mermaid-blood', 'LinkeTh/zonks', 'yjun1806/ursula-diagram', 'benediktziegler/naiad']) {
    expect(fidelityNotApplicableReason(lookup(id))).toBeUndefined()
  }
})
