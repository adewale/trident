import { expect, test } from 'bun:test'
import { execFileSync, spawn } from 'node:child_process'
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { exclusiveFile } from '../unified/result-storage.ts'
import { useTempDirs } from './helpers/temp-dir.ts'

const temporary = useTempDirs('trident-extra-source-ownership-')
// This exercises local acquisition through the public preparation API. CI must
// never acquire benchmark artifacts, including these local fixture repositories.
const localPreparation = test.skipIf(['CI', 'GITHUB_ACTIONS', 'GITLAB_CI', 'BUILDKITE', 'CIRCLECI', 'TF_BUILD', 'JENKINS_URL', 'TEAMCITY_VERSION'].some(name => {
  const value = process.env[name]
  return value !== undefined && value !== '' && !/^(?:0|false|no)$/i.test(value)
}))

function fixture() {
  const root = temporary.dir(), remote = join(root, 'remote'), cache = join(root, 'cache'), ready = join(root, 'ready'), resume = join(root, 'resume')
  mkdirSync(remote)
  execFileSync('git', ['init', '--quiet'], { cwd: remote })
  const revisions: string[] = []
  for (const label of ['A', 'B']) {
    writeFileSync(join(remote, 'beautiful_mermaid.py'), `import os, time
if os.environ.get('EXTRA_TEST_HOLD') == '1':
    open(${JSON.stringify(ready)}, 'w').write('ready')
    while not os.path.exists(${JSON.stringify(resume)}): time.sleep(0.01)
print('invalid' if os.environ.get('EXTRA_TEST_FAIL') == '1' else '┌───────┐     ┌─────┐\\n│ Start │────▶│ End │\\n└───────┘     └─────┘')
# revision ${label}
`)
    execFileSync('git', ['add', '.'], { cwd: remote })
    execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', 'commit', '--quiet', '-m', label], { cwd: remote })
    revisions.push(execFileSync('git', ['rev-parse', 'HEAD'], { cwd: remote, encoding: 'utf8' }).trim())
  }
  const runner = join(root, 'prepare.mjs')
  writeFileSync(runner, `import {prepareExtraCommunitySource} from ${JSON.stringify(resolve(import.meta.dir, '../unified/community-extra-source.ts'))};
const [pin,id]=process.argv.slice(2);
try { const artifact=await prepareExtraCommunitySource({id,repo:'https://github.com/'+id,head:pin,outputs:['terminal'],benchmark:{adapter:'extra-source',sourceAdapter:'orbiter-python',sourcePin:pin,outputs:['terminal']}},${JSON.stringify(cache)},${JSON.stringify(remote)});console.log(JSON.stringify({artifact})); }
catch(error){console.log(JSON.stringify({error:String(error)}));}
`)
  const prepare = (pin: string, id = 'fixture/first', environment: NodeJS.ProcessEnv = {}) => {
    const child = spawn(process.execPath, [runner, pin, id], { env: { ...process.env, ...environment }, stdio: ['ignore', 'pipe', 'pipe'] })
    let stdout = '', stderr = ''
    child.stdout.on('data', chunk => { stdout += chunk })
    child.stderr.on('data', chunk => { stderr += chunk })
    const result = new Promise<any>((accept, reject) => {
      child.once('error', reject)
      child.once('close', code => {
        if (code !== 0) { reject(Error(`Preparation process exited ${code}: ${stderr}`)); return }
        try { accept(JSON.parse(stdout)) } catch { reject(Error(`Invalid preparation reply: ${stdout}; ${stderr}`)) }
      })
    })
    return { child, result }
  }
  return { root, remote, cache, ready, resume, revisions, prepare, lock: (pin: string) => join(cache, 'extra-source', `orbiter-python@${pin}`, 'source.preparation.lock') }
}

async function until(path: string) {
  const deadline = Date.now() + 10_000
  while (!existsSync(path)) {
    if (Date.now() > deadline) throw Error('Preparation did not reach the admission barrier')
    await new Promise(resolve => setTimeout(resolve, 10))
  }
}

localPreparation('extra-source acquisition excludes another process sharing its checkout while independent sources proceed', async () => {
  const f = fixture(), pin = f.revisions[0]!, trace = process.env.TRIDENT_EXTRA_SOURCE_TRACE
  const observe = (action: string | null, owner: string, first: string, second: string) => {
    if (trace) appendFileSync(trace, JSON.stringify({ action, state: { owner, phase: { w1: first, w2: second } } }) + '\n')
  }
  observe(null, 'none', 'waiting', 'waiting')
  const owner = f.prepare(pin, 'fixture/first', { EXTRA_TEST_HOLD: '1' })
  try {
    await until(f.ready)
    expect(JSON.parse(readFileSync(f.lock(pin), 'utf8')).pid).toBe(owner.child.pid)
    observe('Acquire', 'w1', 'holding', 'waiting')
    // A different project label still resolves to this exact physical checkout.
    const contender = await f.prepare(pin, 'fixture/alias').result
    expect(contender.artifact).toBeUndefined()
    expect(contender.error).toContain('Operation already owned or interrupted')
    expect(contender.error).toContain(f.lock(pin))
    observe('Reject', 'w1', 'holding', 'rejected')
    const independent = await f.prepare(f.revisions[1]!, 'fixture/independent').result
    expect(independent.artifact.sourceRevision).toBe(f.revisions[1])
    expect(independent.artifact.reviewed).toBe(true)
    expect(existsSync(f.lock(f.revisions[1]!))).toBe(false)
    writeFileSync(f.resume, 'resume')
    const completed = await owner.result
    expect(completed.artifact.sourceRevision).toBe(pin)
    expect(completed.artifact.reviewed).toBe(true)
    expect(existsSync(f.lock(pin))).toBe(false)
    observe('Release', 'none', 'done', 'rejected')
    const reused = await f.prepare(pin).result
    expect(reused.artifact.sourceFiles).toEqual(completed.artifact.sourceFiles)
    expect(reused.artifact.detail).toContain('exact physical admitted artifact reused')
    expect(readFileSync(join(reused.artifact.root, 'beautiful_mermaid.py'), 'utf8')).toContain('# revision A')
  } finally {
    writeFileSync(f.resume, 'cleanup')
    await owner.result.catch(() => {})
    owner.child.kill('SIGKILL')
  }
}, 30_000)

localPreparation('extra-source normal admission errors release ownership and allow a clean retry', async () => {
  const f = fixture(), pin = f.revisions[0]!
  const failed = await f.prepare(pin, 'fixture/first', { EXTRA_TEST_FAIL: '1' }).result
  expect(failed.artifact).toBeUndefined()
  expect(failed.error).toContain('Public CLI protocol admission failed')
  expect(existsSync(f.lock(pin))).toBe(false)
  const retried = await f.prepare(pin).result
  expect(retried.artifact.sourceRevision).toBe(pin)
  expect(retried.artifact.reviewed).toBe(true)
  expect(existsSync(f.lock(pin))).toBe(false)
  // Receipt validation must also remain inside the same checkout ownership.
  {
    using owner = exclusiveFile(f.lock(pin))
    const contender = await f.prepare(pin).result
    expect(contender.artifact).toBeUndefined()
    expect(contender.error).toContain('Operation already owned or interrupted')
  }
  expect(existsSync(f.lock(pin))).toBe(false)
}, 30_000)
