import { expect, test } from 'bun:test'
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fidelityOutcomes } from '../unified/mermaid-fidelity.ts'
import { useTempDirs } from './helpers/temp-dir.ts'

const temporary = useTempDirs('fidelity-agentic-layout-fault-')
test('caught native layout faults remain candidate nonpasses for both lazy API paths', () => {
  const root = temporary.dir(), entry = join(root, 'candidate.mjs'), file = join(root, 'original.spec.ts'), audit = join(root, 'audit.jsonl')
  writeFileSync(entry, `export function parseAgentflowModel(){return {kind:'agentflow'}};export function parseRegisteredMermaid(source){return {ok:true,value:{body:{kind:source}}}};export function layoutMermaid(){throw Error('native layout sentinel')}`)
  const job = { upstream: root, reference: root, audit, target: { tool: 'agentic', project: 'adewale/agentic-mermaid', entry }, files: [{ absolute: file, family: 'agentflow', declarations: [] }] }
  const jobPath = join(root, 'job.json'); writeFileSync(jobPath, JSON.stringify(job))
  const script = join(root, 'exercise.ts')
  writeFileSync(script, `import assert from 'node:assert/strict';import {initialize,probeNative,begin,finish} from ${JSON.stringify(resolve(import.meta.dirname, '../unified/mermaid-fidelity/runtime.ts'))};
    const file={filepath:${JSON.stringify(file)},tasks:[]};file.tasks=['agentflow','eventmodeling'].map((name,index)=>({type:'test',name,id:String(index),file,result:{state:'pass'}}));await initialize(file.filepath);
    for(const task of file.tasks){begin(task);const model=probeNative(task.name,task.name);assert.throws(()=>model.nativeLayout(),/native layout sentinel/);finish(task)}`)
  const child = spawnSync(process.execPath, [script], { env: { ...process.env, TRIDENT_FIDELITY_JOB: jobPath }, encoding: 'utf8', timeout: 10000 })
  expect({ status: child.status, stderr: child.stderr }).toEqual({ status: 0, stderr: '' })
  const records = readFileSync(audit, 'utf8').trim().split('\n').map(line => JSON.parse(line))
  expect(records.map(record => record.faults.length)).toEqual([1, 1])
  const reportedPasses = { testResults: [{ name: file, assertionResults: ['agentflow', 'eventmodeling'].map(fullName => ({ fullName, status: 'passed' })) }] }
  expect(fidelityOutcomes(reportedPasses, reportedPasses, records).map((row: any) => row.status)).toEqual(['failed', 'failed'])
})

test('caught class action collector faults remain candidate nonpasses on strict and editing paths', () => {
  for (const strict of [false, true]) {
    const root = temporary.dir(), entry = join(root, 'candidate.mjs'), file = join(root, 'original.spec.ts'), audit = join(root, 'audit.jsonl')
    writeFileSync(entry, `${strict ? "export function parseClassDiagram(){return {kind:'class'}};" : ''}export function parseRegisteredMermaid(){return {ok:true,value:{body:{kind:'class'}}}};export function collectActionRecords(){throw Error('native action collector sentinel')}`)
    const jobPath = join(root, 'job.json')
    writeFileSync(jobPath, JSON.stringify({ upstream: root, reference: root, audit, target: { tool: 'agentic', project: 'adewale/agentic-mermaid', entry }, files: [{ absolute: file, family: 'class', declarations: [] }] }))
    const script = join(root, 'exercise.ts')
    writeFileSync(script, `import assert from 'node:assert/strict';import {initialize,probeNative,begin,finish} from ${JSON.stringify(resolve(import.meta.dirname, '../unified/mermaid-fidelity/runtime.ts'))};
      const file={filepath:${JSON.stringify(file)},tasks:[]};const task={type:'test',name:'class actions',id:'0',file,result:{state:'pass'}};file.tasks=[task];await initialize(file.filepath);begin(task);
      const model=probeNative('class','classDiagram');assert.throws(()=>model.readNativeClassActions(),/native action collector sentinel/);finish(task)`)
    const child = spawnSync(process.execPath, [script], { env: { ...process.env, TRIDENT_FIDELITY_JOB: jobPath }, encoding: 'utf8', timeout: 10000 })
    expect({ status: child.status, stderr: child.stderr }).toEqual({ status: 0, stderr: '' })
    const records = readFileSync(audit, 'utf8').trim().split('\n').map(line => JSON.parse(line))
    expect(records[0].faults).toHaveLength(1)
    const reportedPass = { testResults: [{ name: file, assertionResults: [{ fullName: 'class actions', status: 'passed' }] }] }
    expect(fidelityOutcomes(reportedPass, reportedPass, records).map((row: any) => row.status)).toEqual(['failed'])
  }
})
