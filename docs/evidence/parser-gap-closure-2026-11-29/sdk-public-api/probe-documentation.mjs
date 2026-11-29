import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { davebenchInputs } from '../../../../unified/davebench-inputs.ts';
import { verifyProvidedCommunityArtifact } from '../../../../unified/community.ts';
const usage = 'bun probe-documentation.mjs --base BASE_PREPARED.json --candidate CANDIDATE_PREPARED.json --upstream MERMAID_CHECKOUT --out FRESH_DIRECTORY';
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
for (const key of ['--base', '--candidate', '--upstream', '--out'])
    if (!opts.has(key))
        throw Error('Missing ' + key);
const out = resolve(opts.get('--out'));
mkdirSync(out);
const prior = JSON.parse(readFileSync(resolve(import.meta.dirname, 'documentation-summary.json'), 'utf8'));
const identities = JSON.parse(gunzipSync(readFileSync(resolve(import.meta.dirname, 'documentation-inputs.json.gz'))).toString());
const inventory = davebenchInputs(opts.get('--upstream'), prior.corpus.commit);
if (inventory.cases.length !== 1342 || identities.length !== 1338)
    throw Error('Different frozen documentation population');
const byId = new Map(inventory.cases.map(row => [row.id, row]));
const inputs = identities.map((identity) => { const input = byId.get(identity.id); if (!input || createHash('sha256').update(input.source).digest('hex') !== identity.sha256)
    throw Error('Different source ' + identity.id); return { ...input, family: identity.family }; });
