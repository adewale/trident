// One host for the correctness and resource probes. Keep URL and the
// Typst two-argument protocol identical in the two experiments.
import {runInNewContext} from 'node:vm'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'

export function releasedRenderer(key,directory,now){
  assert.ok(['Nimaki','MoonBit'].includes(key))
  const hash=x=>createHash('sha256').update(x).digest('hex')
  function bytes(file,expected){
    const data=readFileSync(join(directory,file));
    assert.equal(hash(data),expected);
    return data;
  }

  function nimaki(){
    // v0.4.0 classic script, with a URL constructor for link validation.
    const binary=bytes('nimaki.js','15d4889f1ceeeb851100da73e243926d95a15c00e3a04cd6a3492f38d0d44b76');
    const context={TextDecoder,TextEncoder,URL,atob,btoa};
    runInNewContext(binary.toString(),context);
    assert.equal(context.nimaki.version,'0.4.0');
    assert.equal(context.nimaki.peleVersion,'1.13.0');
    return source=>context.nimaki.render(source,{now});
  }

  function moonbit(){
    // v0.2.0 Typst plugin. Reproduce the two byte arguments and decode the
    // result of try_render before any Typst theme or image transformations.
    const mod=new WebAssembly.Module(bytes('plugin.wasm','4c574ec0cf068db066b8e9b54dc3d8ffac722189654dbb6e43a117a590835974'));
    let args,result,api;
    const reset=()=>api=new WebAssembly.Instance(mod,{typst_env:{
      wasm_minimal_protocol_write_args_to_buffer(p){
        new Uint8Array(api.memory.buffer,p,args.length).set(args);
      },
      wasm_minimal_protocol_send_result_to_host(p,n){
        result=Buffer.from(api.memory.buffer,p,n).toString();
      }
    }}).exports;
    reset();
    return source=>{
      const data=Buffer.from(source),options=Buffer.from(JSON.stringify({now}));
      args=Buffer.concat([data,options]);
      result=undefined;
      try {
        const ret=api.try_render(data.length,options.length);
        if(ret!==0)throw Error('Typst protocol error '+ret);
        return JSON.parse(result);
      } catch(e){
        reset();
        throw e;
      }
    };
  }
  return key==='Nimaki'?nimaki():moonbit()
}
