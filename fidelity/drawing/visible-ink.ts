// Runs in a Chromium page with script and external requests blocked. Ownership
// comes from the independent Drawing observer. Neither SVG IDs nor producer
// metadata establish endpoints. Never edit the mounted drawing.
type Point = { x: number; y: number }
type Box = Point & { width: number; height: number }
type Route = { source: string; target: string; start: Point; end: Point; startMarker: string; endMarker: string }
export type InkInput = { connections: Route[]; nodes: { id: string; box: Box }[]; groups: string[] }
type Side = 'start' | 'end'
export type InkCheck = {
  source: string; target: string; part: 'stroke' | Side
  status: 'visible' | 'missing-content' | 'unassessed'
  pixels?: number; restoredByUnclipping?: number; overlaps?: string[]; reason?: string
}
export interface InkResult { checks: InkCheck[]; unavailable?: string }

export async function visibleInk(input: InkInput): Promise<InkResult> {
  const checks: InkCheck[] = []
  const root = document.querySelector('svg')
  if (!root) throw Error('SVG root not mounted')
  const bounds = root.getBoundingClientRect()
  const width = Math.round(bounds.width * 2), height = Math.round(bounds.height * 2)
  if (!width || !height || width > 8192 || height > 8192 || width * height > 4_000_000 || input.connections.length > 64) {
    return { checks, unavailable: 'Outside the pixel or route budget' }
  }
  if (root.querySelector('foreignObject,image,animate,animateMotion,animateTransform,set,script') || root.getAnimations({ subtree: true }).length || getComputedStyle(root).transform !== 'none') {
    return { checks, unavailable: 'Requires a static, self-contained SVG with no root transform' }
  }
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw Error('No canvas readback')
  const clone = root.cloneNode(true) as SVGSVGElement
  clone.style.setProperty('width', bounds.width + 'px', 'important')
  clone.style.setProperty('height', bounds.height + 'px', 'important')
  const originals = [...root.querySelectorAll('*')]
  const copies = [...clone.querySelectorAll('*')]
  async function raster(elements: Element[] = [], property = '', value = '') {
    const changed = elements.map(element => {
      const copy = copies[originals.indexOf(element)] as SVGElement
      const previous = copy.getAttribute('style')
      copy.style.setProperty(property, value, 'important')
      return { copy, previous }
    })
    const xml = new XMLSerializer().serializeToString(clone)
    for (const { copy, previous } of changed) {
      if (previous === null) copy.removeAttribute('style')
      else copy.setAttribute('style', previous)
    }
    const image = new Image()
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml)
    await image.decode()
    ctx!.fillStyle = 'white'
    ctx!.fillRect(0, 0, width, height)
    ctx!.drawImage(image, 0, 0, width, height)
    return ctx!.getImageData(0, 0, width, height).data
  }
  const base = await raster()
  const geometry = originals.filter((element): element is SVGGeometryElement =>
    element instanceof SVGGeometryElement && element.matches('path,polyline,line,polygon,circle') &&
    !element.closest('defs,marker,clipPath,mask,pattern,symbol'))
  function endpoint(element: SVGGeometryElement, last: boolean) {
    const p = element.getPointAtLength(last ? element.getTotalLength() : 0)
    return p.matrixTransform(element.getScreenCTM()!)
  }
  const close = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y) < 0.25
  const paths = geometry.filter(el => el.matches('path,polyline,line') && el.getScreenCTM() && el.getTotalLength() > 0)
    .map(el => ({ el, start: endpoint(el, false), end: endpoint(el, true) }))
  const routes = input.connections.map(r => paths.filter(p => close(p.start, r.start) && close(p.end, r.end)))
  const leaves = input.nodes.filter(node => !input.groups.includes(node.id))
  for (const [i, route] of input.connections.entries()) {
    const { source, target } = route
    const candidates = routes[i]!
    const unassessed = (part: InkCheck['part'], reason: string) => checks.push({ source, target, part, status: 'unassessed', reason })
    if (candidates.length !== 1) { unassessed('stroke', 'No unique stroke at the two measured endpoints'); continue }
    const stem = candidates[0]!.el
    // Intersections are advisory. The interior of a painted diamond's box
    // need not belong to the diamond. Suppress incidental border contact.
    const others = leaves.filter(n => n.id !== source && n.id !== target)
    const length = stem.getTotalLength()
    const matrix = stem.getScreenCTM()!
    const steps = Math.min(1024, Math.ceil(length * Math.max(Math.hypot(matrix.a, matrix.b), Math.hypot(matrix.c, matrix.d))))
    const overlaps = new Set<string>()
    for (let j = 1; j < steps; j++) {
      const p = stem.getPointAtLength(length * j / steps).matrixTransform(matrix)
      for (const { id, box } of others) {
        if (p.x > box.x + 2 && p.x < box.x + box.width - 2 && p.y > box.y + 2 && p.y < box.y + box.height - 2) overlaps.add(id)
      }
    }
    const changed = (a: Uint8ClampedArray, b: Uint8ClampedArray, hits?: Set<string>) => {
      let count = 0
      for (let k = 0; k < a.length; k += 4) {
        if (Math.abs(a[k]! - b[k]!) <= 16 && Math.abs(a[k + 1]! - b[k + 1]!) <= 16 && Math.abs(a[k + 2]! - b[k + 2]!) <= 16) continue
        count++
        if (!hits) continue
        const x = bounds.left + (k / 4 % width + 0.5) * bounds.width / width
        const y = bounds.top + (Math.floor(k / 4 / width) + 0.5) * bounds.height / height
        for (const { id, box } of others) {
          if (x > box.x + 2 && x < box.x + box.width - 2 && y > box.y + 2 && y < box.y + box.height - 2) hits.add(id)
        }
      }
      return count
    }
    const stroke = changed(base, await raster([stem], 'stroke-opacity', '0'))
    checks.push({ source, target, part: 'stroke', pixels: stroke, status: stroke ? 'visible' : 'missing-content', overlaps: [...overlaps] })
    for (const part of ['start', 'end'] as const) {
      const kind = part === 'start' ? route.startMarker : route.endMarker
      if (kind === 'none') continue
      if (!kind || kind === 'unknown') { unassessed(part, 'No qualified marker shape'); continue }
      const setting = getComputedStyle(stem).getPropertyValue('marker-' + part)
      let glyph: Element
      let without: Uint8ClampedArray
      if (setting && setting !== 'none') {
        const id = /#([^\s)"']+)/.exec(setting)?.[1]
        const def = id && document.getElementById(decodeURIComponent(id))
        if (!def || def.localName !== 'marker' || !root.contains(def)) { unassessed(part, 'No local marker definition'); continue }
        glyph = def
        without = await raster([stem], 'marker-' + part, 'none')
      } else {
        // Inline heads have no marker URL. Require a unique sibling at
        // precisely this endpoint in the same small, text-free edge group.
        const group = stem.parentElement
        const point = route[part]
        const shapes = group?.localName === 'g' && group.children.length <= 4 && !group.querySelector('text')
          ? geometry.filter(el => {
            if (el === stem || el.parentElement !== group) return false
            const r = el.getBoundingClientRect()
            return point.x >= r.left - 2 && point.x <= r.right + 2 && point.y >= r.top - 2 && point.y <= r.bottom + 2
          }) : []
        if (shapes.length !== 1) { unassessed(part, 'No unique inline head'); continue }
        glyph = shapes[0]!
        without = await raster([glyph], 'opacity', '0')
      }
      const hits = new Set<string>()
      const pixels = changed(base, without, hits)
      const clipped = [glyph, ...glyph.querySelectorAll('*')].filter(el => getComputedStyle(el).clipPath !== 'none')
      // Shared definitions may affect several edges. Only attribute a
      // recovered pixel count to a single-use head.
      const single = glyph.localName !== 'marker' || geometry.flatMap(el => {
        const css = getComputedStyle(el)
        return [css.markerStart, css.markerEnd]
      }).filter(s => s === setting).length === 1
      const restored = single && clipped.length ? changed(base, await raster(clipped, 'clip-path', 'none')) : undefined
      checks.push({ source, target, part, pixels, status: pixels ? 'visible' : 'missing-content', restoredByUnclipping: restored, overlaps: [...hits] })
    }
  }
  return { checks }
}
