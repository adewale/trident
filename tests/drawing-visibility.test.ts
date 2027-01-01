import { expect, test } from 'bun:test'
import { chromium } from 'playwright'
import { chromiumExecutable } from './helpers/environment.ts'
import { structureControlCase as graph, structureControlSvg } from '../fidelity/drawing/structure-controls.ts'
import { observeVisibility, observationError } from '../fidelity/drawing/visibility.ts'
import { visibleInk } from '../fidelity/drawing/visible-ink.ts'
import { DrawingTimeout } from '../fidelity/drawing/deadline.ts'

test('final pixels distinguish covered or clipped arrowheads, missing routes and reversed topology', async () => {
  const browser = await chromium.launch({ headless: true, executablePath: chromiumExecutable })
  try {
    const ctx = await browser.newContext({ javaScriptEnabled: false })
    await ctx.route('**/*', route => route.abort())
    const svg = structureControlSvg()
    const inspect = (text: string) => observeVisibility(ctx, graph, text, 5000)
    const positive = await inspect(svg)
    expect(positive).toMatchObject({ status: 'observed', topology: 'passed' })
    expect(positive.ink?.checks.map(c => [c.part, c.status])).toEqual([['stroke', 'visible'], ['end', 'visible'], ['stroke', 'visible'], ['end', 'visible']])
    const covered = await inspect(svg.replace('</svg>', '<rect x="140" y="20" width="14" height="10" fill="white"/></svg>'))
    expect(covered.ink?.checks.find(c => c.part === 'end')).toMatchObject({ status: 'missing-content', pixels: 0 })
    const clipped = await inspect(svg.replace('<path d="M0 0', '<path style="clip-path:inset(100%)" d="M0 0'))
    expect(clipped.status).toBe('missing-content')
    expect((await inspect(svg.replace(' marker-end="url(#arrow)"', ''))).status).toBe('missing-content')
    expect((await inspect(svg.replace('M70 25 L150 25', 'M150 25 L70 25'))).status).toBe('topology-conflict')
    expect((await inspect(svg.replace(/<path d="M70[^>]+\/>/, ''))).status).toBe('missing-content')
    expect((await inspect(svg)).status).toBe('observed')
    expect(ctx.pages()).toHaveLength(0)
  } finally { await browser.close() }
}, 30000)

test('observer exceptions and deadlines are never evidence of missing content', () => {
  expect(observationError(Error('readback'))).toMatchObject({ status: 'observation-error', detail: 'Error: readback' })
  expect(observationError(new DrawingTimeout('Visibility pixels', 2, performance.now()))).toMatchObject({ status: 'observation-error', timeout: { budgetMs: 2 } })
})


test('replay isolates clips and overlaps with unrelated interiors without mutating the drawing', async () => {
  const browser = await chromium.launch({ headless: true, executablePath: chromiumExecutable })
  try {
    const page = await browser.newPage({ javaScriptEnabled: false })
    const input = {
      connections: [{ source: 'Alpha', target: 'Beta', start: { x: 70, y: 25 }, end: { x: 150, y: 25 }, startMarker: 'none', endMarker: 'arrow' }],
      nodes: [{ id: 'Other', box: { x: 136, y: 16, width: 19, height: 20 } }],
      groups: [],
    }
    const svg = structureControlSvg().replace(/<path d="M210[^>]+\/>/, '')
    await page.setContent('<style>body{margin:0}</style>' + svg)
    const before = await page.content()
    const result = await page.evaluate(visibleInk, input)
    expect(result.checks.map(c => c.overlaps)).toEqual([['Other'], ['Other']])
    expect(await page.content()).toEqual(before)
    await page.setContent(before.replace('<path d="M0 0', '<path style="clip-path:inset(100%)" d="M0 0'))
    const clipped = await page.evaluate(visibleInk, input)
    expect(clipped.checks[1]?.restoredByUnclipping).toBeGreaterThan(0)
    const huge = await page.evaluate(visibleInk, { ...input, connections: Array(65).fill(input.connections[0]) })
    expect(huge).toMatchObject({ checks: [], unavailable: 'Outside the pixel or route budget' })
  } finally { await browser.close() }
}, 30000)
