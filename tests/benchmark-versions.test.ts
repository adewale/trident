import { expect, test } from 'bun:test'
import { assertCurrentBenchmarkArtifact, verifyBenchmarkArtifact, latestBenchmarkRenderingArtifact, refreshBenchmarkVersions, versionChanges } from '../unified/benchmark-versions.ts'
import { verifyCommunityBrowser } from '../unified/community-browser.ts'
import { createHash } from 'node:crypto'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { useTempDirs } from './helpers/temp-dir.ts'
import { extraPackagePreparation } from '../unified/community-extra-adapters.mjs'
import type { CommunityNode } from '../unified/community-types.ts'

const node = <T extends object = object>(id: string, benchmark: any, extra: T = {} as T): CommunityNode & { benchmark: any } & T => ({ id, outputs: ['svg'], roles: ['observed'], benchmark, ...extra })
const npm = (version: string) => ({ 'dist-tags': { latest: version }, versions: { [version]: { dist: { integrity: 'sha512-fixture' } } }, time: { [version]: '2026-11-01' } })
const temp = useTempDirs('prepared-benchmark-')

test('collector admission verifies the actual module and browser bytes even when versions still match', () => {
  const root = temp.dir(), module = join(root, 'entry.js'), original = 'export const ready = true'
  writeFileSync(module, original)
  const sha256 = createHash('sha256').update(original).digest('hex')
  const selected = node('fixture/peer', { adapter: 'declared', version: '1.0.0' })
  const peer: any = { node: selected, artifact: { kind: 'node', module, version: '1.0.0', sha256 } }
  const browser: any = { root, entry: 'entry.js', artifactSha256: sha256, files: [{ path: module, sha256 }] }
  verifyBenchmarkArtifact(peer, selected); verifyCommunityBrowser(browser)
  writeFileSync(module, 'export const ready = false')
  expect(() => verifyBenchmarkArtifact(peer, selected)).toThrow('digest mismatch')
  expect(() => verifyCommunityBrowser(browser)).toThrow('asset changed')
})

test('version changes include native releases, unchanged-version distribution revisions and companions', () => {
  const before = { nodes: [node('cli', { adapter: 'source-cli' }, { release: { tag: 'v1.0.0', commit: 'a'.repeat(40) } }), node('dist', { adapter: 'franken' }, { distribution: { version: '1.0.0', revision: 'a'.repeat(40) } }), node('npm', { version: '1.0.0', operationPackages: [{ package: 'helper', version: '1.0.0' }] })] }
  const after: any = structuredClone(before)
  after.nodes[0]!.release = { tag: 'v2.0.0', commit: 'b'.repeat(40) }
  after.nodes[1]!.distribution.revision = 'b'.repeat(40)
  after.nodes[2]!.benchmark.operationPackages[0].version = '2.0.0'
  expect(versionChanges(before, after, ['cli', 'dist', 'npm']).map(row => row.project)).toEqual(['cli', 'dist', 'npm'])
})

test('fresh selection replaces old pins, keeps Mermaid at the oracle pin, freezes companions and leaves historical catalog untouched', async () => {
  const { MERMAID_ORACLE_PIN } = await import('../portable/mermaid-oracle.ts')
  const original = { nodes: [node('fixture/peer', { adapter: 'published-extra', package: 'peer', version: '1.0.0', operationPackages: [{ package: 'helper', version: '1.0.0', operation: 'layout' }] }), node('mermaid-js/mermaid', { adapter: 'mermaid', package: 'mermaid', version: '1.0.0' })] }
  const result = await refreshBenchmarkVersions(original, original.nodes.map(n => n.id), { json: async url => (url.endsWith('/mermaid') ? npm(MERMAID_ORACLE_PIN.version) : npm(url.endsWith('/helper') ? '3.0.0' : '2.0.0')), refs: async () => { throw Error('Unexpected source call') } })
  expect(result.report.complete).toBe(true)
  expect(result.catalog.nodes.map(n => n.benchmark.version)).toEqual(['2.0.0', MERMAID_ORACLE_PIN.version])
  expect(result.catalog.nodes[0]!.benchmark.operationPackages[0].version).toBe('3.0.0')
  expect(original.nodes[0]!.benchmark.version).toBe('1.0.0')
  expect(original.nodes[0]!.benchmark.operationPackages[0].version).toBe('1.0.0')
})

