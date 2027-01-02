import { ProjectClock } from './project-clock.ts'
import { portIdentity, svgSession } from './port-session.ts'
import { campaignPlan, assertCampaignCoverage, planDigest } from './campaign-plan.ts'
import { drawingAssessmentProfiles, drawingObserverSources, verifyDrawingObserver, verifyPngObserver } from '../fidelity/drawing/observer-contract.ts'
import { assessPngLabels, pngDrawingLaneApplies, pngLabelProfile, pngReadingRecord, type PngReading } from '../fidelity/drawing/png-labels.ts'
import { PngTextReader } from '../fidelity/drawing/png-reader.ts'
import { NativePngDrawingWorker, verifiedDrawingBundle } from './drawing-native-png.ts'
import { DrawingOutputStorageError, retainDrawingOutput, type RetainedDrawingOutput } from '../fidelity/drawing/retained-output.ts'
import { atomicWrite, checkpointDue, reserveResultDirectory } from './result-storage.ts'
import { readFileSync, writeFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve, join } from 'node:path'
import { watchMemory } from './process-memory.ts'
import { pythonRenderer } from './python-renderer.ts'
import { killCommunityProcess, spawnCommunityProcess } from './community-process.ts'
import { chromium } from 'playwright'
import { boundedDrawing, DrawingTimeout, invocationMs, mountDrawing, svgObserverMs } from '../fidelity/drawing/deadline.ts'
import { drawingCases } from '../fidelity/drawing/corpus.ts'
import { DrawingWorker } from '../fidelity/drawing/worker.ts'
import { assessTerminalLabels, assessSvgLabels, expectsEmptyDrawing, terminalLabelWorkBudget, compileLabelPlan, labelPolicy } from '../fidelity/drawing/labels.ts'
import { browserHost } from './davebench.ts'
import { defaultChromium } from './benchmark-context.ts'
import { latestBenchmarkRenderingArtifact, plannedBenchmarkVersion, verifiedBenchmarkBinding } from './benchmark-versions.ts'
import { qualifyOutputFormat } from './qualification.ts'
import { communityDeclaresOutput, communityModuleOutputSupported } from './community.ts'
import { comparisonProjects } from './lineage.ts'
import { assertBenchmarkExecutionAllowed } from '../ci-policy.ts'
import { svgTextValidity, terminalTextValidity } from './davebench-validity.ts'
import { assessmentFonts } from '../fidelity/drawing/assessment-fonts.ts'

class InadmissibleOutput extends Error {}

