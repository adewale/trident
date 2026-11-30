import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { verifyProvidedCommunityArtifact } from '../../../../unified/community.ts';
const usage = 'bun probe-public-api.mjs --candidate CANDIDATE_PREPARED.json --out FRESH_DIRECTORY';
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
if (!opts.has('--candidate') || !opts.has('--out'))
    throw Error('Expected --candidate and --out');
const out = resolve(opts.get('--out'));
mkdirSync(out);
const prepared = opts.get('--candidate');
const artifact = JSON.parse(readFileSync(prepared, 'utf8')).find((peer) => peer.node.id === 'adewale/agentic-mermaid').artifact;
verifyProvidedCommunityArtifact(artifact);
const archiveSha256 = createHash('sha256').update(readFileSync(artifact.candidate.tarball)).digest('hex');
if (archiveSha256 !== 'efd4e57c8f6f21c87f6597203f07eba5572eff2fd58c4bea0acc2223edb62fbf' || artifact.revision !== 'a651db1b977fa48e5053cdb392d5f824c0f19eef')
    throw Error('Different final SDK');
const manifest = JSON.parse(readFileSync(resolve(artifact.root, 'package.json'), 'utf8'));
const root = await import(pathToFileURL(resolve(artifact.root, manifest.exports['.'].import)).href);
const core = await import(pathToFileURL(resolve(artifact.root, manifest.exports['./agent/core'].import)).href);
const projectError = (error) => Object.fromEntries(['name', 'message', 'code', 'diagramType', 'context'].filter(key => error?.[key] !== undefined).map(key => [key, error[key]]));
const rootCaptured = JSON.parse(gunzipSync(readFileSync(resolve(import.meta.dirname, 'packed-root.json.gz'))).toString());
const coreRows = [];
for (const row of rootCaptured.cases) {
    let outcome;
    try {
        outcome = { value: core.parseRailroad(...row.arguments) };
    }
    catch (error) {
        outcome = { error: projectError(error) };
    }
    const expected = row.error ? { error: row.error } : { value: row.value };
    if (JSON.stringify(outcome) !== JSON.stringify(expected))
        throw Error(JSON.stringify({ notation: row.notation, label: row.label, outcome, expected }));
    coreRows.push({ notation: row.notation, label: row.label, arguments: row.arguments, ...outcome, equalsActualRootCapture: true });
}
const radarRows = [];
for (const [name, source, expected] of [
    ['duplicate', 'radar-beta\naxis A,B\ncurve m{B:2,A:1,B:9}', [['m', 0, 'keyed', 'B', 2], ['m', 1, 'keyed', 'A', 1], ['m', 2, 'keyed', 'B', 9]]],
    ['permuted', 'radar-beta\naxis A,B\ncurve m{A 1,B 2,A 8}', [['m', 0, 'keyed', 'A', 1], ['m', 1, 'keyed', 'B', 2], ['m', 2, 'keyed', 'A', 8]]],
    ['positional', 'radar-beta\naxis A,B\ncurve p{2.5,0.0}', [['p', 0, 'positional', undefined, 2.5], ['p', 1, 'positional', undefined, 0]]],
]) {
    const events = [];
    const parsed = root.withParserObservation('radar', (event) => events.push(event), () => root.parseRegisteredMermaid(source));
    if (!parsed.ok)
        throw Error('New Radar native refusal');
    const consumed = events.filter(event => event.unit === 'mutation' && event.kind === 'consumeCurveEntry').map(event => event.value);
    if (JSON.stringify(consumed.map(entry => [entry.curve, entry.index, entry.mode, entry.axis, entry.value])) !== JSON.stringify(expected))
        throw Error('Lost native entry order/multiplicity ' + name);
    const coreParsed = core.parseRegisteredMermaid(source);
    if (!coreParsed.ok || JSON.stringify(coreParsed.value.body) !== JSON.stringify(parsed.value.body))
        throw Error('Root/core native Radar model differs ' + name);
    radarRows.push({ name, source, body: parsed.value.body, consumed, rootCoreBodiesEqual: true, observationEntry: '.', parseEntry: '.' });
}
const headed = [];
for (const [notation, header, rule] of [['railroad', 'railroad-beta', 'r = terminal("a");'], ['ebnf', 'railroad-ebnf-beta', 'r = "a";'], ['abnf', 'railroad-abnf-beta', 'r = "a";'], ['peg', 'railroad-peg-beta', 'r <- "a";']]) {
    const wrong = notation === 'peg' ? 'railroad-beta' : 'railroad-peg-beta';
    const source = `---\ncaption: |\n  ${wrong}\n---\n%% ${wrong}\n${header}\n${rule}`;
    const r = root.parseRailroad(source), c = core.parseRailroad(source);
    if (r.notation !== notation || JSON.stringify(r) !== JSON.stringify(c))
        throw Error('Wrong installed native header ' + notation);
    headed.push({ notation, source, body: r, rootCoreBodiesEqual: true });
}
const receipt = { protocol: 'agentic-sdk-public-api-installed-proof-v1', artifact: { version: artifact.version, revision: artifact.revision, archiveSha256, installedClosureSha256: artifact.installedClosureSha256, verifiedInstalledClosure: true }, surfaces: { rootEntry: manifest.exports['.'].import, coreEntry: manifest.exports['./agent/core'].import, rootStrictParser: typeof root.parseRailroad, coreStrictParser: typeof core.parseRailroad, rootObserver: typeof root.withParserObservation, coreObserver: typeof core.withParserObservation, note: 'Core exposes the strict parser but no observer. Root observations wrap only root parsers; no cross-bundle observation inference.' }, counts: { coreStrictCases: coreRows.length, coreSuccesses: coreRows.filter(row => 'value' in row).length, coreNativeRefusals: coreRows.filter(row => 'error' in row).length, rootRadarCases: radarRows.length, rootCoreMisleadingHeaderCases: headed.length }, coreStrictCases: coreRows, rootRadarCases: radarRows, rootCoreMisleadingHeaderCases: headed };
writeFileSync(resolve(out, 'installed-public-api.json'), JSON.stringify(receipt, null, 2) + '\n');
console.log(JSON.stringify(receipt.counts));
