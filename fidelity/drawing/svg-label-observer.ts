import { inspectFidelityPaint } from '../paint.ts'

export const svgLabelProfile = 'svg-label-paint-v10'
export const labelPaintCriteria = ['visible-authored-labels', 'labels-within-canvas', 'unclipped-authored-labels', 'paint-opacity-and-color'] as const
type Status = 'passed' | 'failed' | 'unavailable'
export interface SvgLabelEvidence { criterion: typeof labelPaintCriteria[number]; status: Status; actual?: unknown; scope?: string }
let source: Promise<string> | undefined

/** Keep a single observer implementation. Minify its serialized function once,
 * and retain the label profile's paint/visibility safeguards in the browser. */
export function labelObserverSource() {
  return source ??= import('esbuild').then(({ transformSync }) => transformSync('(' + inspectFidelityPaint.toString() + ')', { minifyIdentifiers: true, minifyWhitespace: true, minifySyntax: false, treeShaking: false, target: 'es2022' }).code.replace(/;\s*$/, ''))
}
/** CSS generic families always resolve to some installed face. */
export const genericFontFamilies = ['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif', 'ui-monospace', 'ui-rounded', 'emoji', 'math', 'fangsong'] as const
export interface LabelFont { label: string; fonts: { family: string; available: boolean | null }[] }
/** In the page: the primary (first) computed font family of each label's original
 * SVG or HTML text, and whether this browser can draw it. A family is unavailable
 * when text set in "<family>", <generic> measures exactly as <generic> alone for
 * monospace, serif and sans-serif; a webfont face of that family that is loaded
 * makes it available, one still pending leaves availability unknown. */
