import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { nativeSchemaView } from '../unified/mermaid-fidelity/schema-views.mjs'

const project = 'Dicklesworthstone/frankenmermaid'
const captures = gunzipSync(readFileSync(new URL('../docs/evidence/parser-version-review-2026-11-29/Dicklesworthstone--frankenmermaid-current.jsonl.gz', import.meta.url))).toString().trim().split('\n').map(line => JSON.parse(line))
const hooks = { unavailable: (reason: string): never => { throw Error('gap: ' + reason) }, unsupported: (reason: string): never => { throw Error('unsupported: ' + reason) } }
const capture = (word: string) => captures.find(row => row.value?.edges?.length === 1 && row.value.edges[0].extras?.sequence_central_connection === word).value

// These are the upstream sequenceDb list entries for the captured one-message sources.
// The real captures also retain ambiguous activation ranges: those remain unsupported.
// Removing only that independent range data isolates the directly recorded central flags.
for (const [word, central, activate, markers] of [
  ['source', 60, false, [[60, 'Alice']]],
  ['target', 59, true, [[59, 'Bob']]],
  ['both', 61, true, [[59, 'Bob'], [60, 'Alice']]],
] as const) {
  test(`Frankenmermaid captured ${word} central metadata preserves flags, marker order and list ids`, () => {
    const ir = structuredClone(capture(word))
    expect(ir.sequence_meta.activations.length).toBeGreaterThan(0)
    ir.sequence_meta.activations = []
    const messages = nativeSchemaView(project, 'sequence', ir, hooks).getMessages()
    expect([messages[0].id, messages[0].from, messages[0].to, messages[0].centralConnection, messages[0].activate]).toEqual(['0', 'Alice', 'Bob', central, activate])
    expect(messages.slice(1).map((item: any) => [item.type, item.from])).toEqual(markers)
    expect(messages.slice(1).map((item: any) => [item.to, item.message, item.activate, item.centralConnection])).toEqual(markers.map(() => [undefined, '', false, 0]))
    expect(messages.map((item: any) => item.id)).toEqual(markers.map((_item, index) => String(index + 1)).toSpliced(0, 0, '0'))
  })
  test(`Frankenmermaid actual ${word} central capture retains its activation-range limitation`, () => {
    expect(() => nativeSchemaView(project, 'sequence', capture(word), hooks).getMessages()).toThrow('unsupported: Frankenmermaid keeps activations as edge ranges')
  })
}

test('Frankenmermaid rejects central vocabulary absent from the native release', () => {
  const ir = structuredClone(capture('target'))
  ir.sequence_meta.activations = []
  ir.edges[0].extras.sequence_central_connection = 'to'
  expect(() => nativeSchemaView(project, 'sequence', ir, hooks).getMessages()).toThrow('gap: Frankenmermaid unknown central connection to')
})
