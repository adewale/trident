// Run with Bun: bun replay.mjs PREPARED.json base9069|candidatea651 OUTPUT.json
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {resolve,dirname} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {verifyProvidedCommunityArtifact} from '../../../../unified/community.ts'
const [prepared,label,output]=process.argv.slice(2)
if(!prepared||!['base9069','candidatea651'].includes(label)||!output)throw Error('Expected PREPARED.json base9069|candidatea651 OUTPUT.json')
const here=dirname(fileURLToPath(import.meta.url)),capture=JSON.parse(gunzipSync(readFileSync(resolve(here,label+'-public-probes.json.gz'))))
const artifact=JSON.parse(readFileSync(prepared,'utf8')).find(p=>p.node.id==='adewale/agentic-mermaid').artifact
verifyProvidedCommunityArtifact(artifact)
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
if(artifact.revision!==capture.artifact.revision||artifact.version!==capture.artifact.version||sha(readFileSync(artifact.candidate.tarball))!==capture.artifact.archiveSha256)throw Error('Wrong frozen artifact')
const pkg=JSON.parse(readFileSync(resolve(artifact.root,'package.json'),'utf8')),modules={}
for(const name of ['.','./agent/core']){
 const exposure=pkg.exports[name],entry=typeof exposure==='string'?exposure:exposure.import??exposure.default,bytes=readFileSync(resolve(artifact.root,entry))
 const shipped=execFileSync('tar',['-xOf',artifact.candidate.tarball,'package/'+entry.replace(/^\.\//,'')],{maxBuffer:64*1024*1024})
 if(!bytes.equals(shipped)||sha(bytes)!==capture.entries[name].sha256)throw Error('Public entry bytes changed')
 modules[name]=await import(pathToFileURL(resolve(artifact.root,entry)).href)
}
const root=modules['.'],core=modules['./agent/core'],results={},additional={}
for(const [id,{family,source,operation}] of Object.entries(capture.results)){
 const events=[];try{results[id]={family,source,operation,native:root.withParserObservation(family,e=>events.push(e),()=>root[operation](source)),events}}catch(e){results[id]={family,source,operation,error:{name:e.name,message:e.message},events}}
}
for(const [id,{source,operation}] of Object.entries(capture.additional)){
 try{
  let native
  if(operation==='renderMermaidSVGWithReceipt'){const r=root[operation](source);native={receipt:r.receipt,svgSha256:sha(r.svg)}}
  else if(operation==='analyzeMermaidSource')native=core[operation](source)
  else{const p=core.parseRegisteredMermaid(source);native=p.ok?core[operation](p.value):p}
  additional[id]={source,operation,native}
 }catch(e){additional[id]={source,operation,error:{name:e.name,message:e.message}}}
}
writeFileSync(output,JSON.stringify({artifact:capture.artifact,results,additional},(k,v)=>v instanceof Map?{$map:[...v]}:v instanceof Set?{$set:[...v]}:v,2)+'\n')
