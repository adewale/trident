#!/usr/bin/env python3
"""Recount the frozen affected population, without production imports or installed SDKs."""
import collections,gzip,hashlib,json,pathlib,re,sys
run=pathlib.Path(__file__).resolve().parent
repo=run.parents[2]
read=lambda p:json.loads(pathlib.Path(p).read_text())
sha=lambda p:hashlib.sha256(pathlib.Path(p).read_bytes()).hexdigest()
manifest=read(run/'manifest.json')
for name,digest in manifest.items(): assert sha(run/name)==digest,name
summary=read(run/'summary.json')
reviewPaths=[repo/r['path'] for r in summary['reviews']]
for p,r in zip(reviewPaths,summary['reviews']): assert sha(p)==r['sha256'],str(p)
def verdicts(c):
 if isinstance(c.get('unsupportedVerdicts'),list):return list(dict.fromkeys(c['unsupportedVerdicts']))
 reason=str(c.get('reason','')).strip()
 if not reason:return []
 for match in re.finditer('; ',reason):
  prefix=reason[:match.start()];ratio=(len(reason)+2)/(len(prefix)+2)
  if ratio.is_integer()and'; '.join([prefix]*int(ratio))==reason:return [prefix]
 return [reason]
basis_patterns=[('family-table',r'(?:^|\s)has no [\w:<>-]+ parser\b'),('public-library',r'\bdoes not export its [\w:]+ parser\b'),('jison-callback',r'jison yy callback protocol'),('database-protocol',r"spied on or inspected \(Mermaid's parser -> database protocol\)"),('database-api',r"\(the candidate exposes a parser, not Mermaid's database API\)"),('mermaid-pipeline',r'Diagram\.fromText in a shared test|preserveCommentsWhenParsing|\bnot <shared>(?:\W|$)'),('renderer-layout',r"^Mermaid's [\w ]*(?:renderer|getData|getDataStructures|getPacket|host configuration)|Mermaid's maxNodeWidth configuration"),('no-model',r'exposes no parsed model')]
basis=lambda text:next((name for name,pattern in basis_patterns if re.search(pattern,text,flags=re.ASCII)),'model-concept')
by_basis=set();global_reasons=set();confirmations={};disproofs={};reason_key=lambda text:re.sub(r'[0-9]+','N',text)
for path in reviewPaths:
 review=read(path);protocol=review.get('protocol')
 if protocol in ['fidelity-model-concept-review-v1','fidelity-model-concept-review-v2','fidelity-model-concept-disproof-v1']:
  scoped=protocol!='fidelity-model-concept-review-v1'
  for concept in review.get('concepts',[]):
   if concept.get('supersededBy')or concept['verdict']not in ['confirmed','disproved']:continue
   if concept['verdict']=='disproved'and not scoped:continue
   if protocol=='fidelity-model-concept-disproof-v1':assert concept['verdict']=='disproved'
   for project,reasons in concept.get('projects',{}).items():
    for text in reasons:
     k=(project,reason_key(text))
     if not scoped:global_reasons.add(k)
     else:
      scopes=[a for a in review['artifacts']if a['project']==project];assert scopes and all('revision'in a for a in scopes)
      dest=disproofs if concept['verdict']=='disproved'else confirmations;dest.setdefault(k,[]).extend(scopes)
 else:
  for entry in review['assessments']:
   if entry['verdict']=='confirmed'and entry['basis']!='model-concept':by_basis.update((entry['basis'],p)for p in entry['projects'])
def matches(scope,row):return scope['version']==row['version']and scope['revision']==row.get('revision')
def confirmed(text,row):
 k=(row['project'],reason_key(text))
 if any(matches(a,row)for a in disproofs.get(k,[])):return False
 b=basis(text)
 return k in global_reasons or any(matches(a,row)for a in confirmations.get(k,[]))if b=='model-concept'else(b,row['project'])in by_basis
oracle=json.loads(gzip.decompress((run/'refusal-verification.json.gz').read_bytes()));assert oracle['protocol']in ['fidelity-refusal-verification-v1','fidelity-refusal-verification-v2']
def classify(c,row,verification=None):
 if verification is None:verification=oracle
 status=c['status']
 if status in ['passed','failed']:return status
 if status!='unsupported':return 'unassessed'
 assert c.get('unsupportedKind')in ['native','assessment'],'Current raw provenance missing'
 if c['unsupportedKind']=='native':
  sources=c.get('refusedSources',[]);proofs=[verification['verdicts'].get(hashlib.sha256(s.encode()).hexdigest(),{})for s in sources]
  return 'verified-refusal'if proofs and all(v.get('accepted')is True or isinstance(v.get('detectedType'),str)and v['detectedType']for v in proofs)else'unassessed'
 reasons=verdicts(c)
 return 'confirmed-absence'if reasons and all(confirmed(text,row)for text in reasons)else'unassessed'

data=json.loads(gzip.decompress((run/'scored-cases.json.gz').read_bytes()))
assert data['summary']==summary
cases=data['cases'];keys=[c['key'] for c in cases]
assert len(set(keys))==3327
assert hashlib.sha256(json.dumps(sorted(keys),separators=(',',':'),ensure_ascii=False).encode()).hexdigest()==summary['keySha256']
counts=collections.Counter()
for c in cases:
 status=classify(c,{'project':summary['artifact']['project'],'version':summary['artifact']['version'],'revision':summary['artifact']['revision']})
 assert status==c['classification']==c['previousClassification'],c['key']
 assert c['status']==c['previousRawStatus'],c['key']
 counts[status]+=1
assert dict(counts)==summary['counts']
refs=json.loads(gzip.decompress((run/'reference-cases.json.gz').read_bytes()))
def qualification(cases):
 seen=collections.Counter();out={}
 for c in cases:
  key=c['file']+'\0'+str(seen[c['file']]);seen[c['file']]+=1;out[key]=(c['name'],c['status'])
 return out
assert qualification(refs['current'])==qualification(refs['previous'])
assert len(refs['current'])==7364
print(json.dumps({'ready':True,'population':len(cases),'counts':dict(counts),'changedScoredDispositions':0,'referenceCallbacks':len(refs['current'])},indent=2))
