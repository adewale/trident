import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
const dir=process.env.TRIDENT_TRIAGE_DIR??import.meta.dir, inputs=JSON.parse(readFileSync(dir+'/inputs137.json','utf8'))
const selected=inputs.filter((r:any)=>r.file.includes('/er/')||r.file.includes('/cynefin/')||r.file.includes('/radar/')||(r.file.includes('/state/')&&r.ordinal===10)||(r.file.includes('/agentflow/')&&!/error|blank-line|empty-metadata/.test(r.file))||(r.file.includes('/sequence/')&&r.ordinal===38))
const hash=(s:string)=>({bytes:s.length,sha256:createHash('sha256').update(s).digest('hex'),text:s})
for(const [label,prepared] of [['frozen927',process.env.TRIDENT_FROZEN_PREPARED??'/workspace/trident-follow-up/frozen-head-community-prepared.json'],['locale78',process.env.TRIDENT_COMPAT_PREPARED??'/workspace/trident-follow-up/compat-artifacts/community-prepared.json']] as const){
 const artifact=JSON.parse(readFileSync(prepared,'utf8')).find((p:any)=>p.node.id==='adewale/agentic-mermaid').artifact
 const manifest=JSON.parse(readFileSync(resolve(artifact.root,'package.json'),'utf8')),root=await import(pathToFileURL(resolve(artifact.root,manifest.exports['.'].import)).href),agent=await import(pathToFileURL(resolve(artifact.root,manifest.exports['./agent'].import)).href)
 const rows=[]
 for(const r of selected){const calls=[];for(const c of r.calls.filter((c:any)=>c.phase!=='hook')){
  const call:any={source:c.source}; for(const [op,run] of Object.entries({svg:()=>hash(root.renderMermaidSVG(c.source)),ascii:()=>hash(root.renderMermaidASCII(c.source)),verify:()=>agent.verifyMermaid(c.source),serialize:()=>{const parsed=root.parseRegisteredMermaid(c.source);return parsed.ok?agent.serializeMermaid(parsed.value):parsed}}))try{call[op]=await run()}catch(e:any){call[op]={error:{name:e.name,message:e.message}}}
  calls.push(call)
 }rows.push({key:r.key,file:r.file,ordinal:r.ordinal,calls})}
 for(const source of ['radar-beta\nticks 64','radar-beta\nticks 65','radar-beta\nticks 1000000']){const parsed=root.parseRegisteredMermaid(source);rows.push({key:'bounded-radar-extra',source,parsed})}
 writeFileSync(dir+'/'+label+'-surfaces.json',JSON.stringify(rows,null,2)+'\n');console.log(label,selected.length,'callback cross-surface probes')
}
