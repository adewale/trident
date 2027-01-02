# Siren 0.0.1 parser model review · 2027-01-02

This checks whether Trident's Siren view can read the public model fields of one specific [prerelease archive](https://github.com/adewale/siren/releases/tag/v0.0.1). The reference is npm Pele 1.13.0. It does not establish equal rendered output, speed, or Mermaid compatibility.

| Input | SHA-256 |
|---|---|
| adewale-siren-0.0.1.tgz | `a7de325e2723d9371183b36c0b649f9b97acdf7a24f8bfc08480e76feda5f3c6` |
| Siren dist/index.js | `f25cb66fca574c0569946c72a982862e555a3d52ceba02c2a94c361c255c9bd4` |
| Pele dist/pele.js | `37bea5005aa6d2dde929032ced5d2958cf642667cbc1fe675f9dfacf4ba15a51` |
| Siren tests/models.mjs | `5a16fc3da312bcb1871915e5fc80909b4e65cc0cc15775790d3235a60e1255a4` |

## Procedure

1. Check the archive hash against the release's SHA256SUMS.txt and the prepared candidate identity. Compare the SHA-256 of `package/dist/index.js` from the tarball to the prepared module. Both matched.
2. Use [Siren source dabb458](https://github.com/adewale/siren/tree/dabb458e8f9ea4f94098627c8e195bc2a58246ba) with its [unmodified model test](https://github.com/adewale/siren/blob/dabb458e8f9ea4f94098627c8e195bc2a58246ba/tests/models.mjs). Link its dist directory to the prepared candidate dist, and node_modules/pele to the prepared registry package. Use fast-check 5.0.1 and @xmldom/xmldom 0.9.12.
3. Place [Pele 3a2f075](https://github.com/obsidianmd/pele/tree/3a2f075ee0c3d914f0fad3545fc0f193693975ac) at `./pele` for documentation fixtures, as specified by Siren’s upstream.lock. Run `PELE=pele node tests/models.mjs` with Node 24.22.3 from the Siren source root. The test verifies the [fixture hashes](https://github.com/adewale/siren/blob/dabb458e8f9ea4f94098627c8e195bc2a58246ba/tests/corpora/lock.json) before comparison.

## Result

All 33 registered families were represented. All 7,915 parser outcomes matched, including matching rejections. Counts are input occurrences, including repeats. The comparison checks enumerable field values and order, Map and Set iteration order, Dates, undefined values, shared references, function arity and structured PeleError details. The model review is limited to this revision and archive pair.

| Fixture group | Matched |
|---|---:|
| Pele documentation | 522 |
| Trident documentation | 1,342 |
| Drawing | 127 |
| Mermaid 13 | 3,799 |
| Upstream | 2,125 |

The unmodified test exited with status 0. Its standard output follows.

```text
522 public parser outcomes identical
1342 public parser outcomes identical
127 public parser outcomes identical
3799 public parser outcomes identical
2125 public parser outcomes identical
All 33 model families, repeated rendering, overrides and isolation passed
51 swimlane edits matched Pele
```
