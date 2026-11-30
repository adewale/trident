import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { verifyProvidedCommunityArtifact } from '../../../../unified/community.ts';
const usage = 'bun probe-controls.mjs --base BASE_PREPARED.json --candidate CANDIDATE_PREPARED.json --out FRESH_DIRECTORY';
if (process.argv.slice(2).join(' ') === '--help') {
    console.log(usage);
    process.exit(0);
}
const args = process.argv.slice(2), opts = new Map();
for (let i = 0; i < args.length; i += 2) {
    if (!args[i + 1] || opts.has(args[i]))
        throw Error(usage);
    opts.set(args[i], args[i + 1]);
}
for (const key of ['--base', '--candidate', '--out'])
    if (!opts.has(key))
        throw Error('Missing ' + key);
const out = resolve(opts.get('--out'));
mkdirSync(out);
const sha = (value) => createHash('sha256').update(value).digest('hex');
const snapshot = (value) => value === undefined ? { $undefined: true } : typeof value === 'number' && (!Number.isFinite(value) || Object.is(value, -0)) ? { $number: String(value), negativeZero: Object.is(value, -0) } : value instanceof Map ? { $map: [...value].map(([k, v]) => [snapshot(k), snapshot(v)]) } : value instanceof Set ? { $set: [...value].map(snapshot) } : value instanceof Date ? { $date: value.getTime() } : Array.isArray(value) ? value.map(snapshot) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, snapshot(v)])) : value;
const apis = {}, artifacts = {};
for (const [label, file, revision, digest] of [['base', opts.get('--base'), '9069a4a54702e2a6e22d24f622bd7fc567eccaf2', '69334b2ab5c432658546a161d81e0a5e4017812b7c49439c49cac7b5710a5985'], ['candidate', opts.get('--candidate'), 'a651db1b977fa48e5053cdb392d5f824c0f19eef', 'efd4e57c8f6f21c87f6597203f07eba5572eff2fd58c4bea0acc2223edb62fbf']]) {
    const artifact = JSON.parse(readFileSync(file, 'utf8')).find((peer) => peer.node.id === 'adewale/agentic-mermaid').artifact;
    verifyProvidedCommunityArtifact(artifact);
    if (artifact.revision !== revision || createHash('sha256').update(readFileSync(artifact.candidate.tarball)).digest('hex') !== digest)
        throw Error('Different artifact');
    const manifest = JSON.parse(readFileSync(resolve(artifact.root, 'package.json'), 'utf8'));
    apis[label] = await import(pathToFileURL(resolve(artifact.root, manifest.exports['.'].import)).href);
    artifacts[label] = { revision, archiveSha256: digest, installedClosureSha256: artifact.installedClosureSha256, entry: manifest.exports['.'].import };
}
const cases = [
    ['radar-duplicates', 'radar-beta\naxis A,B\ncurve m{B:2,A:1,B:9}'],
    ['radar-permuted', 'radar-beta\naxis A,B\ncurve m{A 1,B 2,A 8}'],
    ['radar-positional', 'radar-beta\naxis A,B\ncurve p{2.5,0.0}'],
    ['radar-multiple', 'radar-beta\naxis A,B\ncurve m{B:2,A:1,B:9}, p{1,2}'],
    ['radar-empty', 'radar-beta'],
    ['radar-options', 'radar-beta\naxis A,B\ncurve m{1,2}\nmin 0\nmax 3\nticks 5\nshowLegend false\ngraticule polygon'],
    ['railroad-ir', 'railroad-beta\nr = sequence(terminal("a"),optional(nonterminal("b")));'],
    ['railroad-ebnf', 'railroad-ebnf-beta\nr = "a" | "b";'],
    ['railroad-abnf', 'railroad-abnf-beta\nr = %x41.42;'],
    ['railroad-peg', 'railroad-peg-beta\nr <- &"a";'],
];
const rows = [];
for (const [id, source] of cases)
    for (const [operation, options] of [['parseRegisteredMermaid', {}], ['renderMermaidSVG', { embedFontImport: false }], ['renderMermaidASCII', { useAscii: true, colorMode: 'none' }]]) {
        const results = {};
        for (const label of ['base', 'candidate'])
            try {
                const value = apis[label][operation](source, { ...options, onConfigDiagnostic: () => { } });
                results[label] = { status: 'returned', sha256: sha(typeof value === 'string' ? value : JSON.stringify(snapshot(value))) };
            }
            catch (error) {
                results[label] = { status: 'threw', name: error.name, message: error.message };
            }
        if (JSON.stringify(results.base) !== JSON.stringify(results.candidate))
            throw Error(JSON.stringify({ id, source, operation, results }));
        rows.push({ id, source, sourceSha256: sha(source), operation, options, ...results, equal: true });
    }
writeFileSync(resolve(out, 'representative-parity.json'), JSON.stringify({ protocol: 'agentic-sdk-representative-model-and-output-parity-v1', artifacts, counts: { sources: cases.length, pairedComparisons: rows.length, models: cases.length, svg: cases.length, ascii: cases.length, differences: 0 }, rows }, null, 2) + '\n');
console.log(cases.length + ' actual installed controls,30pairedmodel/SVG/ASCII comparisons,0differences');
