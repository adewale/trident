// Portable adapter of the recorded isolated proof. No renderer, worker or timing run.
import fs from 'node:fs'
import {resolve, dirname, join} from 'node:path'
import {fileURLToPath, pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const family = 'sequence'
const usage='node reproduce.mjs --variant baseline71|current --trident VIEW_CHECKOUT --prepared-frozen FROZEN_JSON --prepared-local LOCAL_JSON [--out DIRECTORY]'
const args={}
for(let i=2;i<process.argv.length;i+=2){const key=process.argv[i],value=process.argv[i+1];if(!['--variant','--trident','--prepared-frozen','--prepared-local','--out'].includes(key)||!value||args[key])throw Error(usage);args[key]=value}
for(const key of ['--variant','--trident','--prepared-frozen','--prepared-local'])if(!args[key])throw Error(usage)
if(!['baseline71','current'].includes(args['--variant']))throw Error(usage)
const views=resolve(args['--trident']),repo=resolve(dirname(fileURLToPath(import.meta.url)),'../../../..'),out=resolve(args['--out']??process.cwd())
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const {nativeSchemaView}=await import(pathToFileURL(join(views,'unified/mermaid-fidelity/schema-views.mjs')).href)
const parseAgenticSource=family==='sequence'?(await import(pathToFileURL(join(views,'unified/mermaid-fidelity/agentic-parser.mjs')).href)).parseAgenticSource:undefined
const hooks={unavailable:reason=>{throw Error('gap: '+reason)},unsupported:reason=>{throw Error('unsupported: '+reason)}}
const fixture=JSON.parse(fs.readFileSync(join(repo,'tests/fixtures',family==='class'?'agentic-class-observation-models.json':'agentic-head-sequence-observations.json'),'utf8'))
const inputs=family==='class'?['exactOne','exactMultiple'].map(key=>({name:key,source:fixture.artifacts[0].cases[key].source})):fixture.rows.filter(row=>row.name.startsWith('original:'))
const identities=[
 {name:'frozen927',file:args['--prepared-frozen'],revision:'927b907d79325d8db5b6b892f51fd7b3fd7c94d6',archive:'98a0cc422976e479c25010ac3ebfe8b1c08a70ac26470050c6a6f92f8ce984bb'},
 {name:'localE78',file:args['--prepared-local'],revision:'e78e68a7448b13ff54668578e9b29ca8b59f4b6c',archive:'3931cbb2e33af62364028ce06ac6e1e68301f53918e4b4a3952f3059df651d54'},
]
const rows=[],artifacts=[]
for(const identity of identities){
 const prepared=JSON.parse(fs.readFileSync(identity.file,'utf8')).find(row=>row.node.id==='adewale/agentic-mermaid'),artifact=prepared?.artifact
 assert.equal(artifact?.revision,identity.revision,'Retain the exact SDK revision')
 assert.equal(artifact?.candidate?.sha256,identity.archive,'Retain the exact SDK archive')
 assert.equal(sha(fs.readFileSync(artifact.candidate.tarball)),identity.archive,'Verify retained archive bytes')
 const rootFile=join(artifact.root,'dist/index.js'),api=await import(pathToFileURL(rootFile).href),agent=await import(pathToFileURL(join(artifact.root,'dist/agent.js')).href)
 artifacts.push({name:identity.name,revision:identity.revision,archiveSha256:identity.archive,rootModuleSha256:sha(fs.readFileSync(rootFile))})
 for(const input of inputs){
  let result
  try{
   if(family==='sequence'){
    const parsed=parseAgenticSource(agent,'sequence',input.source,api)
    const raw={...parsed.model,nativeParser:parsed.operation,editingModel:parsed.editingModel,editingComments:parsed.editingComments,editingIgnoredStatements:parsed.editingIgnoredStatements,nativeParserObservation:parsed.observation}
    const messages=nativeSchemaView('adewale/agentic-mermaid','sequence',raw,hooks).getMessages()
    if(input.name==='original: should handle no-label opt'){assert.equal(messages[1].message,'');assert.equal(messages[2].message,'I am good thanks!')}
    else assert.equal(messages[1].message,'-:<>,')
    result={status:'passed',types:messages.map(message=>message.type),messageTexts:messages.map(message=>message.message)}
   }else{
    const events=[],model=api.withParserObservation('class',event=>events.push(event),()=>api.parseClassDiagram(input.source))
    const raw={...model,nativeParser:'parseClassDiagram',nativeParserObservation:{protocol:'agentic-parser-observation-v1',family:'class',operation:'parseClassDiagram',events}}
    const styles=nativeSchemaView('adewale/agentic-mermaid','class',raw,hooks).getClass('Class01').styles
    assert.deepEqual(styles,['fill:#f9f','stroke:#333','stroke-width:6px'])
    result={status:'passed',styles}
   }
  }catch(error){result={status:'failed',reason:String(error.message??error)}}
  rows.push({artifact:identity.name,name:input.name,sourceSha256:sha(input.source),...result})
 }
}
const files=family==='class'?['views/misc.mjs','views/agentic-class-order.mjs']:['agentic-observation.mjs','agentic-parser.mjs','views/sequence.mjs']
const sources=files.map(file=>{const path=join(views,'unified/mermaid-fidelity',file);return{path:'unified/mermaid-fidelity/'+file,sha256:fs.existsSync(path)?sha(fs.readFileSync(path)):null}})
const report={family,variant:args['--variant'],method:'Actual reviewed SDK exports plus the explicitly selected isolated view closure; no private parser/source rewriting/timing. Requalify newer view changes against recorded source manifests.',artifacts,sources,passed:rows.filter(row=>row.status==='passed').length,failed:rows.filter(row=>row.status==='failed').length,rows}
fs.mkdirSync(out,{recursive:true});const target=join(out,family+'-'+args['--variant']+'-reproduction.json');fs.writeFileSync(target,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({file:target,passed:report.passed,failed:report.failed},null,2));process.exitCode=report.failed?1:0
