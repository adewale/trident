import { expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { useTempDirs } from './helpers/temp-dir.ts'

const temporary = useTempDirs('fidelity-owner-')
// Linux's subreaper keeps test-orphaned Vitest workers/supervisors out of a
// container's PID1. Crucially it never reaps the parser before asserting that
// the production supervisor already did so.
const controller = String.raw`
import ctypes,json,os,signal,subprocess,sys,time
from pathlib import Path
ctypes.CDLL(None).prctl(36,1,0,0,0)
root=Path(sys.argv[1]); command=json.loads(sys.argv[2]); runner=None; parser=None; supervisor=None
def status(pid):
 try: return Path('/proc/'+str(pid)+'/stat').read_text().split(') ')[1].split()[0]
 except FileNotFoundError: return 'absent'
try:
 with open(root/'runner.log','w') as log:
  runner=subprocess.Popen(command,cwd=root,stdout=log,stderr=subprocess.STDOUT,start_new_session=True)
  until=time.monotonic()+10
  while time.monotonic()<until:
   try:
    observed=json.loads((root/'parser.json').read_text())
    if observed['source']=='hang': break
   except (FileNotFoundError,json.JSONDecodeError): pass
   if runner.poll() is not None: raise RuntimeError('runner exited before busy parser: '+(root/'runner.log').read_text())
   time.sleep(.01)
  else: raise RuntimeError('parser did not become busy')
  parser=observed['parser']; supervisor=observed['supervisor']
  os.killpg(runner.pid,signal.SIGTERM)
  runner.wait(timeout=3)
  until=time.monotonic()+2
  while status(parser)!='absent' and time.monotonic()<until: time.sleep(.01)
  # A stopped but unreaped parser is also a failure; kill(pid,0) must fail.
  parser_after=status(parser)
  if parser_after!='absent': raise RuntimeError('parser survived owner death: '+parser_after)
  until=time.monotonic()+2
  while time.monotonic()<until:
   try:
    reaped,_=os.waitpid(supervisor,os.WNOHANG)
    if reaped: break
   except ChildProcessError:
    if status(supervisor)=='absent': break
   time.sleep(.01)
  if status(supervisor)!='absent': raise RuntimeError('supervisor did not finish cleanup')
  print(json.dumps({'parserReaped':True,'supervisorFinished':True,'runnerExit':runner.returncode}))
finally:
 if parser and status(parser)!='absent':
  try: os.killpg(parser,signal.SIGKILL)
  except ProcessLookupError: pass
 if supervisor and status(supervisor) not in ['absent','Z']:
  try: os.kill(supervisor,signal.SIGKILL)
  except ProcessLookupError: pass
 if runner:
  try: os.killpg(runner.pid,signal.SIGKILL)
  except ProcessLookupError: pass
  runner.wait(timeout=3)
 until=time.monotonic()+2
 while time.monotonic()<until:
  try:
   reaped,_=os.waitpid(-1,os.WNOHANG)
   if not reaped: time.sleep(.01)
  except ChildProcessError: break
`

// Optional actual pinned-runner integration, alongside fidelity-environments.
// Both entry paths share the client, but nativeClient runs a real Bun parser.
test.skipIf(process.platform !== 'linux' || !process.env.TRIDENT_FIDELITY_TEST_RUNTIME).each([
  { tool: 'bridge', primed: false }, { tool: 'bridge', primed: true },
  { tool: 'native', primed: false }, { tool: 'native', primed: true },
])('foreground cancellation reaps a busy parser through $tool (primed=$primed)', ({ tool, primed }) => {
  const root = temporary.dir(), runtime = resolve(process.env.TRIDENT_FIDELITY_TEST_RUNTIME!), require = createRequire(join(runtime, 'package.json'))
  mkdirSync(join(root, '.vite'))
  for (const name of ['jisonPlugin', 'jsonSchemaPlugin']) writeFileSync(join(root, '.vite', name + '.ts'), `export default () => ({name:${JSON.stringify(name)}})`)
  const file = join(root, 'owner.spec.ts'), entry = join(root, 'candidate.mjs')
  const observe = `import {writeFileSync} from 'node:fs';const parse=source=>{writeFileSync(${JSON.stringify(join(root, 'parser.json'))},JSON.stringify({source,parser:process.pid,supervisor:process.ppid}));if(source==='hang')while(true){};return {source}};`
  writeFileSync(entry, tool === 'native' ? observe + 'export {parse}' : observe + `import {serve} from ${JSON.stringify(resolve(import.meta.dir, '../unified/mermaid-fidelity/bridges/common.mjs'))};await serve((family,source)=>({value:parse(source)}))`)
  writeFileSync(file, `import {it,expect} from 'vitest';import {probeNative} from ${JSON.stringify(resolve(import.meta.dir, '../unified/mermaid-fidelity/runtime.ts'))};it('busy native owner',()=>{${primed ? "expect(probeNative('flowchart','pid').source).toBe('pid');" : ''}probeNative('flowchart','hang')})`)
  const target = tool === 'bridge' ? { tool, bridge: { command: ['node', entry], persistent: true } } : { tool, entry, root, bun: process.execPath, parserEntries: { flowchart: entry } }
  const job = { upstream: root, reference: runtime, runtime, target: { project: 'lifetime-fixture', version: '0', ...target }, files: [{ path: 'owner.spec.ts', absolute: file, family: 'flowchart', environment: 'node', declarations: [] }], workers: 1, results: join(root, 'vitest.json'), audit: join(root, 'audit.jsonl'), environmentAudit: join(root, 'environments.jsonl') }
  const jobPath = join(root, 'job.json'); writeFileSync(jobPath, JSON.stringify(job))
  const command = ['node', join(require.resolve('vitest/package.json'), '..', 'vitest.mjs'), 'run', '--config', resolve(import.meta.dir, '../unified/mermaid-fidelity/config.ts')]
  const child = spawnSync('python3', ['-c', controller, root, JSON.stringify(command)], { env: { ...process.env, CI: 'true', TRIDENT_FIDELITY_JOB: jobPath }, encoding: 'utf8', timeout: 20000 })
  expect({ status: child.status, error: child.error, stderr: child.stderr }).toEqual({ status: 0, error: undefined, stderr: '' })
  expect(JSON.parse(child.stdout)).toMatchObject({ parserReaped: true, supervisorFinished: true, runnerExit: 143 })
}, 25000)
