import { reserveResultDirectory } from './result-storage.ts'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { assertBenchmarkExecutionAllowed } from '../ci-policy.ts'
import { prepareCommunity } from './community.ts'
import { prepareCommunityBrowsers } from './community-browser.ts'
import { comparisonProjects } from './lineage.ts'
import { tridentDirectory } from './trident-paths.ts'
import type { UnifiedRunOptions } from './types.ts'
import { byteDigest } from '../portable/artifacts.ts'

const usage = `prepare --catalog FROZEN_CATALOG --out FRESH_DIRECTORY [--projects IDS] [--candidate-tarball FILE [--candidate-source-revision FULL_SHA]]
Acquires and installs the catalog version of every selected comparison project
(commands.ts defaults to the regular selection, --all-projects includes the full catalog) with the shared community preparation, without running a benchmark.
Writes FRESH_DIRECTORY/community-prepared.json (the --prepared list for davebench:terminal
and --terminal-prepared for drawing:correctness) and community-browser-prepared.json
(the --prepared list for davebench and drawing:correctness). A project that cannot be
prepared stays in both lists with its error.
For one --projects ID, --candidate-tarball FILE installs an unreleased npm-pack archive.
--candidate-source-revision FULL_SHA records its declared source commit; the archive's
SHA-256 identifies the actual measured bytes. No source workspace is imported.`

export function preparationCandidate(options: Map<string, string>, projects: string[]): UnifiedRunOptions['communityCandidate'] {
  const archive = options.get('--candidate-tarball'), revision = options.get('--candidate-source-revision')
  if (!archive) {
    if (revision) throw Error('--candidate-source-revision requires --candidate-tarball')
    return undefined
  }
  if (projects.length !== 1) throw Error('A candidate tarball requires exactly one selected project')
  if (revision && !/^[a-f0-9]{40}$/.test(revision)) throw Error('Candidate source revision must be a full Git commit')
  const tarball = resolve(archive)
  return { project: projects[0]!, tarball, sha256: byteDigest(tarball), ...(revision ? { sourceRevision: revision } : {}) }
}

export async function main(args = process.argv.slice(2)) {
  if (args.length === 1 && args[0] === '--help') { console.log(usage); return }
  const options = new Map<string, string>()
  for (let i = 0; i < args.length; i += 2) {
    if (!['--catalog', '--out', '--projects', '--candidate-tarball', '--candidate-source-revision'].includes(args[i]!) || !args[i + 1] || options.has(args[i]!)) throw Error('Use ' + usage.split('\n')[0])
    options.set(args[i]!, args[i + 1]!)
  }
  if (!options.has('--catalog') || !options.has('--out')) throw Error('Use ' + usage.split('\n')[0])
  assertBenchmarkExecutionAllowed()
  const catalogFile = resolve(options.get('--catalog')!), out = resolve(options.get('--out')!)
  if (existsSync(out)) throw Error('Choose a fresh output directory')
  const catalog = JSON.parse(readFileSync(catalogFile, 'utf8'))
  const projects = comparisonProjects(catalog, options.get('--projects')?.split(',') ?? catalog.nodes.map((node: { id: string }) => node.id)).included
  if (!projects.length) throw Error('No comparison projects selected')
  const communityCandidate = preparationCandidate(options, projects)
  reserveResultDirectory(out)
  const config = { root: tridentDirectory, harnessRoot: tridentDirectory, out, profile: 'full', rounds: 3, communityCatalogFile: catalogFile, communityProjects: projects, communityCandidate } as UnifiedRunOptions
  // prepareCommunity writes community-prepared.json into out.
  const prepared = await prepareCommunity(config)
  const browsers = await prepareCommunityBrowsers(prepared, config)
  for (const peer of browsers) console.log(peer.node.id + ': ' + (peer.artifact ? 'prepared' : 'not prepared — ' + (peer.error ?? 'no artifact')))
}
if (import.meta.main) await main()
