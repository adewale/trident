"""Verify only the released one-file reproduction; no parser or renderer execution."""
import json
import sys
from pathlib import Path

record = json.loads(Path(sys.argv[1]).read_text())
assert record['pin'] == '2086904e76c692331e34a45d7cc3bc30860d040e'
control = next(row for row in record['results'] if row['project'] == 'mermaid-js/mermaid')
candidate = next(row for row in record['results'] if row['project'] == 'adewale/agentic-mermaid')
assert candidate['version'] == '0.5.6' and candidate.get('revision') is None
assert len(control['cases']) == len(candidate['cases']) == 10
assert all(row['status'] == 'passed' for row in control['cases'])
assert [row['status'] for row in candidate['cases']] == ['passed'] * 9 + ['failed']
file = 'packages/mermaid/src/diagrams/class/classDiagram-styles.spec.js'
assert all(row['file'] == file for row in candidate['cases'])
assert candidate['cases'][8]['name'].endswith('properly assign styles from a class defined inside the diagram')
assert candidate['cases'][9]['name'].endswith('properly assign multiple classes and styles from classes defined inside the diagram')
assert 'AssertionError:' in candidate['cases'][9]['reason']
assert 'fill:#f9f' in candidate['cases'][9]['reason']
print(json.dumps({'controlIdentity': record['controlIdentity'], 'controlPassed': 10, 'candidatePassed': 9, 'candidateAssertionFailures': 1, 'bindingGaps': 0, 'targetOrdinals': [8, 9]}, indent=2))
