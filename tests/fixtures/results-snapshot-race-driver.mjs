import { mock } from 'bun:test'
import { readFileSync, writeFileSync, rmSync, mkdtempSync, realpathSync } from 'node:fs'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
const snapshotModule = process.env.TRIDENT_SNAPSHOT_MODULE ?? fileURLToPath(new URL('../../unified/results-snapshot.ts', import.meta.url))
const storageModule = fileURLToPath(new URL('../../unified/result-storage.ts', import.meta.url))
const [role, inputRoot, mode, peerRoot] = process.argv.slice(2)
// Match the writer's real filesystem paths even when macOS tmpdir (or a test
// symlink) supplies an aliased root. Keep the caller's alias for writeSnapshot
// itself, so both hook placement and canonical-root ownership are exercised.
const root = realpathSync(inputRoot)
const resultPath = join(root, 'results/release/drawing-correctness.json')
const prosePath = join(root, 'README.md'), factsPath = join(root, 'docs/current-benchmark-facts.md')
const changeInput = () => { const drawing = JSON.parse(readFileSync(resultPath, 'utf8')); drawing.results[0].counts.correct = 2; drawing.results[0].counts.unknown = 0; drawing.totals.correct = 3; drawing.totals.unknown = 1; writeFileSync(resultPath, JSON.stringify(drawing)) }
if (role === 'action') {
  if (mode === 'edit') writeFileSync(prosePath, 'Edited prose.\n[Current facts](docs/current-benchmark-facts.md)\n')
  else if (mode === 'delete') rmSync(prosePath)
  else changeInput()
} else if (role === 'peer') {
  const {writeSnapshot} = await import(snapshotModule)
  let error; try { writeSnapshot(inputRoot, mode === 'check') } catch (caught) { error = String(caught) }
  console.log(JSON.stringify({error, completed: !error}))
} else {
  const originalFs = {...await import('node:fs')}
  let injected = false, peer, editorPhase, observing = true
  const events = [], humanAccesses = [], publicationTargets = []
  // A baseline mixed-document generator targets README; the repaired generator
  // targets only its standalone fact page. Schedule the editor at the actual
  // selected publication boundary in either implementation, without fake writes.
  const selected = path => path === prosePath || path === factsPath
  const editing = ['before', 'edit', 'late', 'delete', 'late-delete'].includes(mode)
  const edit = phase => {
    injected = true
    const child = spawnSync(process.execPath, [import.meta.path, 'action', root, mode.includes('delete') ? 'delete' : 'edit'], {encoding:'utf8'})
    if (child.status !== 0) throw Error(child.stderr)
    editorPhase = phase
    events.push({event:'editorSaved', phase, document:originalFs.existsSync(prosePath) ? originalFs.readFileSync(prosePath,'utf8') : undefined})
  }
  const accessed = (operation, path) => { if (observing && path === prosePath) humanAccesses.push(operation) }
  mock.module('node:fs', () => ({...originalFs,
    readFileSync: (path, ...args) => { accessed('read', path); return originalFs.readFileSync(path, ...args) },
    rmSync: (path, ...args) => { accessed('remove', path); return originalFs.rmSync(path, ...args) },
    writeFileSync: (path, ...args) => {
      accessed('write', path)
      originalFs.writeFileSync(path, ...args)
      if (editing && !injected && typeof path === 'string' && (path.startsWith(prosePath + '.pending-') || path.startsWith(factsPath + '.pending-'))) {
        events.push({event:'temporaryPrepared', path, document:originalFs.readFileSync(path,'utf8')})
        if(mode === 'edit' || mode === 'delete') edit('temporary prepared')
      }
    },
    renameSync: (from, to) => {
      accessed('rename', to)
      if (observing) publicationTargets.push(to)
      if ((mode === 'late' || mode === 'late-delete') && !injected && selected(to)) {
        events.push({event:'renameCalled', path:to})
        edit('validation finished, before rename')
      }
      originalFs.renameSync(from, to)
      if (editing && selected(to)) events.push({event:'renameReturned', path:to, document:originalFs.existsSync(prosePath) ? originalFs.readFileSync(prosePath,'utf8') : undefined})
    },
  }))
  const storage = {...await import(storageModule)}, realWrite = storage.atomicWrite
  mock.module(storageModule, () => ({...storage, atomicWrite: (path, contents, beforeCommit) => {
    if (!injected && (mode === 'before' ? selected(path) : !editing && (mode === 'mixed' ? selected(path) : path.endsWith('/RESULTS.md')))) {
      if (mode === 'before') edit('before temporary preparation')
      else {
        injected = true
        if (mode === 'input' || mode === 'mixed') {
          const action = spawnSync(process.execPath, [import.meta.path, 'action', root, 'input'], {encoding:'utf8'})
          if(action.status !== 0) throw Error(action.stderr)
        }
        if (mode !== 'input') {
          const child = spawnSync(process.execPath, [import.meta.path, 'peer', peerRoot ?? root, mode === 'check' ? 'check' : 'write'], {encoding:'utf8', ...(mode === 'temp' ? {env:{...process.env,TMPDIR:mkdtempSync(join(root,'peer-temp-'))}} : {})})
          if(child.status !== 0) throw Error(child.stderr)
          peer = JSON.parse(child.stdout)
        }
      }
    }
    realWrite(path, contents, beforeCommit)
  }}))
  const {writeSnapshot} = await import(snapshotModule)
  let error; try { writeSnapshot(inputRoot); events.push({event:'generationReturned'}) } catch (caught) { error = String(caught); events.push({event:'generationFailed',error}) }
  observing = false
  const document = originalFs.existsSync(prosePath) ? originalFs.readFileSync(prosePath, 'utf8') : undefined
  // Release on either success or failure permits the next complete generation.
  let recoveryError; try { writeSnapshot(inputRoot); writeSnapshot(inputRoot, true) } catch (caught) { recoveryError = String(caught) }
  console.log(JSON.stringify({error, peer, injected, editorPhase, events, humanAccesses, publicationTargets, document, recoveryError, recoveredDocument: originalFs.existsSync(prosePath) ? originalFs.readFileSync(prosePath, 'utf8') : undefined, recoveredFacts: originalFs.existsSync(factsPath) ? originalFs.readFileSync(factsPath, 'utf8') : undefined}))
}
