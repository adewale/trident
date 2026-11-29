import json,sys
from pathlib import Path
from collections import Counter
from urllib.parse import quote
plan=json.load(open(Path(__file__).with_name('selection.json')))
run=Path(sys.argv[1]);summaries=[];identities=[];bad=[]
def indexed(cases,upstream):
 counts=Counter();out={}
 for row in cases:
  path=row['file'].removeprefix(str(upstream).rstrip('/')+'/');ordinal=counts[path];counts[path]+=1
  key=path+'\0'+str(ordinal);out[key]=row
 return out
for artifact in plan['artifacts']:
 label=artifact['label'];folder=run/label
 raw=json.load(open(folder/'results.json'));identities.append(raw['controlIdentity'])
 assert raw['pin']==plan['pin'],(label,'wrong source pin')
 assert raw['selectedFiles']==plan['selectedFileCount'],(label,'selection changed')
 candidate=next(row for row in raw['results'] if row['project']==plan['project'])
 control=next(row for row in raw['results'] if row['project']=='mermaid-js/mermaid')
 assert candidate['revision']==artifact['revision'],(label,'wrong revision')
 job=json.load(open(folder/quote(plan['project'],safe='')/'job.json'))
 actual=indexed(candidate['cases'],job['upstream']);reference=indexed(control['cases'],job['upstream']);targets=[]
 for expected in plan['targets']:
  row=actual.get(expected['key']);ref=reference.get(expected['key'])
  assert row and ref,(label,'missing callback',expected)
  assert row['name']==expected['name']==ref['name'],(label,'name/index mismatch',expected,row)
  item={**expected,**{k:row[k] for k in ['status','calls','reason'] if k in row},'controlStatus':ref['status']}
  targets.append(item)
  if row['status']!='passed' or ref['status']!='passed' or row['calls']<1:bad.append({'artifact':label,**item})
 job=json.load(open(folder/quote(plan['project'],safe='')/'job.json'))
 assert job['target'].get('observationEntry'),(label,'public root target metadata absent')
 assert set(file['path'] for file in job['files'])==set(plan['files']),(label,'actual runner files changed')
 assert job['target']['peer']['artifact']['candidate']['sha256']==artifact['archiveSha256'],(label,'wrong archive identity')
 vitest=json.load(open(folder/quote(plan['project'],safe='')/'vitest.json'))
 suite_failures=[{'file':row['name'],'message':row.get('message'),'status':row.get('status')} for row in vitest['testResults'] if row.get('message')]
 summaries.append({'artifact':artifact,'controlIdentity':raw['controlIdentity'],'selectedFiles':raw['selectedFiles'],'candidateCounts':candidate['counts'],'targetCounts':dict(Counter(row['status'] for row in targets)),'groupCounts':{group:dict(Counter(row['status'] for row in targets if row['group']==group)) for group in plan['groups']},'actualPublicRoot':job['target']['observationEntry'],'allFourBoxCallbacksPassed':all(row['status']=='passed' for row in targets if row['group']=='treeview-box'),'targets':targets,'suiteFailures':suite_failures})
assert len(set(identities))==1,'Different source controls across two target artifacts'
result={'protocol':'agentic-targeted-native-observation-verification-v1','pin':plan['pin'],'controlIdentity':identities[0],'expectedPerArtifact':39,'allTargetsPassed':not bad,'artifacts':summaries,'nonpasses':bad,'method':plan['method']}
(run/'verification.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps({'controlIdentity':result['controlIdentity'],'expectedPerArtifact':39,'allTargetsPassed':not bad,'artifacts':[{k:row[k] for k in ['artifact','targetCounts','groupCounts','allFourBoxCallbacksPassed']} for row in summaries]},indent=2))
if bad:raise SystemExit(1)