test('release selection dereferences annotated stable tags rather than selecting a prerelease', async () => {
  const sha = 'a'.repeat(40), peeled = 'b'.repeat(40)
  const original = { nodes: [node('fixture/cli', { adapter: 'source-cli' })] }
  const result = await refreshBenchmarkVersions(original, ['fixture/cli'], { json: async () => { throw Error('Unexpected registry call') }, refs: async () => `${sha}\trefs/tags/v1.0.0\n${sha}\trefs/tags/v2.0.0\n${peeled}\trefs/tags/v2.0.0^{}\n${sha}\trefs/tags/v3.0.0-rc.1\n` })
  expect(result.report.complete).toBe(true)
  expect(result.catalog.nodes[0]!.release).toEqual({ tag: 'v2.0.0', commit: peeled })
})

test('a repository-hosted distribution follows current shipped files even when its version number has not changed', async () => {
  const original = { nodes: [node('fixture/franken', { adapter: 'franken' }, { distribution: { version: '2.0.0', revision: 'a'.repeat(40), wasmSha256: 'obsolete' } })] }
  const result = await refreshBenchmarkVersions(original, ['fixture/franken'], { json: async () => ({ version: '2.0.0' }), refs: async (_repo, pattern) => { expect(pattern).toBe('HEAD'); return `${'b'.repeat(40)}\tHEAD\n` } })
  expect(result.report.complete).toBe(true)
  expect(result.catalog.nodes[0]!.distribution.revision).toBe('b'.repeat(40))
  expect(result.catalog.nodes[0]!.distribution).not.toHaveProperty('wasmSha256')
})

test('registry errors and newly published unbound CLIs block selection rather than silently reusing old releases', async () => {
  const original = { nodes: [node('fixture/npm', { adapter: 'published-extra', package: 'peer', version: '1.0.0' }), node('fixture/cli', { adapter: 'source-cli', cliRelease: { repository: 'fixture/cli', version: '1.0.0', revision: 'a'.repeat(40) } })] }
  const result = await refreshBenchmarkVersions(original, original.nodes.map(n => n.id), { json: async () => { throw Error('registry offline') }, refs: async () => `${'b'.repeat(40)}\trefs/tags/v2.0.0\n` })
  expect(result.report.complete).toBe(false)
  expect(result.catalog.nodes[0]!.benchmark.preparationError).toContain('registry offline')
  expect(result.catalog.nodes[1]!.benchmark.preparationError).toContain('refusing the old CLI')
})

test('cached packages, source revisions and pipeline companions must match newly selected artifacts', () => {
  const selected = node('fixture/peer', { adapter: 'published-extra', package: 'peer', version: '2.0.0', operationPackages: [{ package: 'helper', version: '2.0.0' }] })
  const peer: any = { node: selected, artifact: { kind: 'node', version: '1.0.0' } }
  expect(() => assertCurrentBenchmarkArtifact(peer, selected)).toThrow('stale prepared artifact')
  peer.artifact.version = '2.0.0'
  expect(() => assertCurrentBenchmarkArtifact(peer, selected)).toThrow('prepared companion')
  peer.artifact.adapterCompanions = [{ name: 'helper', version: '2.0.0' }]
  expect(() => assertCurrentBenchmarkArtifact(peer, selected)).not.toThrow()
  peer.browser = { version: '1.0.0' }
  expect(() => assertCurrentBenchmarkArtifact(peer, selected)).toThrow('prepared browser version')
  delete peer.browser
  const source = node('fixture/source', { adapter: 'extra-source', sourcePin: 'b'.repeat(40) })
  expect(() => assertCurrentBenchmarkArtifact({ node: source, artifact: { kind: 'node', version: 'git-fixture', sourceRevision: 'a'.repeat(40) } }, source)).toThrow('source revision differs')
  const cli = node('fixture/native', { adapter: 'published-extra', package: 'native', version: '2.0.0', cliRelease: { version: '2.0.0', revision: 'b'.repeat(40) } })
  expect(() => assertCurrentBenchmarkArtifact({ node: cli, artifact: { kind: 'node', version: '2.0.0', additionalCli: [{ id: 'native-release', outputs: ['terminal'], artifact: { kind: 'cli', version: '1.0.0', revision: 'a'.repeat(40) } }] } }, cli)).toThrow('prepared native CLI')
})

