# Termaid native render behavior — 29 November 2026

Direct native API checks establish why three documentation examples move from admitted output in Termaid 0.12.0 to empty output in 0.14.1. They bypass Trident's renderer adapter, worker and admission detector. These are **terminal Unicode strings**, not SVG files.

Both releases were called with exactly `termaid.render(source)` and default options, matching Trident's Python terminal worker. Their public render signatures are identical. Each call used the release's isolated Python environment (`-I -B`), without recording timing or modifying package files. Sources come from their exact documentation fence positions at commit `370c4af57f43cb0bda05f4a9fe2d99c912ba16dd`.

| Documentation occurrence | Family | Native 0.12.0 | Native 0.14.1 | New public `type_problem(source)` diagnostic |
|---|---|---:|---:|---|
| `docs/intro/index.md:120` | usecase | 557 characters | empty string | Unknown diagram type `usecase-beta` |
| `docs/syntax/agentflow.md:25` | agentflow | 4,172 characters | empty string | Unknown diagram type `agentflow-beta` |
| `docs/syntax/all-examples.md:177` | C4 | 5,466 characters | empty string | `termaid does not draw C4 diagrams.` |

Termaid 0.14.1's shipped `_typed` function documents the deliberate policy: “Drawn as a flowchart, an unknown type came out as boxes of raw syntax that looked like a diagram, so it is not drawn at all.” The default render path returns an empty string when it has no canvas. The older outputs show generic flowchart interpretation: a usecase box labelled `actor Customer`, agentflow boxes labelled `shape: input` and `shape: task`, and C4 macro arguments as labels. Earlier mechanical completion did not establish correct implementation of these diagram families.

This confirms a native stricter refusal for the sampled inputs, rather than a stale Trident render binding or a detector inventing empty output. The historical 336-output admission loss must not be described as 336 lost correct diagrams. These three examples do not independently diagnose all 336 occurrences, and the separate Fidelity parser-dispatch gaps remain a Trident assessment limitation.

[comparison.json](comparison.json) retains the exact source strings, full outputs, public diagnostics, identical render signatures, wheel hashes and imported module hashes. The six linked `outputFile` values retain the terminal output bytes separately; the 0.14.1 files are intentionally empty. [inputs.json](inputs.json) contains the input/source hashes and historical verdicts. [0.14.1-source-excerpt.txt](0.14.1-source-excerpt.txt) retains the relevant installed-source policy and return path.

To reproduce, install the specified release in an isolated environment, verify its wheel hash, and run its interpreter with `-I -B probe.py inputs.json`. The [probe](probe.py) calls the public API without Trident imports. Artifact identities:

| Version | Distribution | Wheel SHA-256 | Imported `termaid/__init__.py` SHA-256 |
|---|---|---|---|
| 0.12.0 | `termaid-0.12.0-py3-none-any.whl` | `1e2fbbb9a81f82b68113802ec8cde6683fab5d6d102a8a83fe29d5cd15702dc6` | `c01ba596396375e956bc92f38d3782169e8a849e70f2f7db708deb38abd3a20c` |
| 0.14.1 | `termaid-0.14.1-py3-none-any.whl` | `53a8a2f26c2f439ef5a155fb63a24868f4766b839624029270f63f9c3cee0a68` | `89b6e5681cd0e72dbd561ac7d0bcd54543ddfad664d25c9b2f9dab2baafe3e00` |
