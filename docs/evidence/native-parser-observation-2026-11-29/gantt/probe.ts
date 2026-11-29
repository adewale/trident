import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { verifyProvidedCommunityArtifact } from '../../../../unified/community.ts'
import { nativeSchemaView } from '../../../../unified/mermaid-fidelity/schema-views.mjs'
const usage = 'bun probe.ts --frozen-prepared FROZEN927.json --candidate-prepared LOCALE78.json --out FRESH_DIRECTORY'
if (process.argv.slice(2).join(' ') === '--help') { console.log(usage); process.exit(0) }
const args = process.argv.slice(2), options = new Map<string, string>()
for (let index = 0; index < args.length; index += 2) {
  const flag = args[index]!, value = args[index + 1]
  if (!['--frozen-prepared', '--candidate-prepared', '--out'].includes(flag) || !value || options.has(flag)) throw Error(usage)
  options.set(flag, value)
}
if (options.size !== 3) throw Error(usage)
const out = resolve(options.get('--out')!)
mkdirSync(out)
const prepared = [['frozen927', options.get('--frozen-prepared')!], ['locale78', options.get('--candidate-prepared')!]]
const identities: Record<string, { revision: string; sha256: string }> = {
  frozen927: { revision: '927b907d79325d8db5b6b892f51fd7b3fd7c94d6', sha256: '98a0cc422976e479c25010ac3ebfe8b1c08a70ac26470050c6a6f92f8ce984bb' },
  locale78: { revision: 'e78e68a7448b13ff54668578e9b29ca8b59f4b6c', sha256: '3931cbb2e33af62364028ce06ac6e1e68301f53918e4b4a3952f3059df651d54' },
}

const hooks = { unavailable: (why:string):never => {throw Error('gap: '+why)}, unsupported:(why:string):never=>{throw Error('unsupported: '+why)} }
const results:any[]=[]
for(const [label,file] of prepared){
 const artifact=JSON.parse(readFileSync(file!,'utf8')).find((peer:any)=>peer.node.id==='adewale/agentic-mermaid').artifact
 if(createHash('sha256').update(readFileSync(artifact.candidate.tarball)).digest('hex')!==artifact.candidate.sha256 || artifact.candidate.sha256!==identities[label!]?.sha256 || artifact.revision!==identities[label!]?.revision)throw Error('Archive identity differs from the retained evidence')
 verifyProvidedCommunityArtifact(artifact)
 const manifest=JSON.parse(readFileSync(resolve(artifact.root,'package.json'),'utf8'))
 const api=await import(pathToFileURL(resolve(artifact.root,manifest.exports['.'].import)).href)
 const sources=[...['sunday','monday','tuesday','wednesday','thursday','friday','saturday'].map(day=>({name:'weekday-'+day,source:`gantt\ndateFormat YYYY-MM-DD\nweekday ${day}\nTask :a, 2024-01-01, 1d`,weekday:day,excludes:[]})),
 {name:'excludes',source:'gantt\ndateFormat YYYY-MM-DD\nexcludes sunday, MONDAY\nTask :a, 2024-01-01, 1d',weekday:'sunday',excludes:['sunday','monday']},
 {name:'defaults',source:'gantt\nTask :a, 2024-01-01, 1d',weekday:'sunday',excludes:[]},
 {name:'later-weekday-and-excludes',source:'gantt\nweekday monday\nweekday friday\nexcludes weekends\nexcludes 2024-02-01\nTask :a, 2024-01-01, 1d',weekday:'friday',excludes:['weekends','2024-02-01']}]
 for(const entry of sources){
  const parsed=api.parseRegisteredMermaid(entry.source);if(!parsed.ok)throw Error('Native parse refused '+entry.name)
  let calls=0
  const callCount=()=>calls
  const body={...parsed.value.body,readNativeParserObservation:()=>{calls++;const events:any[]=[];api.withParserObservation('gantt',(event:any)=>events.push(event),()=>api.renderMermaidASCII(entry.source));return {protocol:'agentic-parser-observation-v1',family:'gantt',operation:'renderMermaidASCII',events}}}
  const view=nativeSchemaView('adewale/agentic-mermaid','gantt',body,hooks)
  if(callCount()!==0)throw Error('Not lazy')
  const actual={weekday:view.getWeekday(),excludes:view.getExcludes()}
  if(callCount()!==1||actual.weekday!==entry.weekday||JSON.stringify(actual.excludes)!==JSON.stringify(entry.excludes))throw Error(JSON.stringify({entry,actual,calls}))
  if(view.getTasks()[0].task!=='Task')throw Error('Existing tasks getter dropped')
  results.push({artifact:{label,revision:artifact.revision,sha256:artifact.candidate.sha256},name:entry.name,actual,calls})
 }
 console.log(label+' '+sources.length+' native SDK cases pass')
}
writeFileSync(resolve(out,'native-results.json'),JSON.stringify(results,null,2)+'\n')
