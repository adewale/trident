# What a confirmed cache hit buys

Of 5,790 ordered calls, 1,205 repeated a previous source. **Zebra recorded 659 render hits** with its [public bounded cache](https://github.com/entropysniper-app/zebra-mermaid/blob/4f38aceb7b5e3af10d64ab89d5a8ba2ba5bbe7c7/crates/zebra-mermaid/src/cache.rs). That is 11.4% of all calls and 54.7% of repeat opportunities. Repeating each of the 522 documentation inputs immediately gave 522 hits. Changing font size reused all 522 parses and forced all 522 renders to run again. Restoring the original font recovered the original cached outputs.

The experiment compared Zebra v0.1.0 with itself. Every cached response agreed byte-for-byte with a direct render using the same options, or both calls returned no SVG. All 522 changed-font drawings differed from the original. The [wider comparison](WIDE.md) separately tested whether default drawings matched Pele.

## Direct calls and measured cache activity

The [observations](cache.json) contain three fresh native processes on shared Linux x86-64. The times below are the median and range of each process's accumulated wall time for a row, in milliseconds. Hit and miss counters agreed across all trials. Direct calls use `render` without a `RenderCache`. A dash indicates no cache lookup.

| Calls and options | Calls | Parse hits / misses | Render hits / misses | Median ms | Range ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Wider set, direct | 5,790 | — | — | 2,411.7 | 1,684.5–4,154.2 |
| Wider set, bounded | 5,790 | 677 / 5,113 | 659 / 4,976 | 1,959.4 | 1,672.8–3,922.4 |
| Documentation, direct | 522 | — | — | 516.3 | 129.0–1,300.6 |
| First lookup | 522 | 0 / 522 | 0 / 522 | 229.1 | 98.7–968.8 |
| Immediate repeat | 522 | 522 / 0 | 522 / 0 | 21.6 | 10.7–173.6 |
| Font size 23, direct | 522 | — | — | 208.3 | 112.0–647.6 |
| Font size 23, lookup | 522 | 522 / 0 | 0 / 522 | 202.8 | 73.1–278.2 |
| Original font restored | 522 | 522 / 0 | 522 / 0 | 11.6 | 4.7–58.8 |

The wider set returned 5,634 SVGs. The cache recorded 5,635 render lookups because 155 requests ended during parsing. Another request reached rendering and returned no SVG. This distinction matters when comparing systems that cache parse failures. A repeated invalid input can save parse work without producing a render hit.

## Reproduction and limits

Use [the pinned inputs and toolchain](README.md#reproduce-the-wider-comparison) and keep the complete Rust build directory. Run locally with Node 24 and the same Rust compiler used for the release library.

```sh
python3 ports/build.py entropysniper-app/zebra-mermaid "$ports_root/zebra"
node ports/cache.mjs "$ports_root/zebra" /path/to/pele/tests/corpus /path/to/siren/tests/corpora
```

The [native helper](workers/zebra-cache.rs) links the compiled release library and uses a fixed clock of 1768478400000 milliseconds since the Unix epoch. Each process uses a new `RenderCache::new(64, 8388608)` for the wider set and another for the documentation sequence. The two least-recently-used stores each have a 64-entry, 8 MiB accounting budget. This accounting estimates library costs. Resident memory can differ.

For each wider input the direct call precedes the cache lookup. The documentation experiment follows in the same process. For each document the six calls run in table order. A first lookup therefore means a cache miss in a running process. The timer includes obtaining owned UTF-8 bytes, which requires copying the cached SVG. It excludes process launch, input transport, reading counters and comparing output. The harness cannot reveal a renderer's unrelated internal memoization.

The large ranges reflect shared CPU load, and the fixed order can favor later calls. These measurements establish the hit counts and check invalidation. They support no precise speedup or cross-renderer ranking. More trials on an isolated host with counterbalanced order would improve latency estimates.
