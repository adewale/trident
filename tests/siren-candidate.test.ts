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
  const archived = [
    ['9134a70d9b19d9623b2e4f630064312d4d40022c', 'e23be98c5f0e2c051a3c30d5ab095e56c75402ec451bc9de23a61be1fef1614b'],
    ['0711abfa2145df35a96c5cb02c936ec080789085', 'ad3ac55594df2f34fb828465f27a8a461e5c170aa1832e9d7fbbd6e460f3485d'],
  ] as const
  for (const [commit, sha] of archived) {
    expect(unreviewedViewGap('adewale/siren', pkg.version, commit, undefined, sha)).toBeUndefined()
    expect(unreviewedViewGap('adewale/siren', pkg.version, revision, undefined, sha)).toContain('not reviewed')
    expect(unreviewedViewGap('adewale/siren', pkg.version, commit, undefined, digest)).toContain('not reviewed')
    expect(unreviewedViewGap('adewale/siren', pkg.version, commit)).toContain('not reviewed')
    for (const [other] of archived) {
      if (other !== commit) expect(unreviewedViewGap('adewale/siren', pkg.version, other, undefined, sha)).toContain('not reviewed')
    }
  }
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

test('Siren 0.0.1 requires the reviewed prerelease bytes and source together', () => {
  const commit = 'dabb458e8f9ea4f94098627c8e195bc2a58246ba'
  const sha = 'a7de325e2723d9371183b36c0b649f9b97acdf7a24f8bfc08480e76feda5f3c6'
  const gap = (revision?: string, archive?: string) => unreviewedViewGap('adewale/siren', '0.0.1', revision, undefined, archive)
  expect(gap(commit, sha)).toBeUndefined()
  expect(gap(commit)).toContain('not reviewed')
  expect(gap(undefined, sha)).toContain('not reviewed')
  expect(gap(revision, sha)).toContain('not reviewed')
  expect(gap(commit, digest)).toContain('not reviewed')
  expect(unreviewedViewGap('adewale/siren', pkg.version, commit, undefined, sha)).toContain('not reviewed')
})
