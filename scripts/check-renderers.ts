// Functional admission sweep for new adapters. No warmups, rankings or label credit.
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { assertBenchmarkExecutionAllowed } from '../ci-policy.ts'
import { drawingCases } from '../fidelity/drawing/corpus.ts'
import { verifiedBenchmarkBinding } from '../unified/benchmark-versions.ts'
import { SvgCallWorker } from '../unified/svg-call-worker.ts'
import { TerminalCallWorker, terminalCliCall } from '../unified/davebench-terminal.ts'
import { davebenchTerminalValidity } from '../unified/davebench-validity.ts'
import { davebenchCliCall } from '../unified/davebench.ts'
import { atomicWrite, reserveResultDirectory } from '../unified/result-storage.ts'

async function main() {
  assertBenchmarkExecutionAllowed()
  const [catalogPath, preparedPath, output] = process.argv.slice(2)
  if (!catalogPath || !preparedPath || !output) throw Error('Use bun scripts/check-renderers.ts CATALOG PREPARED FRESH_DIR')
  const out = resolve(output)
  const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'))
  const prepared = JSON.parse(readFileSync(preparedPath, 'utf8'))
  const cases = drawingCases()
  reserveResultDirectory(out)
  for (const peer of prepared) {
    const project = peer.node.id
    const node = catalog.nodes.find((n: any) => n.id === project)
    const artifact = verifiedBenchmarkBinding(peer, node)
    peer.node = node
    if (!['node', 'cli'].includes(artifact.kind)) throw Error('Expected prepared Node or CLI candidates')
    for (const format of node.benchmark.outputs.filter((x: string) => ['svg', 'terminal', 'png'].includes(x))) {
      const native = artifact.kind === 'cli'
      if (!native && format === 'png') continue
      const start = performance.now()
      const file = join(out, encodeURIComponent(project) + '-' + format)
      const open = () => (native ? undefined : format === 'svg' ? new SvgCallWorker(peer, file + '.operand.json') : new TerminalCallWorker(peer, file + '.operand.json', undefined, davebenchTerminalValidity))
      let worker = open()
      const rows = []
      let blocked: string | undefined
      try {
        await worker?.ready
        for (const { source, id } of cases) {
          const result = worker ? await worker.call(source, id, 15000) : format === 'terminal' ? await terminalCliCall(artifact, source, out, 15000) : await davebenchCliCall(peer, source, format, 15000)
          if ('failureKind' in result && result.failureKind) {
            if (result.failureKind !== 'timeout') throw Error(result.error ?? result.failureKind)
            await worker?.close()
            worker = open()
            await worker?.ready
          }
          rows.push({ id, outcome: result.outcome, reason: ('invalid' in result ? result.invalid : undefined) ?? result.error, strictXmlInvalid: 'strictXmlInvalid' in result ? result.strictXmlInvalid : undefined })
        }
      } catch (error) {
        blocked = String(error).slice(0, 300)
        process.exitCode = 1
      } finally {
        await worker?.close()
      }
      const summary = { project, version: artifact.version, format, planned: cases.length, attempted: rows.length, timeouts: rows.filter(r => r.outcome === 'timeout').length, admitted: rows.filter(r => r.outcome === 'completed').length, elapsedMs: performance.now() - start, blocked }
      atomicWrite(file + '.json', JSON.stringify({ ...summary, rows }) + '\n')
      console.log(JSON.stringify(summary))
    }
  }
}
if (import.meta.main) await main()
