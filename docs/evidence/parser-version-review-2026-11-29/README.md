# Native parser review — 29 November 2026

This review unblocks exact released model versions and one frozen Agentic Mermaid HEAD. The benchmarks retain their existing inputs, observers and scoring rules. These captures are supporting schema evidence, not benchmark scores.

Each old/current pair calls the same public native parse interface on 1,084 unique non-reject corpus sources. Compressed JSONL records the source, family, native result or native error. Maps, sets and dates use explicit `__map`, `__set` and `__date` tags. Object key order is ignored when comparing values; array order is retained. Field paths/types are checked across paired successful parses, then changed consumed fields are checked against public source/types. Equality on this corpus does not prove behavior on every input.

| Project | Previous models | Current models | Identical successful models |
| --- | ---: | ---: | ---: |
| Dicklesworthstone/frankenmermaid | 1084 | 1084 | 813 |
| AlexanderGrooff/mermaid-ascii | 253 | 253 | 252 |
| Latias94/merman | 1076 | 1076 | 1076 |
| crabtalk/bezel | 1074 | 1074 | 1074 |
| orestesgaolin/mermaid | 689 | 689 | 331 |
| dfadler/zombie-mermaid | 795 | 795 | 791 |
| anomalyco/opencode | 203 | 203 | 203 |
| fasouto/termaid | 898 | 898 | 708 |

[review.json](review.json) contains artifact identities, archive digests and field review notes. [model-comparison.json](model-comparison.json) records field additions/removals/type differences and changed families. Native errors stay errors; unknown enum encodings still become Trident gaps.

Agentic HEAD is `927b907d79325d8db5b6b892f51fd7b3fd7c94d6` (package 0.5.7), built through the normal public build and npm-pack workflow. Its review is revision-bound. `head-source-parser-probes.json` checks the existing five public source-parser fixtures against HEAD; `head-typed-sequence.json` captures native typed notes/activations. The regression test changes rawLine to prove the view does not parse it.

Termaid now keeps autonumber start/step, but moving the directive returns the identical native model: [termaid-autonumber.json](termaid-autonumber.json). Its absence reason names only the missing position.

Flutter/core 0.5.0 is measured after rebuilding both sealed Linux targets. The app lock and source/bundle/smoke receipts bind those measurements. Its parser is the same core 0.5.0 reviewed for Mermaid Dart; grouping requires matching parser versions.

The earlier campaign and published release results remain historical. The new full campaign and Agentic release/HEAD comparison use a fresh shared Fidelity control; the harness source hashes in each job identify the executing adapters.
