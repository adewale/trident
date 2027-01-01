import { expect, test } from 'bun:test'
import { sirenCatalog } from '../scripts/prepare-siren.ts'
import { declaredRenderer } from '../unified/declared-adapter.mjs'
import { fidelityNotApplicableReason } from '../unified/mermaid-fidelity/scoring.ts'
import { projectPublicDatabase } from '../unified/upstream-fidelity-projection.mjs'
import { unreviewedViewGap } from '../unified/mermaid-fidelity/views/reviewed-versions.mjs'
import { comparisonProjects } from '../unified/lineage.ts'

const pkg = { name: '@adewale/siren', version: '0.1.0-dev.0' }
const revision = 'a'.repeat(40), digest = 'b'.repeat(64)

test('select the Siren port independently and record only its local candidate', () => {
  const { node, catalog, report } = sirenCatalog(pkg, revision, digest)
  const selection = comparisonProjects(catalog, [node.id])
  expect(selection.included).toEqual(['adewale/siren'])
  expect(selection.projects[0]).toMatchObject({ parent: 'obsidianmd/pele', relation: 'port' })
  expect(report.checkedAt).toBe(catalog.benchmarkVersionsCheckedAt)
  expect(report.rows).toEqual([expect.objectContaining({ registry: 'local-candidate', revision, package: pkg.name, version: pkg.version })])
  expect(fidelityNotApplicableReason(node)).toBeUndefined()
  const binding = node.benchmark!.api!.svg!
  const call = declaredRenderer({ render: (src: string) => ({ svg: '<svg>' + src + '</svg>', type: 'info' }) }, binding, 'svg')
  expect(call('info')).toBe('<svg>info</svg>')
})

test('refuse other packages and malformed candidate identities', () => {
  expect(() => sirenCatalog({ ...pkg, name: 'pele' }, revision, digest)).toThrow()
  expect(() => sirenCatalog(pkg, 'HEAD', digest)).toThrow()
  expect(() => sirenCatalog(pkg, revision, 'x'.repeat(64))).toThrow()
})

test('Siren projects only its own supplied model and cannot inherit Pele archive review', () => {
  const raw = {
    type: 'flowchart', direction: 'LR', nodes: new Map([['V', { id: 'V', text: 'local label', classes: [], styles: [] }]]),
    edges: [], classes: new Map(), tooltips: new Map(), subgraphs: [],
  }
  const reject = (reason: string) => { throw Error(reason) }
  const view = projectPublicDatabase('siren', 'flowchart', raw, reject, reject, 'adewale/siren', pkg.version)
  expect(view.getVertices().get('V').text).toEqual('local label')
  expect(unreviewedViewGap('adewale/siren', pkg.version, revision, undefined, digest)).toContain('not reviewed')
  expect(unreviewedViewGap('adewale/siren', '1.13.0', revision, undefined, digest)).toContain('not reviewed')
})

test('a local Siren archive is reviewed only at the verified digest and matching source revision', () => {
  const sha = '1d57661f1c3f932cf8cc2bb91061815156969a21a6f75e16728b2fae775660e8'
  const commit = 'b863686c61850053848e9072d712d45ca3f72c5e'
  expect(unreviewedViewGap('adewale/siren', pkg.version, commit, undefined, sha)).toBeUndefined()
  expect(unreviewedViewGap('adewale/siren', pkg.version, revision, undefined, sha)).toContain('not reviewed')
  expect(unreviewedViewGap('adewale/siren', pkg.version, commit, undefined, digest)).toContain('not reviewed')
  expect(unreviewedViewGap('adewale/siren', pkg.version, commit)).toContain('not reviewed')
})

test('Siren gitGraph observations retain Map identity, commit data and branch lane order', () => {
  const head = { id: 'c', seq: 7, type: 0 }
  const raw = {
    commits: new Map([['c', head]]), branches: new Map([['main', 'c'], ['feature', null]]),
    lanes: ['feature', 'main'], currentBranch: 'main', head, direction: 'TB',
  }
  const reject = (reason: string) => { throw Error(reason) }
  const view = projectPublicDatabase('siren', 'gitgraph', raw, reject, reject, 'adewale/siren', pkg.version)
  expect(view.getCommits()).toBe(raw.commits)
  expect(view.getBranches()).toBe(raw.branches)
  expect(view.getHead()).toBe(head)
  expect(view.getBranchesAsObjArray()).toEqual([{ name: 'feature' }, { name: 'main' }])
})