const rejected = { size: 4 };
const sha = (value) => createHash('sha256').update(value).digest('hex');
const preparedFiles = { base: opts.get('--base'), candidate: opts.get('--candidate') };
const artifacts = {}, apis = {};
for (const label of ['base', 'candidate']) {
    const artifact = JSON.parse(readFileSync(preparedFiles[label], 'utf8')).find((peer) => peer.node.id === 'adewale/agentic-mermaid')?.artifact;
    if (!artifact)
        throw Error('No Agentic ' + label);
    verifyProvidedCommunityArtifact(artifact);
    const expectedRevision = label === 'base' ? '9069a4a54702e2a6e22d24f622bd7fc567eccaf2' : 'a651db1b977fa48e5053cdb392d5f824c0f19eef';
    const expectedSha = label === 'base' ? '69334b2ab5c432658546a161d81e0a5e4017812b7c49439c49cac7b5710a5985' : 'efd4e57c8f6f21c87f6597203f07eba5572eff2fd58c4bea0acc2223edb62fbf';
    if (artifact.revision !== expectedRevision || artifact.candidate?.sha256 !== expectedSha || sha(readFileSync(artifact.candidate.tarball)) !== expectedSha)
        throw Error('Different frozen ' + label + ' artifact');
    const manifest = JSON.parse(readFileSync(resolve(artifact.root, 'package.json'), 'utf8')), entry = resolve(artifact.root, manifest.exports['.'].import);
    apis[label] = await import(pathToFileURL(entry).href);
    artifacts[label] = { version: artifact.version, revision: artifact.revision, archiveSha256: expectedSha, installedClosureSha256: artifact.installedClosureSha256, publicRootEntry: manifest.exports['.'].import, publicRootSha256: sha(readFileSync(entry)), verifiedInstalledClosure: true };
}
const formats = [{ format: 'svg', method: 'renderMermaidSVG', options: { embedFontImport: false } }, { format: 'ascii', method: 'renderMermaidASCII', options: { useAscii: true, colorMode: 'none' } }];
function failure(error) {
    const result = { name: typeof error?.name === 'string' ? error.name : typeof error, message: typeof error?.message === 'string' ? error.message : String(error) };
    for (const key of ['code', 'diagramType', 'context'])
        if (error?.[key] !== undefined)
            result[key] = error[key];
    return result;
}
function call(api, method, source, options) {
    try {
        const value = api[method](source, { ...options, onConfigDiagnostic: () => { } });
        if (typeof value !== 'string')
            throw new TypeError('Public renderer returned nonstring output');
        return { status: 'returned', sha256: sha(value), bytes: Buffer.byteLength(value) };
    }
    catch (error) {
        const refusal = failure(error);
        return { status: 'threw', refusal, sha256: sha(JSON.stringify(refusal)) };
    }
}
const rows = [], changes = [], stats = {};
for (const format of formats) {
    console.log('Starting one untimed ' + format.format + ' pass over ' + inputs.length + ' frozen accepted documentation occurrences');
    const counts = { inputs: inputs.length, identicalSuccessfulOutputs: 0, identicalRefusals: 0, refusalClassChanges: 0, changedOutputs: 0, changedRefusals: 0, newSuccesses: 0, lostSuccesses: 0 };
    for (const [index, input] of inputs.entries()) {
        const base = call(apis.base, format.method, input.source, format.options), candidate = call(apis.candidate, format.method, input.source, format.options);
        const same = JSON.stringify(base) === JSON.stringify(candidate);
        let classification;
        if (same) {
            classification = base.status === 'returned' ? 'identicalSuccessfulOutput' : 'identicalRefusal';
            if (base.status === 'returned')
                counts.identicalSuccessfulOutputs++;
            else
                counts.identicalRefusals++;
        }
        else if (base.status === 'returned' && candidate.status === 'returned') {
            classification = 'changedOutput';
            counts.changedOutputs++;
        }
        else if (base.status === 'threw' && candidate.status === 'threw') {
            const br = { ...base.refusal }, cr = { ...candidate.refusal };
            delete br.name;
            delete cr.name;
            if (JSON.stringify(br) === JSON.stringify(cr)) {
                classification = 'refusalClassChange';
                counts.refusalClassChanges++;
            }
            else {
                classification = 'changedRefusal';
                counts.changedRefusals++;
            }
        }
        else if (base.status === 'threw') {
            classification = 'newSuccess';
            counts.newSuccesses++;
        }
        else {
            classification = 'lostSuccess';
            counts.lostSuccesses++;
        }
        const row = { id: input.id, family: input.family, sourceSha256: sha(input.source), format: format.format, classification, base, candidate };
        rows.push(row);
        if (!same)
            changes.push({ ...row, source: input.source });
        if ((index + 1) % 200 === 0)
            console.log(format.format + ' ' + (index + 1) + '/' + inputs.length);
    }
    stats[format.format] = counts;
    writeFileSync(resolve(out, format.format + '-outcomes.json'), JSON.stringify(rows.filter(row => row.format === format.format), null, 2) + '\n');
    console.log(format.format + ' ' + JSON.stringify(counts));
}
const sourceIdentities = inputs.map(({ id, source, family }) => ({ id, family, sha256: sha(source) }));
const summary = { protocol: 'agentic-public-output-byte-parity-v1', method: 'One untimed public-root invocation per frozen reference-accepted documentation occurrence per format/artifact. No oracle recollection, timing benchmark, Trident output observer, rasterization or Drawing score.', corpus: { commit: inventory.commit, totalOccurrences: inventory.cases.length, acceptedOccurrences: inputs.length, excludedOccurrences: rejected.size, sourceIdentitiesSha256: sha(JSON.stringify(sourceIdentities)), frozenReportSha256: prior.corpus.frozenReportSha256 }, artifacts, options: Object.fromEntries(formats.map(format => [format.format, format.options])), stats, changes: changes.map(({ source, ...row }) => row) };
writeFileSync(resolve(out, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
writeFileSync(resolve(out, 'changes.json'), JSON.stringify(changes, null, 2) + '\n');
writeFileSync(resolve(out, 'input-identities.json'), JSON.stringify(sourceIdentities, null, 2) + '\n');
console.log('DONE ' + JSON.stringify(stats));
