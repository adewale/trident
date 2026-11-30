import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const {startUpstreamMermaid}=await import(pathToFileURL(resolve(process.env.AGENTIC_SOURCE_ROOT??'/workspace/agentic-mermaid','src/__tests__/helpers/upstream-mermaid.ts')).href)
import {readFileSync,writeFileSync} from 'node:fs'
const dir=process.env.TRIDENT_TRIAGE_DIR??import.meta.dir, ref=startUpstreamMermaid(),rows=JSON.parse(readFileSync(dir+'/frozen927-surfaces.json','utf8')).filter((r:any)=>r.file?.includes('/er/')||r.file?.includes('/cynefin/'))
const out=[]
try{for(const row of rows){const calls=[];for(const c of row.calls)calls.push({source:c.source,sourceAccepted:await ref.publicAccepts(c.source),serialized:c.serialize,serializedAccepted:typeof c.serialize==='string'?await ref.publicAccepts(c.serialize):null});out.push({key:row.key,file:row.file,ordinal:row.ordinal,calls})}}finally{ref.close()}
writeFileSync(dir+'/reference12.2.json',JSON.stringify({reference:'Agentic devDependency Mermaid12.2.0 isolated real DOMPurify helper, public parse',rows:out},null,2)+'\n')
