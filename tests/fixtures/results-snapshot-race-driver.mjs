import { mock } from 'bun:test'
import { readFileSync, writeFileSync, rmSync, mkdtempSync } from 'node:fs'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
const snapshotModule = process.env.TRIDENT_SNAPSHOT_MODULE ?? fileURLToPath(new URL('../../unified/results-snapshot.ts', import.meta.url))
const storageModule = fileURLToPath(new URL('../../unified/result-storage.ts', import.meta.url))
const [role, root, mode, peerRoot] = process.argv.slice(2)
const resultPath = join(root, 'results/release/drawing-correctness.json')
const changeInput = () => { const drawing = JSON.parse(readFileSync(resultPath, 'utf8')); drawing.results[0].counts.correct = 2; drawing.results[0].counts.unknown = 0; drawing.totals.correct = 3; drawing.totals.unknown = 1; writeFileSync(resultPath, JSON.stringify(drawing)) }
if (role === 'action') {
  if (mode === 'edit') writeFileSync(join(root, 'README.md'), 'Edited prose.\n<!-- fact:drawing-correct -->2<!-- /fact -->\n')
  else if (mode === 'delete') rmSync(join(root, 'README.md'))
  else changeInput()
} else if (role === 'peer') {
  const {writeSnapshot} = await import(snapshotModule)
  let error; try { writeSnapshot(root, mode === 'check') } catch (caught) { error = String(caught) }
  console.log(JSON.stringify({error, completed: !error}))
} else {
  const originalFs = {...await import('node:fs')}
  let injected = false, peer, editorPhase
  const events = []
  const edit = phase => {
    injected = true
    const child = spawnSync(process.execPath, [import.meta.path, 'action', root, mode === 'delete' ? 'delete' : 'edit'], {encoding:'utf8'})
    if (child.status !== 0) throw Error(child.stderr)
    editorPhase = phase
    events.push({event:'editorSaved', phase, document:originalFs.existsSync(join(root,'README.md')) ? originalFs.readFileSync(join(root,'README.md'),'utf8') : undefined})
  }
  if (mode === 'edit' || mode === 'delete' || mode === 'late') mock.module('node:fs', () => ({...originalFs,
    writeFileSync: (path, ...args) => {
      originalFs.writeFileSync(path, ...args)
      if ((mode === 'edit' || mode === 'delete' || mode === 'late') && !injected && typeof path === 'string' && path.includes('/README.md.pending-')) {
        events.push({event:'temporaryPrepared', document:originalFs.readFileSync(path,'utf8')})
        if(mode === 'edit' || mode === 'delete') edit('temporary prepared')
      }
    },
    renameSync: (from, to) => {
      if (mode === 'late' && !injected && to === join(root, 'README.md')) {
        events.push({event:'renameCalled'})
        edit('validation finished, before rename')
      }
      originalFs.renameSync(from, to)
      if (mode === 'late' && to === join(root,'README.md')) events.push({event:'renameReturned', document:originalFs.readFileSync(to,'utf8')})
    },
  }))
  const storage = {...await import(storageModule)}, realWrite = storage.atomicWrite
  mock.module(storageModule, () => ({...storage, atomicWrite: (path, contents, beforeCommit) => {
    if (mode !== 'edit' && mode !== 'delete' && mode !== 'late' && !injected && path.endsWith(mode === 'mixed' ? '/README.md' : '/RESULTS.md')) {
      injected = true
      if (mode === 'edit' || mode === 'input' || mode === 'mixed') {
        const action = spawnSync(process.execPath, [import.meta.path, 'action', root, mode === 'edit' ? 'edit' : 'input'], {encoding:'utf8'})
        if(action.status !== 0) throw Error(action.stderr)
      }
      if (mode !== 'edit' && mode !== 'input') {
        const child = spawnSync(process.execPath, [import.meta.path, 'peer', peerRoot ?? root, mode === 'check' ? 'check' : 'write'], {encoding:'utf8', ...(mode === 'temp' ? {env:{...process.env,TMPDIR:mkdtempSync(join(root,'peer-temp-'))}} : {})})
        if(child.status !== 0) throw Error(child.stderr)
        peer = JSON.parse(child.stdout)
      }
    }
    realWrite(path, contents, beforeCommit)
  }}))
  const {writeSnapshot} = await import(snapshotModule)
  let error; try { writeSnapshot(root); events.push({event:'generationReturned'}) } catch (caught) { error = String(caught); events.push({event:'generationFailed',error}) }
  const document = originalFs.existsSync(join(root,'README.md')) ? readFileSync(join(root, 'README.md'), 'utf8') : undefined
  // Release on either success or failure permits the next complete generation.
  let recoveryError; try { writeSnapshot(root); writeSnapshot(root, true) } catch (caught) { recoveryError = String(caught) }
  console.log(JSON.stringify({error, peer, editorPhase, events, document, recoveryError, recoveredDocument: originalFs.existsSync(join(root,'README.md')) ? readFileSync(join(root, 'README.md'), 'utf8') : undefined}))
}
