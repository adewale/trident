// Audit-only prototype: no authored source or statement.text is read.
export function projectDocuments(events) {
  const docs=new Map(), stack=[], nodes=new Map(), opened=new Set()
  const bookkeeping=new Set(['reset-scope-membership','resolve-group-owner','resolve-member-owner'])
  let current=[]
  const unknownDescription=record=>Object.defineProperty(record,'description',{get(){throw Error('Native label equal to id does not distinguish a bare declaration from an equal-text alias')},enumerable:true})
  const state=(id,label)=>{const value={stmt:'state',id,type:'default'};return label!==id?{...value,description:label}:unknownDescription(value)}
  const flush=()=>{
    if(!current.length)return
    const mutations=current.filter(e=>e.unit==='mutation'&&!bookkeeping.has(e.kind));current=[]
    const frame=stack.at(-1), opens=mutations.filter(e=>e.kind==='open-group'), closes=mutations.filter(e=>e.kind==='close-group'), edges=mutations.filter(e=>e.kind==='add-edge')
    for(const event of mutations)if(['add-node','upsert-node'].includes(event.kind))nodes.set(event.value.id,event.value)
    if(opens.length===1){
      const value=opens[0].value
      if(value.parent!==frame?.id)throw Error('Unmatched native group parent')
      stack.push({id:value.id,label:value.label,entries:[],bad:opened.has(value.id)?'Reopened native composite merges separate Mermaid documents':undefined});opened.add(value.id);return
    }
    if(closes.length===1){
      const value=closes[0].value
      if(!frame||value.id!==frame.id)throw Error('Unbalanced native group close')
      stack.pop();const projected=frame.bad?new Error(frame.bad):frame.entries;docs.set(frame.id,projected)
      const entry=state(frame.id,frame.label);entry.doc=projected
      stack.at(-1)?.entries.push(entry);return
    }
    if(!frame)return // No root document is claimed by this prototype.
    if(edges.length===1){
      const edge=edges[0].value, assignments=mutations.filter(e=>e.kind==='assign-class')
      if(edge.source===edge.target&&assignments.length){frame.bad='Same-id endpoints do not attribute inline classes to a side';return}
      const endpoint=(id)=>{
        const result={stmt:'state',id,type:'default',description:''}
        const classes=assignments.filter(e=>e.value.id===id).map(e=>e.value.name)
        if(classes.length)result.classes=classes
        const node=nodes.get(id)
        if(node?.shape==='state-start')result.start=true
        if(node?.shape==='state-end')result.start=false
        return result
      }
      frame.entries.push({stmt:'relation',state1:endpoint(edge.source),state2:endpoint(edge.target),...(edge.label!==undefined?{description:edge.label}:{})});return
    }
    const additions=mutations.filter(e=>e.kind==='add-node')
    if(additions.length===1&&additions[0].value.shape==='rounded'&&mutations.every(e=>['add-node','add-member'].includes(e.kind))){
      const value=additions[0].value;frame.entries.push(state(value.id,value.label));return
    }
    frame.bad='State statement has no uniquely attributable structured declaration/relation value'
  }
  for(const event of events){
    if(event.family!=='state')throw Error('Wrong observation family')
    if(event.unit==='statement'){
      flush();if(event.kind==='header')continue
      if(event.kind!=='statement')throw Error('Unreviewed native statement kind')
      current=[{unit:'boundary'}]
    }else if(event.unit==='mutation')current.push(event)
    else throw Error('Unreviewed observation unit')
  }
  flush();if(stack.length)throw Error('Unclosed native composite')
  return docs
}
