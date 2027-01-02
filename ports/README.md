# Pele ports

[Inventory](inventory.json) contains 23 additional adapter targets. The source revisions, archive URLs and SHA-256 hashes pin each input. See [what the projects test](RESEARCH.md), [the documentation run](VERIFICATION.md), [the wider comparison](WIDE.md) and [the cache experiment](CACHE.md) for coverage, exact matches, limitations and unverified builds.

We started with [Siren's comparison](https://github.com/adewale/siren/blob/dabb458e8f9ea4f94098627c8e195bc2a58246ba/docs/PORTS.md), checked GitHub releases, tags and default branch commits, and searched for independent implementations. A latest release takes precedence over unreleased changes. A tag is identified separately when there is no GitHub release. Pelers has a prerelease tag. Projects without either use an immutable source revision. This is a survey of identifiable public ports as of 2 January 2027. It excludes duplicate forks and bindings that run Pele itself, such as [pele-r](https://github.com/eli-daniels/pele-r). Trident handles Pele, Siren, Bezel and Ondine separately.

## Prepare and use a worker

These opt-in builds execute third-party code. Use a clean local environment without credentials. The build script checks the archive against the inventory before extraction. Compile-time validation alone is available with `--check-only` for Rust and Zig. This produces no runnable receipt. It expects Python 3.12+, curl, a new destination directory and the compiler for the selected row. Keep the build outside the repository. Preparation may download additional dependencies. The optional `--archive FILE` uses an existing copy of the pinned input.

```sh
ports_root="$(mktemp -d)"
python3 ports/build.py Omochice/pele.mbt "$ports_root/moonbit"
node ports/check.mjs "$ports_root/moonbit"
printf '%s\n' '{"source":"flowchart LR\n A --> B"}' | node ports/run.mjs "$ports_root/moonbit"
node --test ports/run.test.mjs
```

* **JavaScript and WASM** use Node 24+ to load the Nimaki classic script and two Typst WASM plugins from MoonBit and vini-fda. The Vijay adapter loads the release archive’s full JavaScript and WASM renderer with built-in metrics on its first invocation. No compiler is needed.
* **Go** uses the selected project's module and a local Go toolchain. The verification host used Go 1.27.5.
* **Rust** needs Linux, Cargo, rustc, a C compiler and a GNU-compatible linker. Tested toolchain for the completed builds was Rust 1.101.0. Release builds use the upstream lock when present and the same panic, strip, LTO and code generation settings. Pelago has no third-party dependencies. Rune's workspace may fetch the large Rune Git dependency even for its core library.
* **Dart** needs a Dart 3.13+ SDK and compiles an AOT executable. The run used 3.14.5.
* **Kotlin** needs Java 21 and `KOTLINC` set to a Kotlin compiler executable or `kotlinc` on PATH. Use 2.4.21 for tnorbye's published library JAR and 2.2.10 for Reaziii's source.
* **Zig** uses 0.17.1 in ReleaseSafe mode.
* **Swift** requires macOS 26 and Swift 6.2 with Core Graphics and Core Text. The script creates a local Swift package against the pinned MermaidDiagrams source and builds its executable. This path is unverified on Linux.
* **AL** requires Business Central 28 with runtime 17. The script only prepares the upstream source and a separate local extension template. In a test tenant compile and install the upstream app, then the extension, and expose codeunit 50187 as an OData V4 unbound action. For an authorized manual test only, set `TRIDENT_AL_DRAW_URL` to that action's complete HTTPS URL and `TRIDENT_AL_ACCESS_TOKEN` to a short-lived authorized token before running `ports/run.mjs`. This sends source to that tenant. Deployment, responses and the exact deployed version remain unverified. Keep network timings separate. The automated local checks exclude this adapter.

`receipt.json` records the selected inventory row, output hashes and preparation time. Use a fresh build for each source change. The runtime checks for local file changes against this receipt. A locally editable receipt cannot authenticate an untrusted build. The prepared source and compiled outputs retain their upstream licensing terms.

## What is measured

`run.mjs` consumes one JSON object per line with a string `source` and returns a line with `svg` or `error`. The programmatic equivalent is `createRenderer(directory)`, then sequential `await renderer.render(source)` and `renderer.close()` in a finally block. The wrapper has no response cache. Native workers exchange a little-endian unsigned 32-bit UTF-8 byte count followed by the bytes. Zero output length indicates a refusal. The bridge rejects malformed roots, truncated streams, process failures, oversized frames and native requests beyond 30 seconds. Synchronous JS and WASM require a supervising process for timeouts. The checks and sweep below provide one.

Workers keep their library state for the session. The clock is set to 1768478400000 milliseconds since the Unix epoch with TZ=UTC for local probes. Rust wraps CLOCK_REALTIME and checks it on startup. Monotonic timing remains real. There is no equivalent AL clock override. All inputs use public rendering defaults where possible, with themeable Pelago and CSS-variable Dart output. Limu builds a scene then encodes SVG. Pelers parses then renders. Rune uses the core library. The probes exclude editor integrations, GUI paint, browser fonts and Typst document embedding.

`check.mjs` exercises a flowchart, an invalid header, a sequence and the same flowchart again. To reproduce the separate 522-document sweep, supply the [Pele 1.13.0 corpus](https://github.com/obsidianmd/pele/tree/3a2f075ee0c3d914f0fad3545fc0f193693975ac/tests/corpus) directory and the `dist/pele.js` file from [pele@1.13.0](https://registry.npmjs.org/pele/-/pele-1.13.0.tgz). Install Trident's pinned dependencies for XML validation.

```sh
node ports/docs.mjs /path/to/tests/corpus /path/to/package/dist/pele.js "$ports_root/moonbit"
```

Pass `--details` before the corpus path to include each mismatch by filename and zero-based index. The script checks both input hashes, takes one externally timed pass per supplied directory and emits JSON lines. It reports process launch through exit, covering identity checks, startup, IPC, SVG production and JSON transport. Parsing XML and comparing the resulting bytes with Pele happen after the timer. This sweep does not replace a full Trident benchmark.

## Reproduce the wider comparison

Use the same Pele directory, npm bundle and prepared port builds as above. Supply Siren's [pinned JSONL fixtures](https://github.com/adewale/siren/tree/dabb458e8f9ea4f94098627c8e195bc2a58246ba/tests/corpora) from a local checkout. No Siren build or script is required to read these files.

```sh
node ports/docs.mjs --siren /path/to/siren/tests/corpora \
  /path/to/pele/tests/corpus /path/to/package/dist/pele.js "$ports_root/moonbit"
```

The runner verifies the source hashes in [the retained evidence](wide.json) and the pinned Pele bundle. It preserves repeated sources, hashes each successful SVG before comparison and parses XML separately. The 5,790-input sweep enables bounded restart on a dead native worker. The failed input stays failed. The next source goes to a new process. Place `--details` first, before `--core` or `--siren`, to locate differing cases. This also reports outcomes on first occurrences, grouped by Pele diagram type for differing drawings. `changedRepeats` counts repeat calls whose SVG hash or presence changed since the first call. Two missing SVGs count as unchanged regardless of error message. The documentation sweep allows 120 seconds per process. The wider sweep allows 240 seconds per process, extended to 1,200 seconds for Agentic Mermaid's slower public Node API.

To repeat the Node baselines, pass one or more local `operand.json` files from Trident's `profile:svg` command. The runner verifies each prepared artifact before starting the clock.

```sh
node ports/docs.mjs --core --siren /path/to/siren/tests/corpora \
  /path/to/pele/tests/corpus /path/to/package/dist/pele.js \
  /path/to/pele-profile/operand.json /path/to/siren-profile/operand.json
```

The supported core projects are Pele, Siren, Ondine and Agentic Mermaid. Pele, Siren and Ondine receive `render(source, {now})`. Agentic Mermaid uses Trident's public SVG adapter with its default options. Errors with known Pele-compatible codes and Agentic Mermaid's own coded diagnostic responses count as refusals. Unclassified failures stay separate. The comparison does not inspect rendered pixels or count diagnostic text as equivalent.

Some worker interfaces and the released artifact loaders adapt [Siren's evaluation code](https://github.com/adewale/siren/tree/dabb458e8f9ea4f94098627c8e195bc2a58246ba/evaluation/ports) under [its MIT license](LICENSE.siren).
