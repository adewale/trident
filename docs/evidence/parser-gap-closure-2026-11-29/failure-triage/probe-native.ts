import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const dir=process.env.TRIDENT_TRIAGE_DIR??import.meta.dir
const input=JSON.parse(readFileSync(dir+'/inputs137.json','utf8'))
const family=(file:string)=>file.includes('packages/parser/tests/gitGraph')?'gitgraph':file.includes('/agentflow/')?'agentflow':file.includes('/flowchart/')?'flowchart':file.includes('/user-journey/')?'journey':file.includes('/git/')?'gitgraph':file.match(/\/diagrams\/([^/]+)/)?.[1]
const strict:Record<string,string>={class:'parseClassDiagram',er:'parseErDiagram',sequence:'parseSequenceDiagram',agentflow:'parseAgentflowModel'}
function snapshot(value:any,seen=new Map<any,string>(),path='$'):any{
 if(value===null||typeof value!=='object')return typeof value==='function'?undefined:value
 if(seen.has(value))return {$ref:seen.get(value)}
 seen.set(value,path)
 let result:any
 if(value instanceof Map)result={$map:[...value].map(([k,v],i)=>[snapshot(k,seen,path+'.'+i+'.key'),snapshot(v,seen,path+'.'+i+'.value')])}
 else if(value instanceof Set)result={$set:[...value].map((v,i)=>snapshot(v,seen,path+'.'+i))}
 else if(Array.isArray(value))result=value.map((v,i)=>snapshot(v,seen,path+'.'+i))
 else {result={};for(const k of Object.keys(value)){const entry=snapshot(value[k],seen,path+'.'+k);if(entry!==undefined)result[k]=entry}}
 seen.delete(value);return result
}
const error=(e:any)=>({name:e?.name,message:e?.message,...Object.fromEntries(Object.getOwnPropertyNames(e??{}).filter(k=>k!=='stack').map(k=>[k,snapshot(e[k])])),stack:e?.stack})
for(const [label,prepared] of [['frozen927',process.env.TRIDENT_FROZEN_PREPARED??'/workspace/trident-follow-up/frozen-head-community-prepared.json'],['locale78',process.env.TRIDENT_COMPAT_PREPARED??'/workspace/trident-follow-up/compat-artifacts/community-prepared.json']] as const){
 const artifact=JSON.parse(readFileSync(prepared,'utf8')).find((p:any)=>p.node.id==='adewale/agentic-mermaid').artifact
 if(createHash('sha256').update(readFileSync(artifact.candidate.tarball)).digest('hex')!==artifact.candidate.sha256)throw Error('Archive changed')
 const manifest=JSON.parse(readFileSync(resolve(artifact.root,'package.json'),'utf8'))
 const root=await import(pathToFileURL(resolve(artifact.root,manifest.exports['.'].import)).href)
 const rows=[]
 for(const row of input){
  const f=family(row.file),operation=strict[f!]??'parseRegisteredMermaid';const calls=[]
  for(const call of row.calls){
   if(typeof call.source!=='string')throw Error('Missing source '+row.key)
   const events:any[]=[];let native,editing,nativeError,editingError
   try{native=root.withParserObservation(f,(e:any)=>events.push(e),()=>root[operation](call.source))}catch(e){nativeError=error(e)}
   try{editing=operation==='parseRegisteredMermaid'?native:root.parseRegisteredMermaid(call.source)}catch(e){editingError=error(e)}
   calls.push({phase:call.phase,label:call.label,source:call.source,operation,native:snapshot(native),nativeError,editing:snapshot(editing),editingError,events})
  }
  rows.push({key:row.key,file:row.file,name:row.name,ordinal:row.ordinal,family:f,calls})
 }
 writeFileSync(dir+'/'+label+'-native.json',JSON.stringify({artifact:{version:artifact.version,revision:artifact.revision,archiveSha256:artifact.candidate.sha256},rows},null,2)+'\n')
 console.log(label,rows.length,'callbacks',rows.reduce((n,r)=>n+r.calls.length,0),'publiccall records')
}