export function labelFontOperation(input: { labels: readonly string[]; generic: readonly string[] }): LabelFont[] | null {
  const svg = document.querySelector('svg')
  if (!svg) return null
  const normalize = (value: string) => value.normalize('NFC').replace(/\s+/g, '')
  const candidates = [...svg.querySelectorAll('text'), ...svg.querySelectorAll('tspan'), ...svg.querySelectorAll('foreignObject *')]
  const primary = (list: string) => { const match = /^\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|([^,]*))/.exec(list); return (match?.[1] ?? match?.[2] ?? match?.[3] ?? '').replace(/\\(.)/g, '$1').trim() }
  const context = document.createElement('canvas').getContext('2d')
  const sample = 'mmmmmmmmmmlli WWW@#0123456789 abcdefghijklmnopqrstuvwxyz ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const cache = new Map<string, boolean | null>()
  const available = (family: string): boolean | null => {
    if (!family) return null
    if (input.generic.includes(family.toLowerCase())) return true
    if (cache.has(family)) return cache.get(family)!
    let result: boolean | null = null
    const faces = [...document.fonts].filter(face => primary(face.family).toLowerCase() === family.toLowerCase())
    if (faces.some(face => face.status === 'loaded')) result = true
    else if (faces.some(face => face.status === 'loading' || face.status === 'unloaded')) result = null
    else if (context) {
      const quoted = '"' + family.replace(/["\\]/g, '\\$&') + '"'
      // An assignment the canvas rejects leaves the 1px sentinel: no comparison.
      const width = (font: string) => { context.font = '1px monospace'; context.font = '72px ' + font; return context.font.startsWith('72px') ? context.measureText(sample).width : NaN }
      const comparisons = ['monospace', 'serif', 'sans-serif'].map(base => [width(quoted + ', ' + base), width(base)] as const)
      result = comparisons.some(([a, b]) => !Number.isFinite(a) || !Number.isFinite(b)) ? null : comparisons.some(([a, b]) => a !== b)
    }
    cache.set(family, result)
    return result
  }
  return input.labels.map(label => {
    const wanted = normalize(label), exact = candidates.filter(element => normalize(element.textContent ?? '') === wanted)
    const matches = exact.length ? exact : candidates.filter(element => normalize(element.textContent ?? '').includes(wanted))
    const families = [...new Set(matches.map(element => primary(getComputedStyle(element).fontFamily)))]
    return { label, fonts: families.map(family => ({ family, available: available(family) })) }
  })
}

const fontDependentScope = 'Declared font '
export const isFontDependentClipping = (check: SvgLabelEvidence) => check.criterion === 'unclipped-authored-labels' && check.status === 'unavailable' && !!check.scope?.startsWith(fontDependentScope)
/** A clipping failure measured with a fallback face says nothing about the declared
 * face: the precomputed boxes were sized for it. When every clipped label's primary
 * family is missing on this machine, clipping is environment-dependent: unavailable. */
async function scopeFontDependentClipping(page: any, checks: SvgLabelEvidence[]): Promise<SvgLabelEvidence[]> {
  const index = checks.findIndex(check => check.criterion === 'unclipped-authored-labels' && check.status === 'failed')
  const clipped = index < 0 ? [] : checks[index]!.actual
  if (!Array.isArray(clipped) || !clipped.length || !clipped.every(label => typeof label === 'string')) return checks
  let fonts: LabelFont[] | null
  try { fonts = await page.evaluate(labelFontOperation, { labels: [...new Set(clipped as string[])], generic: genericFontFamilies }) } catch { return checks }
  if (!fonts?.length || !fonts.every(label => label.fonts.length && label.fonts.every(font => font.available === false))) return checks
  const missing = [...new Set(fonts.flatMap(label => label.fonts.map(font => font.family)))]
  const scoped: SvgLabelEvidence = { criterion: 'unclipped-authored-labels', status: 'unavailable', actual: { clipped, fonts }, scope: fontDependentScope + missing.map(family => JSON.stringify(family)).join(', ') + ' is not installed on the assessing machine, so the labels were measured in a fallback font; clipping is environment-dependent' }
  return checks.map((check, n) => n === index ? scoped : check)
}

/** Exclude paths as alternative text only in a narrow, geometrically
 * confirmed case. Every path must belong to a simple open connector between
 * distinct labelled boxes, or be a triangular tip attached to its stem.
 * Class names and IDs supply no evidence. Other path alphabets stay unknown. */
export function pathsAreConnectors(edgeCount: number): boolean {
  const svg = document.querySelector('svg')
  if (!svg || !edgeCount || edgeCount > 256 || svg.querySelector('image,use,foreignObject,animate,animateMotion,animateTransform,pattern')) return false
  const paths = [...svg.querySelectorAll('path')].filter(p => !p.closest('defs,marker,clipPath,mask,symbol'))
  if (paths.length < edgeCount || paths.length > 3 * edgeCount) return false
  // Bound the search for a label within each outline. Extra marker artwork
  // may be lettering too, so only plain triangular marker paths qualify.
  if (svg.querySelectorAll('rect').length > 512 || svg.querySelectorAll('text').length > 1024) return false
  for (const marker of svg.querySelectorAll('marker')) {
    const [tip] = marker.children
    if (marker.children.length !== 1 || !(tip instanceof SVGPathElement)) return false
    const d = /^path\("([^"]+)"\)$/.exec(getComputedStyle(tip).d)?.[1]
    if (d?.replace(/[-.,\d\s]/g, '') !== 'MLLZ') return false
  }
  const boxes = [...svg.querySelectorAll('rect')].filter(r => {
    if (r.closest('defs,marker,clipPath,mask,symbol')) return false
    const matrix = r.getScreenCTM(), box = r.getBoundingClientRect(), css = getComputedStyle(r)
    if (!matrix || matrix.b || matrix.c || !box.width || !box.height || css.visibility !== 'visible' || css.display === 'none') return false
    if (css.fill === 'none' && css.stroke === 'none') return false
    return [...(r.parentElement?.querySelectorAll('text') ?? [])].some(text => {
      const t = text.getBoundingClientRect()
      return t.width > 0 && t.height > 0 && t.left >= box.left - 1 && t.right <= box.right + 1 && t.top >= box.top - 1 && t.bottom <= box.bottom + 1
    })
  }).map(r => r.getBoundingClientRect())
  if (boxes.length < 2) return false
  const distance = (p: DOMPoint, q: DOMPoint) => Math.hypot(p.x - q.x, p.y - q.y)
  const owner = (p: DOMPoint) => {
    const candidates = boxes.filter(b => {
      const dx = Math.max(b.left - p.x, p.x - b.right), dy = Math.max(b.top - p.y, p.y - b.bottom)
      return Math.abs(Math.max(dx, dy)) <= 2
    })
    return candidates.length === 1 ? candidates[0] : undefined
  }
  const stems: DOMPoint[][] = [], tips: DOMPoint[][] = []
  for (const path of paths) {
    const css = getComputedStyle(path), matrix = path.getScreenCTM()
    const d = /^path\("([^"]+)"\)$/.exec(css.d)?.[1]
    if (!matrix || !d || css.visibility !== 'visible' || css.display === 'none' || d.match(/m/gi)?.length !== 1) return false
    if (css.fill !== 'none') {
      if (d.replace(/[-.,\d\s]/g, '') !== 'MLLZ') return false
      const numbers = d.match(/-?(?:\d*\.)?\d+/g)?.map(Number)
      if (numbers?.length !== 6) return false
      tips.push([0, 2, 4].map(i => new DOMPoint(numbers[i], numbers[i + 1]).matrixTransform(matrix)))
      continue
    }
    if (css.stroke === 'none' || /z/i.test(d) || d.length > 2048) return false
    const length = path.getTotalLength()
    const pts = Array.from({ length: 13 }, (_, i) => path.getPointAtLength(length * i / 12).matrixTransform(matrix))
    const start = pts[0]!, end = pts.at(-1)!, chord = distance(start, end)
    if (chord < 8) return false
    // A letter outline may have a long stroke. Require progress between
    // the owners throughout the path and reject loops and double-backs.
    let along = -1
    for (const point of pts) {
      const projection = ((point.x - start.x) * (end.x - start.x) + (point.y - start.y) * (end.y - start.y)) / chord
      if (projection < along - .1) return false
      along = projection
    }
    stems.push(pts)
  }
  if (stems.length !== edgeCount) return false
  const used = new Set<DOMPoint[]>()
  function endpoint(end: DOMPoint, adjacent: DOMPoint) {
    const direct = owner(end)
    if (direct) return direct
    for (const triangle of tips) {
      if (used.has(triangle)) continue
      for (let i = 0; i < 3; i++) {
        const point = triangle[i]!, a = triangle[(i + 1) % 3]!, b = triangle[(i + 2) % 3]!
        const base = new DOMPoint((a.x + b.x) / 2, (a.y + b.y) / 2), reach = distance(base, point)
        if (reach < 2 || reach > 24 || distance(a, b) > 2 * reach || distance(base, end) > 2) continue
        const alignment = ((point.x - base.x) * (end.x - adjacent.x) + (point.y - base.y) * (end.y - adjacent.y)) / (reach * distance(end, adjacent))
        const box = owner(point)
        if (box && alignment > .95) { used.add(triangle); return box }
      }
    }
    return undefined
  }
  return stems.every(pts => {
    const left = endpoint(pts[0]!, pts[1]!), right = endpoint(pts.at(-1)!, pts.at(-2)!)
    return left && right && left !== right
  }) && used.size === tips.length
}

