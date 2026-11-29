"""Read-only independent integrity/count check. No parser or benchmark execution."""
import collections,gzip,hashlib,json
from pathlib import Path
p=Path(__file__).resolve().parent
read=lambda name:json.loads(gzip.decompress((p/(name+'.gz')).read_bytes()))
ledger=json.loads((p/'triage137.json').read_text());exact=read('exact137.json');inputs=read('inputs137.json');a=read('frozen927-native.json');b=read('locale78-native.json')
keys=lambda rows:[r['key'] for r in rows]
assert len(ledger['cases'])==len(set(keys(ledger['cases'])))==137
assert set(keys(ledger['cases']))==set(keys(exact['cases']))==set(keys(inputs))==set(keys(a['rows']))==set(keys(b['rows']))
assert all(r['rawStatus']=='failed' and r['classifiedDisposition']=='failed' for r in exact['cases'])
assert all(r['calls'] for r in inputs)
counts=dict(collections.Counter(r['category'] for r in ledger['cases']))
assert counts==ledger['categoryCounts'] and sum(counts.values())==137
assert sum(len(g['keys']) for g in ledger['groups'].values())==137
assert sum(len(r['calls']) for r in inputs)==sum(len(r['calls']) for r in a['rows'])==sum(len(r['calls']) for r in b['rows'])==149
def norm(x):
 if isinstance(x,dict):return {k:norm(v) for k,v in x.items() if k not in ['stack','sourceURL','originalLine','originalColumn']}
 if isinstance(x,list):return [norm(v) for v in x]
 if isinstance(x,str):return x.replace(a['artifact']['archiveSha256'],'ARTIFACT').replace(b['artifact']['archiveSha256'],'ARTIFACT')
 return x
assert norm(a['rows'])==norm(b['rows'])
manifest=json.loads((p/'manifest.json').read_text())
for name,expected in manifest.items():
 data=(p/name).read_bytes();assert len(data)==expected['bytes'];assert hashlib.sha256(data).hexdigest()==expected['sha256']
print(json.dumps({'exactFailedScoredKeys':137,'categories':counts,'nativeCallsPerArtifact':149,'normalizedNativeDifferences':0,'manifestEntriesVerified':len(manifest),'scoreAdjustments':0},indent=2))
