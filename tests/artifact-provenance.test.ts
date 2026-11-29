import { expect, test } from 'bun:test'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { prepareCommunity, verifyProvidedCommunityArtifact } from '../unified/community.ts'
import { prepareCommunitySource } from '../unified/community-source-prepare.ts'
import { useTempDirs } from './helpers/temp-dir.ts'

const temporary = useTempDirs('trident-artifact-provenance-')
const digest = (bytes: string) => createHash('sha256').update(bytes).digest('hex')
// Source preparation is intentionally forbidden in CI, even with a local fake
// compiler. Keep those production-path reproductions local; receipt admission
// and frozen candidate checks below remain CI-safe.
const localPreparation = test.skipIf(['CI', 'GITHUB_ACTIONS', 'GITLAB_CI', 'BUILDKITE', 'CIRCLECI', 'TF_BUILD', 'JENKINS_URL', 'TEAMCITY_VERSION'].some(name => {
  const value = process.env[name]
  return value !== undefined && value !== '' && !/^(?:0|false|no)$/i.test(value)
}))

function frozenFixture(revision?: string) {
  const root = temporary.dir(), prefix = join(root, 'install'), packageRoot = join(prefix, 'node_modules/fixture'), module = join(packageRoot, 'index.js'), tarball = join(root, 'candidate.tgz')
  mkdirSync(packageRoot, { recursive: true })
  writeFileSync(module, 'export const value = 1')
  writeFileSync(tarball, 'retained candidate bytes')
  writeFileSync(join(packageRoot, 'package.json'), JSON.stringify({ name: 'fixture', version: '2.0.0' }))
  const integrity = 'sha512-' + createHash('sha512').update('retained candidate bytes').digest('base64')
  writeFileSync(join(prefix, 'package-lock.json'), JSON.stringify({ packages: { 'node_modules/fixture': { version: '2.0.0', integrity } } }))
  const node = { id: 'fixture/peer', head: 'a'.repeat(40), roles: ['renderer'], outputs: ['parse'], benchmark: { adapter: 'declared', package: 'fixture', version: '1.0.0' } }
  const candidate = { tarball, sha256: digest('retained candidate bytes'), ...(revision === undefined ? {} : { sourceRevision: revision }) }
  const artifact = { kind: 'node' as const, root: packageRoot, module, version: '2.0.0', sha256: digest('export const value = 1'), integrity, candidate, ...(revision === undefined ? {} : { revision, sourceRevision: revision }) }
  const catalog = join(root, 'catalog.json'), frozen = join(root, 'frozen.json')
  writeFileSync(catalog, JSON.stringify({ nodes: [node] }))
  writeFileSync(frozen, JSON.stringify([{ node, artifact }]))
  return { artifact, async load(requestedRevision?: string) {
    const requested = { ...candidate }; delete requested.sourceRevision
    if (requestedRevision !== undefined) requested.sourceRevision = requestedRevision
    return (await prepareCommunity({ root, out: temporary.dir(), rounds: 1, profile: 'smoke', communityCatalogFile: catalog, communityPreparedFile: frozen, communityProjects: [node.id], communityCandidate: { project: node.id, ...requested } }))[0]!
  } }
}

test('frozen npm candidates bind optional requested source provenance independently of archive identity', async () => {
  const revision = 'a'.repeat(40), declared = frozenFixture(revision), anonymous = frozenFixture()
  expect((await declared.load(revision)).artifact?.revision).toBe(revision)
  for (const request of ['b'.repeat(40), undefined]) {
    const result = await declared.load(request)
    expect(result.artifact).toBeUndefined()
    expect(result.error).toContain('source revision')
  }
  expect((await anonymous.load()).artifact).toBeDefined()
  expect((await anonymous.load(revision)).error).toContain('source revision')
})

test('npm candidate declared provenance is valid and agrees with both artifact revision fields', () => {
  const declared = frozenFixture('a'.repeat(40)).artifact, anonymous = frozenFixture().artifact
  expect(() => verifyProvidedCommunityArtifact(declared)).not.toThrow()
  for (const artifact of [
    { ...declared, revision: 'b'.repeat(40) },
    { ...declared, sourceRevision: 'b'.repeat(40) },
    { ...declared, sourceRevision: undefined },
    { ...anonymous, revision: 'a'.repeat(40) },
    { ...anonymous, sourceRevision: 'a'.repeat(40) },
    { ...declared, candidate: { ...declared.candidate, sourceRevision: '' } },
  ]) expect(() => verifyProvidedCommunityArtifact(artifact)).toThrow('source revision')
})

