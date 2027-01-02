import { campaignArgs, regularCategories } from './unified/regular-projects.ts'
import { TRIDENT_VERSION } from './version.ts'
import { spawnSync } from 'node:child_process'
import { appendFileSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertBenchmarkExecutionAllowed } from './ci-policy.ts'

const directory = dirname(fileURLToPath(import.meta.url))
const help = `Trident — three benchmarks of Mermaid implementations

Regular runs select category leaders. Use --projects IDS to select explicitly
or --all-projects for a full campaign (repeat on setup and collection commands).
  bun commands.ts categories
  bun commands.ts davebench:port --port BUILD_DIR --out FRESH_DIR
  Append --wall-log FILE to a collection to record its end-to-end duration.

Setup:
  node commands.ts mermaid:install [--dir DIRECTORY]
  bun commands.ts upstream:prepare --source PINNED_CHECKOUT --runtime FRESH_DIRECTORY
  bun commands.ts versions --out FRESH_DIRECTORY [--projects IDS]
  bun commands.ts prepare --catalog FROZEN_CATALOG --out FRESH_DIRECTORY [--projects IDS]

Benchmarks:
  bun commands.ts profile:svg --help
  bun commands.ts davebench --out FRESH_DIRECTORY [--prepared FILE] [--projects IDS]
  bun commands.ts davebench:node --prepared FILE --out FRESH_DIRECTORY
  bun commands.ts davebench:terminal --prepared FILE --out FRESH_DIRECTORY
  bun commands.ts davebench:native-png --help
  bun commands.ts drawing:correctness --help
  bun commands.ts drawing:structure --help
  bun commands.ts drawing:visibility --help
  bun commands.ts mermaid:fidelity --help

Results (read existing numbers; launch no renderers):
  bun commands.ts davebench:aa --help
  bun commands.ts campaign:results --help
  bun commands.ts results:snapshot [--check]
  bun commands.ts fidelity:coverage --help
  bun commands.ts layout:observe --run RAW_DRAWING_DIRECTORY --out FRESH_DIRECTORY

Version: node commands.ts --version

Maintainer checks (Bun): test (local full suite), test:ci (CI suite), typecheck, lint

See README.md for the benchmarks and docs/benchmark-results-details.md for methods.
--help starts no benchmark and needs no oracle. Use COMMAND --help for options.
Benchmarks are local operations; Trident refuses to run them in CI.
`
/** Every tests/*.test.ts except the reviewed exclusions, each with its reason, in tests/ci-skip.json. */
export function ciTestFiles(root: string) {
  const skips: Record<string, string> = JSON.parse(readFileSync(resolve(root, 'tests/ci-skip.json'), 'utf8')).skip
  const files = readdirSync(resolve(root, 'tests')).filter(name => name.endsWith('.test.ts')).sort()
  for (const [name, reason] of Object.entries(skips)) if (!files.includes(name + '.test.ts') || !reason.trim()) throw Error('tests/ci-skip.json: ' + name + (reason.trim() ? ' has no test file' : ' has no reason'))
  return files.filter(name => !Object.hasOwn(skips, name.slice(0, -'.test.ts'.length))).map(name => resolve(root, 'tests', name))
}