test('source-only projects resolve current HEAD without inventing a release version', async () => {
  const original = { nodes: [node('fixture/source', { adapter: 'extra-source', sourcePin: 'a'.repeat(40) })] }
  const result = await refreshBenchmarkVersions(original, ['fixture/source'], { json: async () => ({}), refs: async () => `${'b'.repeat(40)}\tHEAD\n` })
  expect(result.catalog.nodes[0]!.benchmark.sourcePin).toBe('b'.repeat(40))
  expect(result.report.rows[0]!.registry).toBe('source-head')
  expect(result.report.rows[0]!.version).toBeUndefined()
})

test('the Crafter preparation installs selected companion versions rather than historical recipe constants', () => {
  const plan = extraPackagePreparation('@crafter/mermaid-renderer', { operationPackages: [{ package: '@crafter/mermaid-layout', version: '0.0.4' }, { package: '@crafter/mermaid-themes', version: '0.0.4' }] })
  expect(plan.companions).toContain('@crafter/mermaid-layout@0.0.4')
  expect(plan.companions).toContain('@crafter/mermaid-themes@0.0.4')
  expect(plan.overrides!['@crafter/mermaid-cli']['@crafter/mermaid-layout']).toBe('0.0.4')
})

test('a newer native rendering release replaces an older SDK and an unavailable new CLI cannot fall back to the old SDK', () => {
  const native: any = { kind: 'cli', version: '0.9.3', revision: 'b'.repeat(40) }
  const peer: any = { node: node('fixture/merman', { adapter: 'merman', version: '0.9.2', cliRelease: { version: '0.9.3', revision: native.revision, outputs: { svg: {}, png: {} } } }), artifact: { kind: 'node', version: '0.9.2', additionalCli: [{ id: 'native-release', artifact: native }] } }
  expect(latestBenchmarkRenderingArtifact(peer)).toBe(native)
  expect(() => assertCurrentBenchmarkArtifact({ node: peer.node, artifact: native }, peer.node)).not.toThrow()
  peer.artifact.additionalCli = []
  expect(() => latestBenchmarkRenderingArtifact(peer)).toThrow('refusing older SDK')
})

test('versions --since lists only the selected projects whose frozen artifact changed', () => {
  const node = (id: string, benchmark: any, extra: any = {}) => ({ id, benchmark, ...extra }) as any
  const before = { nodes: [node('a', { version: '1.0.0' }), node('b', { version: '2.0.0' }), node('c', { sourcePin: 'x'.repeat(40) }), node('d', { adapter: 'franken' }, { distribution: { version: '0.4.0' } }), node('e', { version: '1.0.0' })] }
  const after = { nodes: [node('a', { version: '1.0.0' }), node('b', { version: '2.1.0' }), node('c', { sourcePin: 'y'.repeat(40) }), node('d', { adapter: 'franken' }, { distribution: { version: '0.5.0' } }), node('e', { version: '9.9.9' })] }
  expect(versionChanges(before, after, ['a', 'b', 'c', 'd'])).toEqual([{ project: 'b', previous: '2.0.0', current: '2.1.0' }, { project: 'c', previous: 'x'.repeat(40), current: 'y'.repeat(40) }, { project: 'd', previous: '0.4.0', current: '0.5.0' }])
})