function sourceFixture(barrier = false) {
  const root = temporary.dir(), remote = join(root, 'remote'), cache = join(root, 'cache'), ready = join(root, 'A-built'), resume = join(root, 'B-copied')
  mkdirSync(remote)
  execFileSync('git', ['init', '--quiet'], { cwd: remote })
  const revisions: Record<string, string> = {}
  for (const label of ['A', 'B']) {
    writeFileSync(join(remote, 'revision.txt'), label)
    execFileSync('git', ['add', '.'], { cwd: remote })
    execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', 'commit', '--quiet', '-m', label], { cwd: remote })
    revisions[label] = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: remote, encoding: 'utf8' }).trim()
  }
  const compiler = join(root, 'cargo.mjs')
  writeFileSync(compiler, `#!/usr/bin/env node
import{mkdirSync,writeFileSync,readFileSync,existsSync}from'node:fs';import{join}from'node:path';
const label=readFileSync('revision.txt','utf8');const output=join(process.env.CARGO_TARGET_DIR,'release');mkdirSync(output,{recursive:true});writeFileSync(join(output,'mmdr'),'REV-'+label);
if(${barrier}&&label==='A'){writeFileSync(${JSON.stringify(ready)},'built');while(!existsSync(${JSON.stringify(resume)}))await new Promise(r=>setTimeout(r,10));}
`, { mode: 0o700 })
  return { root, remote, cache, ready, resume, compiler, revisions, node: (label: string) => ({ id: '1jehuang/mermaid-rs-renderer', release: { commit: revisions[label]! } }) }
}

localPreparation('Rust source revisions own build output through copying after concurrent builds complete', async () => {
  const fixture = sourceFixture(true), previous = process.env.AM_BENCH_CARGO
  process.env.AM_BENCH_CARGO = fixture.compiler
  let first: ReturnType<typeof prepareCommunitySource> | undefined
  try {
    first = prepareCommunitySource(fixture.node('A'), fixture.cache, fixture.remote)
    const deadline = Date.now() + 5000
    while (!existsSync(fixture.ready)) {
      if (Date.now() > deadline) throw Error('First build did not reach the copy barrier')
      await new Promise(resolve => setTimeout(resolve, 10))
    }
    const second = await prepareCommunitySource(fixture.node('B'), fixture.cache, fixture.remote)
    writeFileSync(fixture.resume, 'copied')
    const firstArtifact = await first
    expect(readFileSync(firstArtifact.executable, 'utf8')).toBe('REV-A')
    expect(readFileSync(second.executable, 'utf8')).toBe('REV-B')
    expect(firstArtifact.sha256).not.toBe(second.sha256)
  } finally {
    writeFileSync(fixture.resume, 'cleanup')
    if (first) await first.catch(() => {})
    if (previous === undefined) delete process.env.AM_BENCH_CARGO; else process.env.AM_BENCH_CARGO = previous
  }
})

test('legacy shared-target Rust receipts cannot be admitted as frozen artifacts', () => {
  const root = temporary.dir(), executable = join(root, 'mmdr')
  writeFileSync(executable, 'REV-B')
  const artifact = { kind: 'cli' as const, executable, args: [], input: 'stdin' as const, format: 'svg' as const, version: 'git-' + 'a'.repeat(12), revision: 'a'.repeat(40), sha256: digest('REV-B'), sourceRoot: root, buildCommand: ['cargo', 'build', '--release', '--bin', 'mmdr'], boundary: 'cold-public-cli' as const, defaults: 'old receipt' }
  expect(() => verifyProvidedCommunityArtifact(artifact)).toThrow('build recipe')
})

localPreparation('legacy shared-target Rust receipts require a rebuild', async () => {
  const fixture = sourceFixture(), revision = fixture.revisions.A!, directory = join(fixture.cache, `1jehuang--mermaid-rs-renderer@${revision}`), executable = join(directory, 'bin/mmdr'), previous = process.env.AM_BENCH_CARGO
  mkdirSync(join(directory, 'bin'), { recursive: true }); writeFileSync(executable, 'REV-B')
  const old = { kind: 'cli' as const, executable, args: [], input: 'stdin' as const, format: 'svg' as const, version: `git-${revision.slice(0, 12)}`, revision, sha256: digest('REV-B'), sourceRoot: join(directory, 'source'), buildCommand: ['cargo', 'build', '--release', '--bin', 'mmdr'], boundary: 'cold-public-cli' as const, defaults: 'old receipt' }
  writeFileSync(join(directory, 'artifact.json'), JSON.stringify(old))
  expect(() => verifyProvidedCommunityArtifact(old)).toThrow('build recipe')
  process.env.AM_BENCH_CARGO = fixture.compiler
  try {
    const rebuilt = await prepareCommunitySource(fixture.node('A'), fixture.cache, fixture.remote)
    expect(readFileSync(rebuilt.executable, 'utf8')).toBe('REV-A')
    expect(rebuilt.sha256).not.toBe(old.sha256)
    expect(() => verifyProvidedCommunityArtifact(rebuilt)).not.toThrow()
  } finally { if (previous === undefined) delete process.env.AM_BENCH_CARGO; else process.env.AM_BENCH_CARGO = previous }
})