async function main() {
  const [command, ...args] = process.argv.slice(2)
  if (['--version', 'version'].includes(command ?? '') && args.length === 0) { console.log('Trident ' + TRIDENT_VERSION); return }
  if (!command || command === '--help' || command === 'help') { console.log(help); return }
  if (command === 'categories' && !args.length) {
    for (const [category, project, basis] of regularCategories) console.log([category, project, basis].join('\t'))
    return
  }
  const own: Record<string, { file: string; capability: 'read' | 'prepare' | 'collect'; oracle: boolean }> = {
    'davebench:port': { file: 'unified/davebench-port.ts', capability: 'collect', oracle: true },
    'profile:svg': { file: 'unified/profile-svg.ts', capability: 'collect', oracle: false },
    davebench: { file: 'unified/davebench.ts', capability: 'collect', oracle: false },
    'davebench:aa': { file: 'unified/davebench-aa.ts', capability: 'read', oracle: false },
    'davebench:node': { file: 'unified/davebench-node.ts', capability: 'collect', oracle: true },
    'davebench:terminal': { file: 'unified/davebench-terminal.ts', capability: 'collect', oracle: true },
    'davebench:native-png': { file: 'unified/davebench-native-png.ts', capability: 'collect', oracle: true },
    'drawing:correctness': { file: 'unified/drawing-correctness.ts', capability: 'collect', oracle: true },
    'drawing:visibility': { file: 'unified/drawing-visibility.ts', capability: 'collect', oracle: false },
    'drawing:structure': { file: 'unified/drawing-structure.ts', capability: 'collect', oracle: false },
    'mermaid:fidelity': { file: 'unified/mermaid-fidelity.ts', capability: 'collect', oracle: true },
    'campaign:results': { file: 'unified/three-benchmark-report.ts', capability: 'read', oracle: false },
    versions: { file: 'unified/benchmark-versions.ts', capability: 'prepare', oracle: true },
    prepare: { file: 'unified/prepare-artifacts.ts', capability: 'prepare', oracle: false },
    'upstream:prepare': { file: 'unified/prepare-upstream.ts', capability: 'prepare', oracle: false },
    'results:snapshot': { file: 'unified/results-snapshot.ts', capability: 'read', oracle: false },
    'fidelity:coverage': { file: 'unified/fidelity-coverage.ts', capability: 'read', oracle: false },
    'layout:observe': { file: 'unified/layout-observe.ts', capability: 'read', oracle: false },
  }
  const checks: Record<string, string[]> = {
    test: ['test', '--timeout', '30000', resolve(directory, 'tests')],
    // Every test file runs in CI except the reviewed exclusions in tests/ci-skip.json.
    'test:ci': ['test', '--timeout', '30000', ...ciTestFiles(directory)],

    typecheck: ['x', '--no-install', 'tsc', '--noEmit', '-p', resolve(directory, 'tsconfig.json')],
    lint: ['x', '--no-install', 'biome', 'lint', '--config-path', resolve(directory, 'biome.json'), directory],
  }
  if (command === 'mermaid:install') {
    const usage = 'mermaid:install [--dir DIRECTORY]\nInstalls the pinned Mermaid oracle (the control every benchmark checks against) into DIRECTORY,\nby default ../mermaid-reference beside this checkout or MERMAID_REFERENCE_DIR.'
    if (args.length === 1 && args[0] === '--help') { console.log(usage); return }
    if (args.length && (args.length !== 2 || args[0] !== '--dir')) throw Error('Use ' + usage.split('\n')[0])
    assertBenchmarkExecutionAllowed(process.env, { mermaidOracle: false })
    const { installMermaidOracle, mermaidOracleDirectory } = await import('./portable/mermaid-oracle.ts')
    console.log(JSON.stringify(installMermaidOracle(args[1] ? resolve(args[1]) : mermaidOracleDirectory()), null, 2))
    return
  }
  if (!Object.hasOwn(own, command) && !Object.hasOwn(checks, command)) throw Error(`Unknown Trident command ${command}; use --help`)
  if (!process.versions.bun) throw Error(`${command} requires Bun 1.4 or later`)
  const entry = own[command]
  const argv = entry ? ['run', resolve(directory, entry.file)] : checks[command]!
  if (!args.includes('--help') && (entry ? entry.capability !== 'read' : command === 'test')) assertBenchmarkExecutionAllowed(process.env, { mermaidOracle: entry?.oracle ?? true })
  let log: string | undefined
  const index = args.indexOf('--wall-log')
  if (index >= 0) {
    if (entry?.capability !== 'collect' || index !== args.length - 2 || !args[index + 1] || args[index + 1]!.startsWith('--')) throw Error('Append --wall-log FILE to a collection command')
    log = resolve(args[index + 1]!)
    args.splice(index)
  }
  const selected = campaignArgs(command, args)
  if (selected !== args && selected.includes('--projects')) console.error('Regular selection for ' + command + ' — ' + selected.at(-1))
  const startedAt = new Date().toISOString(), start = performance.now()
  const result = spawnSync(process.execPath, [...argv, ...selected], { cwd: directory, stdio: 'inherit' })
  if (log) appendFileSync(log, JSON.stringify({ command, args: selected, startedAt, elapsedMs: performance.now() - start, status: result.status, signal: result.signal }) + '\n')
  if (result.error) throw result.error
  process.exitCode = result.status ?? 1
}
await main()