test("Mermaid's row stays at the oracle pin and its newest release is only reported", async () => {
  const { MERMAID_ORACLE_PIN } = await import('../portable/mermaid-oracle.ts')
  const pin = MERMAID_ORACLE_PIN.version
  const catalog = { nodes: [{ id: 'mermaid-js/mermaid', benchmark: { adapter: 'mermaid', package: 'mermaid', outputs: ['svg'], version: '12.1.0' }, packages: [{ name: 'mermaid', version: '12.1.0' }] }] } as any
  const registry = { 'dist-tags': { latest: '99.0.0' }, versions: { [pin]: { dist: { integrity: 'sha512-pin' } }, '99.0.0': { dist: { integrity: 'sha512-new' } } }, time: { [pin]: '2026-10-01T00:00:00Z' } }
  const result = await refreshBenchmarkVersions(catalog, ['mermaid-js/mermaid'], { json: async () => registry, refs: async () => { throw Error('Unexpected source call') } })
  expect(result.catalog.nodes[0].benchmark.version).toBe(pin)
  expect(result.catalog.nodes[0].packages[0].version).toBe(pin)
  expect(result.report.rows[0]).toMatchObject({ registry: 'oracle-pin', version: pin, previousVersion: '12.1.0', latestPublished: '99.0.0', integrity: 'sha512-pin' })
})

test('a distribution whose default branch carries an untagged version follows the CLI release instead', async () => {
  const head = 'b'.repeat(40), tagged = 'c'.repeat(40)
  const cliRelease = { repository: 'fixture/franken', tag: 'v0.4.0', version: '0.4.0', revision: tagged, outputs: { terminal: {} } }
  const original = { nodes: [node('fixture/franken', { adapter: 'franken', cliRelease }, { distribution: { version: '0.4.0', revision: tagged } })] }
  const result = await refreshBenchmarkVersions(original, ['fixture/franken'], {
    json: async url => ({ version: url.includes(head) ? '0.5.0' : '0.4.0' }),
    refs: async (_repo, pattern) => (pattern === 'HEAD' ? `${head}\tHEAD\n` : `${tagged}\trefs/tags/v0.4.0\n`),
  })
  expect(result.report.complete).toBe(true)
  expect(result.catalog.nodes[0]!.distribution).toMatchObject({ version: '0.4.0', revision: tagged })
})

test('a packed candidate is admitted at its own version while measured bytes and source identity remain checked', async () => {
  const { preparationCandidate } = await import('../unified/prepare-artifacts.ts')
  const root = temp.dir(), tarball = join(root, 'candidate.tgz'), module = join(root, 'index.js')
  writeFileSync(tarball, 'candidate archive bytes'); writeFileSync(module, 'export const value = 1')
  const revision = 'a'.repeat(40)
  const candidate = preparationCandidate(new Map([['--candidate-tarball', tarball], ['--candidate-source-revision', revision]]), ['fixture/peer'])!
  const selected = node('fixture/peer', { adapter: 'declared', package: 'fixture', version: '1.0.0' })
  const peer: any = { node: selected, artifact: { kind: 'node', module, version: '2.0.0', revision, sourceRevision: revision, sha256: createHash('sha256').update('export const value = 1').digest('hex'), candidate } }
  expect(() => verifyBenchmarkArtifact(peer, selected)).not.toThrow()
  peer.artifact.revision = 'b'.repeat(40)
  expect(() => verifyBenchmarkArtifact(peer, selected)).toThrow('provenance')
  peer.artifact.revision = revision; writeFileSync(tarball, 'changed bytes')
  expect(() => verifyBenchmarkArtifact(peer, selected)).toThrow('SHA-256')
  expect(() => preparationCandidate(new Map([['--candidate-tarball', tarball]]), ['one', 'two'])).toThrow('exactly one')
  expect(() => preparationCandidate(new Map([['--candidate-source-revision', revision]]), ['one'])).toThrow('requires')
})

