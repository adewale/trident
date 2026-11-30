#!/usr/bin/env python3
"""Offline standard-library recount of the portable scored callback bundle."""
import gzip
import hashlib
import json
import re
import sys
from collections import Counter
from pathlib import Path

directory = Path(sys.argv[1])
manifest = json.loads((directory / 'scored-callback-vectors-manifest.json').read_text())
compressed = (directory / manifest['file']).read_bytes()
assert hashlib.sha256(compressed).hexdigest() == manifest['sha256'], 'Compressed evidence digest differs'
raw = gzip.decompress(compressed)
assert hashlib.sha256(raw).hexdigest() == manifest['uncompressedSha256'], 'Uncompressed evidence digest differs'
data = json.loads(raw)
assert data['controlIdentity'] == manifest['controlIdentity']
assert data['workerCommit'] == manifest['workerCommit']
keys = [entry['key'] for entry in data['scope']['callbackTable']]
key_hash = lambda values: hashlib.sha256(json.dumps(sorted(values), ensure_ascii=False, separators=(',', ':')).encode()).hexdigest()
assert key_hash(keys) == data['scope']['tableOrderedKeySha256']
common = data['scope'].get('commonIndexes', range(len(keys)))
assert key_hash([keys[index] for index in common]) == data['scope']['orderedKeySha256']
by_basis, global_reasons = set(), set()
scoped_confirmations, scoped_disproofs = {}, {}
reason_key = lambda text: re.sub(r'[0-9]+', 'N', text)
for review in data['reviews']:
    path = directory / review['path']
    assert hashlib.sha256(path.read_bytes()).hexdigest() == review['sha256'], 'Review digest differs: ' + str(path)
    content = json.loads(path.read_text())
    protocol = content.get('protocol')
    if protocol in ['fidelity-model-concept-review-v1', 'fidelity-model-concept-review-v2', 'fidelity-model-concept-disproof-v1']:
        scoped = protocol != 'fidelity-model-concept-review-v1'
        for concept in content.get('concepts', []):
            if concept.get('supersededBy') or concept['verdict'] not in ['confirmed', 'disproved']:
                continue
            if concept['verdict'] == 'disproved' and not scoped:
                continue
            if protocol == 'fidelity-model-concept-disproof-v1':
                assert concept['verdict'] == 'disproved', 'Veto-only review cannot grant evidence'
            for project, reasons in concept.get('projects', {}).items():
                for reason in reasons:
                    key = (project, reason_key(reason))
                    if not scoped:
                        global_reasons.add(key)
                    else:
                        scopes = [a for a in content['artifacts'] if a['project'] == project]
                        assert scopes and all('revision' in a for a in scopes)
                        destination = scoped_disproofs if concept['verdict'] == 'disproved' else scoped_confirmations
                        destination.setdefault(key, []).extend(scopes)
    else:
        for entry in content['assessments']:
            if entry['verdict'] == 'confirmed' and entry['basis'] != 'model-concept':
                by_basis.update((entry['basis'], project) for project in entry['projects'])

basis_patterns = [
    ('family-table', r'(?:^|\s)has no [\w:<>-]+ parser\b'),
    ('public-library', r'\bdoes not export its [\w:]+ parser\b'),
    ('jison-callback', r'jison yy callback protocol'),
    ('database-protocol', r"spied on or inspected \(Mermaid's parser -> database protocol\)"),
    ('database-api', r"\(the candidate exposes a parser, not Mermaid's database API\)"),
    ('mermaid-pipeline', r'Diagram\.fromText in a shared test|preserveCommentsWhenParsing|\bnot <shared>(?:\W|$)'),
    ('renderer-layout', r"^Mermaid's [\w ]*(?:renderer|getData|getDataStructures|getPacket|host configuration)|Mermaid's maxNodeWidth configuration"),
    ('no-model', r'exposes no parsed model'),
]

def matches(scope, row):
    return scope['version'] == row['version'] and (('revision' not in row) if scope['revision'] is None else scope['revision'] == row.get('revision'))

def confirmed(reason, row):
    key = (row['project'], reason_key(reason))
    if any(matches(scope, row) for scope in scoped_disproofs.get(key, [])):
        return False
    basis = next((name for name, pattern in basis_patterns if re.search(pattern, reason, flags=re.ASCII)), 'model-concept')
    if basis == 'model-concept':
        return key in global_reasons or any(matches(scope, row) for scope in scoped_confirmations.get(key, []))
    return (basis, row['project']) in by_basis

def classify(value, row):
    raw_status, _, _, unsupported_kind, _, _, verdict_ids, digests, _ = value
    if raw_status in ['passed', 'failed']:
        return raw_status
    if raw_status != 'unsupported':
        return 'unassessed'
    # All current unsupported vectors retain explicit provenance and verdicts;
    # no legacy reason-text heuristic is required for these final rows.
    assert unsupported_kind in ['native', 'assessment'] and verdict_ids is not None
    if unsupported_kind == 'native':
        verdicts = [data['refusals']['verdicts'].get(digest, {}) for digest in digests or []]
        return 'verified-refusal' if verdicts and all(v.get('accepted') is True or isinstance(v.get('detectedType'), str) and v['detectedType'] for v in verdicts) else 'unassessed'
    reasons = [data['strings'][index] for index in verdict_ids]
    return 'confirmed-absence' if reasons and all(confirmed(reason, row) for reason in reasons) else 'unassessed'

oracle_file = directory / 'refusal-verification.json.gz'
if oracle_file.exists():
    oracle_bytes = gzip.decompress(oracle_file.read_bytes())
    assert hashlib.sha256(oracle_bytes).hexdigest() == data['refusals']['fullVerificationSha256']
    oracle = json.loads(oracle_bytes)
    for digest, verdict in data['refusals']['verdicts'].items():
        assert verdict == oracle['verdicts'][digest]
    assert all(digest not in oracle['verdicts'] for digest in data['refusals']['missingVerdictDigests'])
results = []
for row in data['targets']:
    assert len(row['values']) == len(keys), 'Vector length differs'
    indexes = row['officialScope'].get('indexes', range(len(keys)))
    assert len(indexes) == row['officialScope']['population']
    assert key_hash([keys[index] for index in indexes]) == row['officialScope']['keySha256']
    for value in row['values']:
        assert classify(value, row) == value[1], 'Independent classification differs: ' + row['project']
    counts = dict(Counter(row['values'][index][1] for index in indexes))
    assert counts == row['counts'], 'Independent recount differs: ' + row['project']
    assert dict(Counter(row['values'][index][1] for index in common)) == row['commonCounts']
    results.append({'label': row['label'], 'project': row['project'], 'version': row['version'], 'revision': row.get('revision'), 'counts': counts})
assert len(results) == manifest['targets']
assert len(data['coverage']['projects']) == manifest['coverageProjects']
print(json.dumps({'protocol': data['protocol'], 'controlIdentity': data['controlIdentity'], 'rows': len(results), 'coverage': data['coverage'], 'recount': results}, indent=2))