const nativeCall = async (artifact: any, source: string, format: string) => {
  const binding = artifact.outputBindings?.[format] ?? (format === 'terminal' ? { args: artifact.args ?? [], input: artifact.input ?? 'stdin' } : undefined)
  if (!binding) throw Error('No declared native ' + format + ' binding')
  const temporary = binding.args.some((arg: string) => arg.includes('{output}')) ? mkdtempSync(join(tmpdir(), 'trident-drawing-')) : undefined
  const destination = temporary ? join(temporary, 'output.' + format) : undefined
  try {
    const args = binding.args.map((arg: string) => (destination ? arg.replaceAll('{output}', destination) : arg))
    let timeout: DrawingTimeout | undefined
    const result = await new Promise<{ stdout: Buffer; stderr: string; status: number | null; error?: string }>(done => {
      const child = spawnCommunityProcess(artifact.executable, args, { detached: process.platform !== 'win32', stdio: ['pipe', 'pipe', 'pipe'] })
      const out: Buffer[] = []
      let stderr = '', size = 0, error: string | undefined
      child.stdout!.on('data', (chunk: Buffer) => { size += chunk.length; if (size <= 32 * 1024 * 1024) out.push(chunk) })
      child.stderr!.on('data', chunk => { if (stderr.length < 4096) stderr += String(chunk) })
      const start = performance.now()
      const timer = setTimeout(() => {
        if (!error) timeout = new DrawingTimeout('Native ' + format + ' invocation', invocationMs, start)
        killCommunityProcess(child, 'SIGKILL')
      }, invocationMs)
      const unwatch = watchMemory(child.pid, () => { error = 'memory limit'; killCommunityProcess(child, 'SIGKILL') })
      child.once('error', thrown => { error ??= thrown.message })
      child.once('close', status => { clearTimeout(timer); unwatch(); done({ stdout: Buffer.concat(out), stderr, status, error }) })
      child.stdin!.on('error', () => {})
      child.stdin!.end(source)
    })
    if (timeout) throw timeout
    if (result.error || result.status !== 0) throw Error(result.error ?? result.stderr.slice(0, 300))
    return destination ? readFileSync(destination) : result.stdout
  } finally {
    if (temporary) rmSync(temporary, { recursive: true, force: true })
  }
}
const declaredFormats = (node: any) => ['svg', 'terminal', 'png'].filter(format => communityDeclaresOutput(node, format))
const drawsFormat = (node: any, format: string) => format === 'png' ? pngDrawingLaneApplies(declaredFormats(node)) : communityDeclaresOutput(node, format)
/** Selected projects whose PNG lane needs the sealed native drawing bundle. */
export function pngLanesNeedingBundle(catalog: any, projects: readonly string[], formats: readonly string[]) {
  if (!formats.includes('png')) return []
  return projects.filter(project => { const node = catalog.nodes.find((node: any) => node.id === project); return node && node.benchmark?.adapter === 'native-flutter' && drawsFormat(node, 'png') })
}
export async function main(args = process.argv.slice(2)) {
  if (args.includes('--help')) {
    console.log('drawing:correctness --port BUILD_DIR --out FRESH_DIR [--case ID_FRAGMENTS]\ndrawing:correctness --prepared IMAGE_ARTIFACTS --terminal-prepared TERMINAL_ARTIFACTS --catalog FROZEN_CATALOG --out FRESH_DIR [--projects IDS] [--case ID_FRAGMENTS] [--formats svg,terminal,png] [--native-png-bundle SEALED_DRAWING_BUNDLE]\nLabel assessment of SVG, terminal and native PNG outputs, one per case/output. PNG applies only to projects whose own interface draws PNG and that have no SVG or terminal output; it is read by OCR under the ' + pngLabelProfile + ' profile, where an unread label is unknown. The native Flutter drawing bundle (native-flutter/build-drawing.sh) runs under a private Xvfb display. No timing repeats.')
    return
  }
  assertBenchmarkExecutionAllowed()
  const opts = new Map<string, string>()
  for (let i = 0; i < args.length; i += 2) {
    if (!['--port', '--prepared', '--terminal-prepared', '--catalog', '--out', '--projects', '--case', '--formats', '--native-png-bundle'].includes(args[i]!) || !args[i + 1]) throw Error('Invalid drawing arguments')
    opts.set(args[i]!, args[i + 1]!)
  }
  const port = opts.has('--port') ? resolve(opts.get('--port')!) : undefined
  if (port && [...opts.keys()].some(key => !['--port', '--case', '--out'].includes(key))) throw Error('Port drawings are standalone SVG subsets')
  const receipt = port && portIdentity(port)
  const version = receipt?.tag ?? receipt?.revision
  if (port) opts.set('--formats', 'svg')
  for (const key of port ? ['--out'] : ['--prepared', '--terminal-prepared', '--catalog', '--out']) if (!opts.has(key)) throw Error('Missing ' + key)
  const read = (p: string) => JSON.parse(readFileSync(p, 'utf8')),
    out = resolve(opts.get('--out')!)
  if (existsSync(out)) throw Error('Use a fresh result directory')
  const catalog = port ? { nodes: [{ id: receipt.id, benchmark: { outputs: ['svg'] } }] } : read(opts.get('--catalog')!),
    projects: string[] = port ? [receipt.id] : comparisonProjects(catalog, opts.get('--projects')?.split(',') ?? catalog.nodes.map((n: any) => n.id)).included
  const formats = opts.get('--formats')?.split(',') ?? ['svg', 'terminal', 'png']
  if (formats.some(f => !['svg', 'terminal', 'png'].includes(f))) throw Error('Unknown drawing format')
  // Verified before any directory is reserved: a changed or unsealed bundle collects nothing.
  const pngBundle = formats.includes('png') && opts.has('--native-png-bundle') ? resolve(opts.get('--native-png-bundle')!) : undefined
  const pngManifest = pngBundle ? verifiedDrawingBundle(pngBundle) : undefined
  // Refused before collecting: a run without the bundle would record the lane as blocked,
  // and merging it would replace published PNG results with that block.
  const needsBundle = pngBundle ? [] : pngLanesNeedingBundle(catalog, projects, formats)
  if (needsBundle.length) throw Error('The native PNG lane of ' + needsBundle.join(', ') + ' needs its sealed drawing bundle: supply --native-png-bundle native-flutter/app/build/drawing-bundle (built by native-flutter/build-drawing.sh), or leave PNG out with --formats svg,terminal')
  const images = port ? [] : read(opts.get('--prepared')!),
    terminals = port ? [] : read(opts.get('--terminal-prepared')!)
  const cases = drawingCases().filter(
    c =>
      !opts.has('--case') ||
      opts
        .get('--case')!
        .split(',')
        .some(id => c.id.includes(id)),
  )
  if (!cases.length) throw Error('No drawing cases selected')
  reserveResultDirectory(out)
  const labelPlans = new Map(cases.map(test => [test.id, compileLabelPlan(test)]))
  const contractSha256 = planDigest(cases.map(test => ({ id: test.id, source: test.source, expected: test.expected, sourceGaps: test.sourceGaps })))
  const assessmentProfiles = drawingAssessmentProfiles(formats), observerSources = drawingObserverSources(formats)
  const outputs: RetainedDrawingOutput[] = [], observerChecks: Record<string, unknown> = {}
  // Which fonts judged the labels: SVG clipping and glyph proofs depend on them.
  const fonts = assessmentFonts(), assessmentEnvironments = Object.fromEntries(formats.map(format => [format, { fonts }]))
  const lanes = projects.flatMap(project => {
    const node = catalog.nodes.find((node: any) => node.id === project)!
    return formats.filter(format => drawsFormat(node, format)).map(format => {
      if (port) return { project, version, format, operand: { revision: receipt.revision, filesSha256: planDigest(receipt.files) } }
      if (format === 'png') return { project, version: plannedBenchmarkVersion(node), format, ...(pngManifest && node.benchmark?.adapter === 'native-flutter' ? { operand: { bundleSha256: pngManifest.bundleSha256 } } : {}) }
      const peer = (format === 'svg' ? images : terminals).find((peer: any) => peer.node.id === project)
      let artifact = peer?.artifact
      if (format === 'svg' && peer) { try { artifact = latestBenchmarkRenderingArtifact(peer) } catch { artifact = undefined } }
      if (format === 'terminal' && artifact && !communityModuleOutputSupported(node, 'terminal')) artifact = artifact.kind === 'cli' ? artifact : artifact.additionalCli?.find((cli: any) => cli.outputs.includes('terminal'))?.artifact ?? artifact
      const operand = artifact ? Object.fromEntries(['sha256', 'integrity', 'revision', 'installedClosureSha256'].filter(key => artifact[key] !== undefined).map(key => [key, artifact[key]])) : undefined
      if (operand && artifact.files?.length) operand.filesSha256 = planDigest(artifact.files.map((file: any) => file.sha256).sort())
      return { project, version: plannedBenchmarkVersion(node, artifact), format, ...(operand ? { operand } : {}) }
    })
  })
  const plan = campaignPlan(lanes, cases.map(test => test.id), 1, { contractSha256, assessmentProfiles }, opts.has('--projects') || opts.has('--case') || opts.has('--formats') ? 'subset' : 'full')
  const due = checkpointDue()
  const rows: any[] = [],
    blocked: any[] = []
  const pythonRuntimes = new Map<string, ReturnType<typeof pythonRenderer>>()
  const pngBindings: any[] = [], pngReader = formats.includes('png') ? new PngTextReader() : undefined
  // The collection's own times: published dates come from these, never from a later merge.
  const startedAt = new Date().toISOString()
  const clock = new ProjectClock()
  const save = (state = 'running', force = false) => {
    if (state === 'complete') {
      for (const lane of plan.lanes) if (blocked.some(block => block.project === lane.project && block.format === lane.format)) {
        const own = rows.filter(row => row.project === lane.project && row.format === lane.format)
        // A lane blocked before invoking any case remains a block, rather than 127
        // invented observations. A stopped partial lane explicitly accounts for the rest.
        if (own.length) for (const test of cases) if (!own.some(row => row.caseId === test.id)) rows.push({ ...lane, caseId: test.id, status: 'unrun', reason: 'Public worker unavailable' })
      }
      assertCampaignCoverage(plan, rows, blocked, 'drawing')
    }
    if (!due(force || state === 'complete')) return
    atomicWrite(
      join(out, 'results.json'),
      JSON.stringify(
        {
          benchmark: 'Drawing Correctness', projectWallMs: clock.projectWallMs,
          state, plan, ...(port ? { port: receipt, ranked: false } : {}), assessmentPolicy: labelPolicy, assessmentPolicies: Object.fromEntries(formats.map(format => [format, format === 'png' ? labelPolicy + '/' + pngLabelProfile : labelPolicy])), assessmentProfiles, observerSources, observerChecks, assessmentEnvironments, outputs,
          runtimeBindings: [...[...pythonRuntimes].map(([project, runtime]) => ({ project, format: 'terminal', binding: runtime.identity })), ...pngBindings],
          startedAt,
          updatedAt: new Date().toISOString(),
          selection: opts.get('--case') ? 'functional subset' : 'full shared corpus',
          corpus: { cases: cases.length, ids: cases.map(c => c.id), contractSha256, seed: 'reviewed Terminal Drawing Facts, invalid controls excluded', regressions: 'corpus/drawing-regressions.json' },
          versionsFrozenAt: catalog.benchmarkVersionsCheckedAt,
          method: 'Label assessment: SVG labels must pass browser visibility, canvas and clipping checks, or a bounded pixel comparison proving the complete original glyphs remain visible against their actual backdrop. Unsupported observations remain unassessed. Terminal labels retain their reading order, with wrapping joined within observed frames; a label found only as whole words wrapped across successive rows outside a frame has no established owner and is unknown, not missing. Clipping measured in a fallback face because the declared primary font is not installed is environment-dependent and unavailable, not failed; assessmentEnvironments records the fontconfig families that judged the run. Raw Mermaid syntax is rejected. Edges, arrow direction, layout and styling are not scored. PNG is assessed only for a project whose own interface draws PNG and that has no SVG or terminal output, under the weaker ' + pngLabelProfile + ' profile: a label-blind OCR reader must read every label whole in confident words for a pass; an unread label is unknown, never missing; raw syntax read confidently, a uniform raster or ink on an empty diagram fail; absence of raw syntax is observed, not proved.',
          assessmentLimits: { pngWorkerMs: 15000, pngReaderMs: 180000, invocationMs, svgObserverMs, terminalWorkerMs: 20000, terminalRectangleWork: terminalLabelWorkBudget, compileLabelPlan, labelPolicy },
          rows,
          blocked,
        },
        null,
        2,
      ),
    )
  }
  save('running', true)
  const browser = await chromium.launch({ headless: true, executablePath: process.env.TRIDENT_CHROMIUM_EXECUTABLE ?? defaultChromium(chromium) })
  const assessmentContext = await browser.newContext({ javaScriptEnabled: false })
  await assessmentContext.route('**/*', route => route.abort())
  if (pngReader) await pngReader.start()
  for (const format of formats) observerChecks[format] = format === 'png' ? await verifyPngObserver(assessmentContext, pngReader!) : await verifyDrawingObserver(format, assessmentContext)
  try {
    for (const project of projects) {
      using elapsed = clock.measure(project)
      const node = catalog.nodes.find((n: any) => n.id === project),
        imagePeer = images.find((p: any) => p.node.id === project),
        terminalPeer = terminals.find((p: any) => p.node.id === project)
      // Only formats the project's catalog binding declares take part, so the full lists that
      // prepare writes can be passed unchanged.
      if (formats.includes('svg') && communityDeclaresOutput(node, 'svg') && (port || imagePeer?.artifact)) {
        let host: any, session: any
        let worker: ReturnType<typeof svgSession> | undefined
        try {
          if (port) worker = svgSession('port', port)
          else {
            imagePeer.artifact = verifiedBenchmarkBinding(imagePeer, node)
            imagePeer.node = node
          }
          const artifact = port ? { version, kind: 'cli' as const } : latestBenchmarkRenderingArtifact(imagePeer)
          if (!artifact) throw Error('No prepared rendering artifact')
          if (!port && node.benchmark?.nodeOnly && artifact.kind === 'node') {
            const file = join(out, encodeURIComponent(project) + '.operand.json')
            atomicWrite(file, JSON.stringify(imagePeer))
            worker = svgSession('node', file)
          }
          await worker?.ready
          const native = artifact.kind === 'cli' || !!worker
          if (!native && !imagePeer.browser) throw Error('No prepared SVG public interface')
          if (!native) {
            host = await browserHost(browser, imagePeer, 'svg')
            session = await host.open()
          }
          for (const test of cases) {
            console.log(project, test.id, 'SVG')
            const reply = await worker?.call({ source: test.source }, test.id, invocationMs)
            let svg: string, assessment: any
            try {
              if (!native && !session) session = await host.open()
              if (worker && typeof reply.svg !== 'string') throw Error(reply.error ?? 'No SVG')
              svg = worker ? reply.svg : native
                ? (await nativeCall(artifact, test.source, 'svg')).toString('utf8')
                : await boundedDrawing<string>('Public SVG invocation', invocationMs, () =>
                    session.page.evaluate(async (c: any) => {
                      const v = await (globalThis as any).__fidelityCommunity.render(c.source, 'drawing_' + c.id.replace(/\W/g, '_'))
                      return typeof v === 'string' ? v : v.svg
                    }, test),
                  )
              outputs.push(retainDrawingOutput(out, project, test, 'svg', svg))
              if (process.env.TRIDENT_DRAWING_DUMP) writeFileSync(join(process.env.TRIDENT_DRAWING_DUMP, encodeURIComponent(project) + '.' + test.id.replace(/\W/g, '_') + '.svg'), svg)
              const format = expectsEmptyDrawing(test) ? qualifyOutputFormat(svg, 'svg') : undefined
              const admission = format ? { valid: format.ok, reason: format.findings.join('; ') } : svgTextValidity(svg, test.source)
              if (!admission.valid) throw new InadmissibleOutput(admission.reason)
              const page = await assessmentContext.newPage()
              try {
                await mountDrawing(page, svg, 'SVG label mount')
                assessment = await boundedDrawing('SVG label assessment', svgObserverMs, () => assessSvgLabels(test, page, svg, labelPlans.get(test.id)))
              } catch (error) {
                assessment = { status: 'unknown', timeout: error instanceof DrawingTimeout ? error.timeout : undefined, reason: 'SVG label observer could not assess this output: ' + String(error).slice(0, 300) }
              } finally { await page.close() }
              rows.push({ project, version: artifact.version, format: 'svg', caseId: test.id, status: assessment.status, timeout: assessment.timeout, reason: assessment.reason, evidence: assessment.evidence, failed: assessment.missing, leaked: assessment.leaked })
            } catch (error) {
              if (error instanceof DrawingOutputStorageError) throw error
              if (error instanceof DrawingTimeout && session) { await session.context.close(); session = undefined }
              // A zero-size or error-placeholder SVG is a known nonpass, not an observer gap.
              if (error instanceof InadmissibleOutput) rows.push({ project, version: artifact.version, format: 'svg', caseId: test.id, status: 'invalid-format', reason: 'Inadmissible SVG output: ' + error.message })
              else rows.push({ project, version: artifact.version, format: 'svg', caseId: test.id, status: 'renderer-failure', timeout: error instanceof DrawingTimeout ? error.timeout : undefined, reason: String(error).slice(0, 400) })
            }
            save()
            if (session)
              await session.page.evaluate(() => {
                ;(globalThis as any).__communityAfterCall?.()
                for (const e of document.querySelectorAll('body > div:not([data-community-host])')) e.remove()
              })
          }
        } catch (error) {
          blocked.push({ project, format: 'svg', reason: String(error).slice(0, 400) })
        } finally {
          await worker?.close()
          await session?.context.close()
          await host?.close()
        }
      } else if (formats.includes('svg') && communityDeclaresOutput(node, 'svg')) blocked.push({ project, format: 'svg', reason: imagePeer?.error ?? 'No prepared public artifact; setup remains isolated' })
      if (formats.includes('terminal') && communityDeclaresOutput(node, 'terminal') && terminalPeer?.artifact) {
        let worker: DrawingWorker | undefined
        try {
          terminalPeer.artifact = verifiedBenchmarkBinding(terminalPeer, node)
          terminalPeer.node = node
          const a = terminalPeer.artifact,
            extra = a.additionalCli?.find((c: any) => c.outputs.includes('terminal'))?.artifact
          const native = a.kind === 'cli' ? a : !communityModuleOutputSupported(node, 'terminal') ? extra : undefined
          const openWorker = async () => {
            const python = a.kind === 'python',
              executable = python ? a.executable : /bun/i.test(a.runtime ?? '') || /\.tsx?$/.test(a.module ?? '') ? process.execPath : 'node'
            const script = join(import.meta.dirname, '../fidelity/drawing/terminal-worker.' + (python ? 'py' : 'mjs'))
            if (python && !pythonRuntimes.has(project)) pythonRuntimes.set(project, pythonRenderer(terminalPeer, script))
            const bound = pythonRuntimes.get(project)
            bound?.assertUnchanged()
            worker = new DrawingWorker(bound?.command ?? [executable, script])
            const ready = await worker.call({ type: 'init', peer: terminalPeer })
            if (!ready.ok) throw Object.assign(Error(ready.error), { timeout: ready.timeout })
          }
          if (!native) await openWorker()
          // A worker can die after answering one case and before its exit is observed; the
          // next write then fails. Trident restarts it and gives the case one more call, so a
          // dead transport never decides a result.
          const callWorker = async (source: string): Promise<any> => {
            const once = () => worker!.call({ source }).catch(error => ({ ok: false, error: 'Worker transport: ' + String(error) }))
            const first = await once()
            if (first.ok || !/Worker has stopped|Worker exited|Worker transport/.test(first.error ?? '')) return first
            await worker?.close()
            await openWorker()
            return once()
          }
          for (const test of cases) {
            if (!native && (!worker || worker.child.exitCode !== null)) await openWorker()
            const result = native
              ? await (async () => {
                  try {
                    return { ok: true, text: (await nativeCall(native, test.source, 'terminal')).toString('utf8') }
                  } catch (e) {
                    return { ok: false, error: String(e), timeout: e instanceof DrawingTimeout ? e.timeout : undefined }
                  }
                })()
              : await callWorker(test.source)
            if (!result.ok) {
              if (['protocol', 'closed'].includes(result.failureKind)) throw Error('Unqualified worker transport: ' + result.error)
              const stopped = /Worker has stopped|Worker exited|Worker transport/.test(result.error ?? '')
              // The worker stopped on this input twice, the second time freshly started: the
              // renderer's process cannot survive it, which is the renderer's failure.
              rows.push({ project, version: native?.version ?? a.version, format: 'terminal', caseId: test.id, status: 'renderer-failure', timeout: result.timeout, reason: stopped ? 'Renderer process stopped on this input, also in a fresh worker: ' + result.error : result.error })
              if (result.failureKind || stopped || /Worker timed out/.test(result.error ?? '')) {
                await worker?.close()
                worker = undefined
              }
              save()
              continue
            }
            // An empty return, an error message or the source printed back is not a
            // drawing to assess: it is a known nonpass, not an observer gap.
            outputs.push(retainDrawingOutput(out, project, test, 'terminal', result.text))
            const admission = expectsEmptyDrawing(test) ? { valid: true as const } : terminalTextValidity(result.text, test.source)
            if (!admission.valid) {
              rows.push({ project, version: native?.version ?? a.version, format: 'terminal', caseId: test.id, status: 'invalid-format', reason: 'Inadmissible terminal output: ' + admission.reason })
              save()
              continue
            }
            const assessed = assessTerminalLabels(test, result.text, labelPlans.get(test.id))
            rows.push({ project, version: native?.version ?? a.version, format: 'terminal', caseId: test.id, status: assessed.status, reason: assessed.reason, failed: assessed.missing, leaked: assessed.leaked })
            save()
          }
        } catch (error) {
          blocked.push({ project, format: 'terminal', timeout: error instanceof Error && 'timeout' in error ? error.timeout : undefined, reason: String(error).slice(0, 400) })
          for (const pending of cases) if (!rows.some(r => r.project === project && r.format === 'terminal' && r.caseId === pending.id)) rows.push({ project, version: terminalPeer.artifact.version, format: 'terminal', caseId: pending.id, status: 'unrun', reason: 'Public worker unavailable' })
        } finally {
          await worker?.close()
        }
      } else if (formats.includes('terminal') && communityDeclaresOutput(node, 'terminal')) blocked.push({ project, format: 'terminal', reason: terminalPeer?.error ?? 'No prepared terminal artifact supplied' })
      if (formats.includes('png') && drawsFormat(node, 'png')) {
        const version = plannedBenchmarkVersion(node)
        if (node.benchmark?.adapter !== 'native-flutter') blocked.push({ project, format: 'png', reason: 'No native PNG drawing binding for adapter ' + node.benchmark?.adapter })
        else if (!pngBundle) blocked.push({ project, format: 'png', reason: 'No sealed native PNG drawing bundle supplied (--native-png-bundle)' })
        else {
          const worker = new NativePngDrawingWorker(pngBundle, pngManifest)
          try {
            for (const test of cases) {
              console.log(project, test.id, 'PNG')
              // A stopped worker gets one fresh start for the same input, as terminal workers do.
              let result = await worker.call(test.source)
              if (result.outcome === 'stopped') result = await worker.call(test.source)
              if (result.outcome !== 'completed') {
                rows.push({ project, version, format: 'png', caseId: test.id, timeout: result.timeout, status: result.outcome === 'invalid' ? 'invalid-format' : 'renderer-failure', reason: (result.outcome === 'invalid' ? 'Inadmissible PNG output: ' : result.outcome === 'timeout' ? 'Renderer timed out: ' : result.outcome === 'stopped' ? 'Renderer process stopped on this input, also in a fresh worker: ' : '') + result.reason.slice(0, 400) })
                save()
                continue
              }
              outputs.push(retainDrawingOutput(out, project, test, 'png', result.png))
              const reading: PngReading = await pngReader!.read(result.png)
              const assessed = assessPngLabels(test, reading, labelPlans.get(test.id))
              rows.push({ project, version, format: 'png', caseId: test.id, status: assessed.status, timeout: reading.timeout, reason: assessed.reason, leaked: assessed.leaked, reading: pngReadingRecord(reading) })
              save()
            }
            if (planDigest(verifiedDrawingBundle(pngBundle)) !== planDigest(pngManifest)) throw Error('Native drawing bundle changed during collection')
            pngBindings.push({ project, format: 'png', binding: { bundleSha256: pngManifest.bundleSha256, target: pngManifest.target, sdk: pngManifest.sdk, worker: worker.identity, boundary: 'mermaid_flutter.renderToPng(source, pixelRatio: 1) in the sealed release drawing target under a private Xvfb display; in-app PNG admission as DaveBench', reader: pngReader!.identity } })
          } catch (error) {
            if (error instanceof DrawingOutputStorageError) throw error
            blocked.push({ project, format: 'png', timeout: error instanceof DrawingTimeout ? error.timeout : undefined, reason: String(error).slice(0, 400) })
          } finally { await worker.close() }
        }
      }
      save('running', true)
    }
    for (const runtime of pythonRuntimes.values()) runtime.assertUnchanged()
    save('complete')
  } finally {
    await pngReader?.close()
    await assessmentContext.close()
    await browser.close()
  }
  console.log(JSON.stringify({ cases: cases.length, assessedRows: rows.length, blocked }))
}
if (import.meta.main) await main()
