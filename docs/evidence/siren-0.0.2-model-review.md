# Siren 0.0.2 npm model review

Trident can use the [0.0.1 parser review](siren-0.0.1-model-review.md) for
[`@ade_oshineye/siren@0.0.2`](https://www.npmjs.com/package/@ade_oshineye/siren/v/0.0.2).
All 60 files under `package/dist/` have identical paths and bytes in both
archives. The package manifest, README and contrast stylesheet changed.
The earlier 7,915 parser outcomes across 33 families come from the original
review. This check compared the shipped files without rerunning that suite.

## Verification

1. Fetch the previous GitHub archive with `gh release download v0.0.1 -R adewale/siren -p adewale-siren-0.0.1.tgz` and check its SHA-256 against the previous review.
2. Run `npm pack --ignore-scripts @ade_oshineye/siren@0.0.2`. The SHA-256 of `ade_oshineye-siren-0.0.2.tgz` is `4813925a36b22cef262ff63c32f38d9a0cf877bf138a8376874d16f8e563bf3c`.
3. Extract each archive into a separate directory and compare the two `package/dist` trees with `diff -qr`. Both copies of `dist/index.js` and the [Trident-prepared npm module](../../README.md#test-siren) have SHA-256 `f25cb66fca574c0569946c72a982862e555a3d52ceba02c2a94c361c255c9bd4`.

Local candidate credit requires both the archive digest above and the
[v0.0.2 source revision](https://github.com/adewale/siren/tree/61bc521d5ad98e8b41655c0e8ac27764ebf0ba9d).
Repacking the same version does not inherit the npm review.
