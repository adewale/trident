import { expect, test } from 'bun:test'
import { sirenCatalog } from '../scripts/prepare-siren.ts'
import { declaredRenderer } from '../unified/declared-adapter.mjs'
import { fidelityNotApplicableReason } from '../unified/mermaid-fidelity/scoring.ts'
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
  expect(fidelityNotApplicableReason(node)).toContain('no public parser-model API')
  const binding = node.benchmark!.api!.svg!
  const call = declaredRenderer({ render: (src: string) => ({ svg: '<svg>' + src + '</svg>', type: 'info' }) }, binding, 'svg')
  expect(call('info')).toBe('<svg>info</svg>')
})

test('refuse other packages and malformed candidate identities', () => {
  expect(() => sirenCatalog({ ...pkg, name: 'pele' }, revision, digest)).toThrow()
  expect(() => sirenCatalog(pkg, 'HEAD', digest)).toThrow()
  expect(() => sirenCatalog(pkg, revision, 'x'.repeat(64))).toThrow()
})
