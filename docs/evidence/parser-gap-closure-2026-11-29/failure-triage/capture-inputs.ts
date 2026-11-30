// Read-only diagnostic: execute only original JavaScript source construction
// with no-op assertions and a parse-argument recorder. This does not parse any
// Mermaid input or execute candidate code, and produces no benchmark verdict.
import {readFileSync,writeFileSync} from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
import {join} from 'node:path'
const dir=process.env.TRIDENT_TRIAGE_DIR??import.meta.dir
const upstreamRoot=process.env.TRIDENT_UPSTREAM_ROOT??'/workspace/mermaid'
const failures=JSON.parse(readFileSync(dir+'/exact137.json','utf8')).cases
const results:any[]=[]
for(const file of new Set(failures.map((c:any)=>c.file)) as Set<string>){
 const original=readFileSync(join(upstreamRoot,file),'utf8'),ast=ts.createSourceFile(file,original,ts.ScriptTarget.Latest,true)
 const suites:any[]=[];const globalHooks:any[]=[];const registered:any[]=[];let calls:any[]=[];let phase="hook"
 let any:any
 const capture=(label:string,args:any[])=>{calls.push({phase,label,args:args.filter(x=>typeof x==='string'||typeof x==='number'||typeof x==='boolean'),source:typeof args[1]==='string'&&['gitGraph','pie','info','architecture','packet','radar','treemap','sequence','flowchart','state'].includes(args[0])?args[1]:args.find(x=>typeof x==='string')});return any}
 const make=(name:string):any=>new Proxy(function(){},{get(_t,key){
 if(key==='then')return undefined
 if(key===Symbol.iterator)return function*(){}
 if(key===Symbol.toPrimitive)return ()=>''
 if(key==='length')return 0
 if(['parse','getDiagramFromText','parseDiagram','fromText'].includes(String(key)))return (...args:any[])=>capture(name+'.'+String(key),args)
 if(['forEach','map','filter','values','entries','keys'].includes(String(key)))return ()=>[]
 return make(name+'.'+String(key))
 },apply(_t,_this,args){if(/(?:^|\.)(?:parse|parseDiagram|getDiagramFromText|fromText|gitGraphParse)$/.test(name))return capture(name,args);return any},construct(){return any},ownKeys(){return []}})
 any=make('value')
 const expectation=(value:any):any=>new Proxy(function(){},{get(_t,key){
 if(key==='then')return undefined
 if(['toThrow','toThrowError','toThrowErrorMatchingSnapshot','toThrowErrorMatchingInlineSnapshot'].includes(String(key)))return (..._args:any[])=>{if(typeof value==='function')try{value()}catch{};return expectation(undefined)}
 if(['not','resolves','rejects','to','deep','be','have','and'].includes(String(key)))return expectation(value)
 return (..._args:any[])=>expectation(undefined)
 },apply(){return expectation(undefined)}})
 const expect:any=new Proxy(expectation,{get(_t,key){if(key==='assertions'||key==='hasAssertions')return ()=>{};return (..._args:any[])=>any}})
 const register:any=(name:string,run:any)=>{registered.push({name:[...suites.map(s=>s.name),name].join(' '),run,hooks:[...globalHooks,...suites.flatMap(s=>s.hooks)]})}
 const format=(name:string,args:any[])=>{let i=0;return name.replace(/%[sdifjo]/g,()=>String(args[i++]))}
 register.each=(values:any[])=>((name:string,fn:any)=>{for(const value of values){const params=Array.isArray(value)?value:[value];register(format(name,params),()=>fn(...params))}})
 register.skip=register;register.todo=(name:string)=>register(name,()=>{});register.only=register;register.fails=register;register.concurrent=register
 const describe:any=(name:string,run:any)=>{suites.push({name,hooks:[]});run();suites.pop()}
 describe.skip=describe;describe.only=describe;describe.each=(values:any[])=>((name:string,fn:any)=>{for(const value of values){const params=Array.isArray(value)?value:[value];describe(format(name,params),()=>fn(...params))}})
 const importValue=(source:string,name:string)=>{
 if(name==='parse'||name==='parseDiagram'||name==='gitGraphParse')return (...args:any[])=>capture(source+':'+name,args)
 if(name==='expect')return expect
 if(['it','test'].includes(name))return register
 if(name==='describe')return describe
 if(name==='beforeEach')return (fn:any)=>(suites.at(-1)?.hooks??globalHooks).push(fn)
 if(['beforeAll','afterAll','afterEach'].includes(name))return ()=>{}
 return make(source+':'+name)
 }
 const edits:any[]=[]
 for(const statement of ast.statements){
  if(!ts.isImportDeclaration(statement))continue
  const clause=statement.importClause, source=(statement.moduleSpecifier as any).text;const definitions=[]
  if(clause&&!clause.isTypeOnly){
   if(clause.name)definitions.push(`const ${clause.name.text}=__import(${JSON.stringify(source)},'default')`)
   if(clause.namedBindings){if(ts.isNamespaceImport(clause.namedBindings))definitions.push(`const ${clause.namedBindings.name.text}=__import(${JSON.stringify(source)},'*')`)
    else for(const entry of clause.namedBindings.elements)if(!entry.isTypeOnly)definitions.push(`const ${entry.name.text}=__import(${JSON.stringify(source)},${JSON.stringify(entry.propertyName?.text??entry.name.text)})`)
   }
  }
  edits.push({start:statement.getStart(ast),end:statement.end,text:definitions.join(';')+';'})
 }
 let code=original;for(const edit of edits.reverse())code=code.slice(0,edit.start)+edit.text+code.slice(edit.end)
 const context=vm.createContext({__import:importValue,describe,it:register,test:register,expect,vi:any,beforeEach:(fn:any)=>(suites.at(-1)?.hooks??globalHooks).push(fn),beforeAll:()=>{},afterAll:()=>{},afterEach:()=>{},console:{log(){},warn(){},error(){}},setTimeout,clearTimeout,globalThis:{}})
 let setupError:any
 try{vm.runInContext(ts.transpile(code,{target:ts.ScriptTarget.ES2022}),context,{timeout:5000})}catch(e:any){setupError={message:e.message,stack:e.stack}}
 for(const row of failures.filter((c:any)=>c.file===file)){
 const matches=registered.filter(c=>c.name.replace(/\s+/g,' ').trim()===row.name.replace(/\s+/g,' ').trim())
 const callback=matches.length===1?matches[0]:registered[row.ordinal]?.name===row.name?registered[row.ordinal]:undefined
 calls=[];let error:any
 if(callback)try{phase="hook";for(const hook of callback.hooks)await hook();phase="callback";await callback.run()}catch(e:any){error={message:e.message,stack:e.stack}}
 results.push({key:row.key,file,name:row.name,ordinal:row.ordinal,registered:registered.length,matchCount:matches.length,setupError,extractionError:error,callback:callback?.run.toString(),calls})
 }
}
writeFileSync(dir+'/inputs137.json',JSON.stringify(results,null,2)+'\n')
console.log(JSON.stringify({total:results.length,captured:results.filter(r=>r.calls.some((c:any)=>typeof c.source==='string')).length,noCalls:results.filter(r=>!r.calls.length).map(r=>({key:r.key,setupError:r.setupError?.message,error:r.extractionError?.message,matchCount:r.matchCount})),errors:results.filter(r=>r.extractionError).map(r=>({key:r.key,message:r.extractionError.message}))},null,2))