export async function observeSvgLabelEvidence(page: any, family: string, labels: readonly string[], edgeCount = 0): Promise<SvgLabelEvidence[]> {
  const checks = await scopeFontDependentClipping(page, await observePaintEvidence(page, family, labels))
  const visible = checks.find(c => c.criterion === 'visible-authored-labels')
  if (edgeCount && visible?.status === 'unavailable' && Array.isArray(visible.actual) && visible.actual.some(item => item.count === 0) && await page.evaluate(pathsAreConnectors, edgeCount)) {
    visible.status = 'failed'
    visible.scope = 'A required label is absent. All alternative paths are attached connectors or marker tips between labelled boxes.'
  }
  return checks
}
async function observePaintEvidence(page: any, family: string, labels: readonly string[]): Promise<SvgLabelEvidence[]> {
  const observer = await labelObserverSource()
  const input = JSON.stringify({ family, expected: { labels }, profile: 'labels' })
  return await page.evaluate(`(async () => {
    if (document.querySelectorAll('svg *').length > 16384 || ${labels.length} > 256) return ${JSON.stringify(labelPaintCriteria)}.map(criterion => ({criterion, status:'unavailable', scope:'Label observer work limit exceeded'}));
    const evidence = await (${observer})(${input});
    return ${JSON.stringify(labelPaintCriteria)}.map(criterion => {
      const matches = evidence.checks.filter(check => check.criterion === criterion);
      return matches.length === 1 ? matches[0] : {criterion, status:'unavailable', scope:'Observer did not return one unambiguous criterion'};
    });
  })()`)
}
export async function observeSvgLabels(page: any, family: string, labels: readonly string[]) {
  return Object.fromEntries((await observeSvgLabelEvidence(page, family, labels)).map(check => [check.criterion, check.status])) as Partial<Record<typeof labelPaintCriteria[number], Status>>
}