test('Mermaid 13 resolves its own npm major line without moving or aliasing the syntax oracle', async () => {
  const { MERMAID_ORACLE_PIN } = await import('../portable/mermaid-oracle.ts')
  const { assertBenchmarkSetVersions } = await import('../tool-versions.ts')
  const { projectSupport } = await import('../unified/support.ts')
  const catalog = { nodes: [node('mermaid-js/mermaid', { adapter: 'mermaid', package: 'mermaid' }), node('mermaid-js/mermaid@13', { adapter: 'mermaid', package: 'mermaid', version: '13.0.0', versionMajor: 13 }, { relation: 'release-line' })] }
  const registry = { 'dist-tags': { latest: '14.0.0' }, versions: Object.fromEntries([MERMAID_ORACLE_PIN.version, '13.0.0', '13.1.0', '13.2.0-beta.1', '14.0.0'].map(version => [version, { dist: { integrity: 'sha512-' + version } }])) }
  const result = await refreshBenchmarkVersions(catalog, catalog.nodes.map(n => n.id), { json: async () => registry, refs: async () => { throw Error('Unexpected source call') } })
  expect(result.report.complete).toBe(true)
  expect(result.catalog.nodes.map(n => n.benchmark.version)).toEqual([MERMAID_ORACLE_PIN.version, '13.1.0'])
  expect(assertBenchmarkSetVersions(result.catalog.nodes.map(n => ({ tool: n.id, version: n.benchmark.version, source: 'frozen selection' })))).toHaveLength(2)
  expect(() => assertBenchmarkSetVersions([{ tool: 'mermaid', version: '13.1.0', source: 'wrong package-keyed oracle claim' }])).toThrow('Benchmark set requires')
  expect(projectSupport(result.catalog.nodes[1]!).suites['upstream-original'].state).toBe('reference-only')
})

test('a renderer shipped in a host release uses the peeled tag and never HEAD', async () => {
  const commit = 'a'.repeat(40)
  const host = node('fixture/host', { adapter: 'extra-source', sourcePolicy: 'stable-tag' })
  const result = await refreshBenchmarkVersions({ nodes: [host] }, [host.id], {
    json: async () => { throw Error('Unexpected registry call') },
    refs: async (_, pattern) => {
      expect(pattern).toBe('refs/tags/*')
      return `${'b'.repeat(40)}\trefs/tags/v1.1.0\n${commit}\trefs/tags/v1.1.0^{}\n`
    },
  })
  expect(result.catalog.nodes[0]?.benchmark?.sourcePin).toBe(commit)
  expect(result.report.rows[0]).toMatchObject({ registry: 'git-tag', version: '1.1.0', revision: commit })
})

test('a prefixed CLI selects the newest release of its own package and admits its binary version', async () => {
  const sha = 'a'.repeat(40)
  const cliRelease = { repository: 'fixture/mono', tag: 'tool-v2.10.0', version: '2.10.0', revision: sha }
  const tool = node('fixture/mono', { adapter: 'source-cli', tagPrefix: 'tool-v', cliRelease })
  const result = await refreshBenchmarkVersions({ nodes: [tool] }, [tool.id], {
    json: async () => { throw Error('Unexpected registry call') },
    refs: async () => ['v4.0.0', 'other-v8.1.1', 'tool-v2.9.0', 'tool-v2.10.0', 'tool-v3.0.0-rc1'].map(tag => sha + '\trefs/tags/' + tag).join('\n'),
  })
  expect(result.report.complete).toBe(true)
  expect(result.catalog.nodes[0]!.release).toEqual({ tag: cliRelease.tag, commit: sha })
  expect(result.report.rows.map(r => r.version)).toEqual(['2.10.0', '2.10.0'])
  expect(versionChanges(result.catalog, result.catalog, [tool.id])).toEqual([])
})

test('an unchanged package version cannot move a paired distribution off its release tag', async () => {
  const revision = 'b'.repeat(40)
  const cliRelease = { repository: 'fixture/dist', version: '0.7.0', revision }
  const project = node('fixture/dist', { adapter: 'franken', cliRelease })
  const result = await refreshBenchmarkVersions({ nodes: [project] }, [project.id], {
    json: async () => ({ version: '0.7.0' }),
    refs: async (_, pattern) => pattern === 'HEAD' ? 'a'.repeat(40) + '\tHEAD' : revision + '\trefs/tags/v0.7.0',
  })
  expect(result.catalog.nodes[0]?.distribution?.revision).toBe(revision)
})
