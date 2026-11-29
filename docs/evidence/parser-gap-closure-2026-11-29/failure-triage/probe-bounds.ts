import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const out=[]
for(const [label,prepared] of [['frozen927',process.env.TRIDENT_FROZEN_PREPARED??'/workspace/trident-follow-up/frozen-head-community-prepared.json'],['locale78',process.env.TRIDENT_COMPAT_PREPARED??'/workspace/trident-follow-up/compat-artifacts/community-prepared.json']] as const){
 const artifact=JSON.parse(readFileSync(prepared,'utf8')).find((p:any)=>p.node.id==='adewale/agentic-mermaid').artifact,manifest=JSON.parse(readFileSync(resolve(artifact.root,'package.json'),'utf8')),root=await import(pathToFileURL(resolve(artifact.root,manifest.exports['.'].import)).href)
 for(const ticks of [33,64,65,1000000]){const source=`radar-beta\naxis A,B,C\ncurve c{1,2,3}\nticks ${ticks}`,row:any={artifact:label,ticks,source};for(const op of ['renderMermaidSVG','renderMermaidASCII'])try{row[op]={bytes:root[op](source).length}}catch(e:any){row[op]={error:{name:e.name,message:e.message}}}out.push(row)}
}
writeFileSync((process.env.TRIDENT_TRIAGE_DIR??import.meta.dir)+'/radar-bound-proof.json',JSON.stringify(out,null,2)+'\n')
