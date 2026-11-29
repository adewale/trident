import { expect, test } from 'bun:test'
import { parseAgenticSource } from '../unified/mermaid-fidelity/agentic-parser.mjs'
import { nativeSchemaView } from '../unified/mermaid-fidelity/schema-views.mjs'
const captured = require('./fixtures/agentic-head-sequence-comments.json') as { cases: any[] }
const hooks = {
  unavailable: (reason: string): never => { throw Error('gap: ' + reason) },
  unsupported: (reason: string): never => { throw Error('unsupported: ' + reason) },
}
const parsed = (name: string, mutate?: (value: any) => void) => {
  const item = captured.cases.find(item => item.name === name)
  if (!item) throw Error('Missing frozen capture: ' + name)
  const editable = structuredClone(item.editable)
  mutate?.(editable)
  return parseAgenticSource({
    parseSequenceDiagram: (source: string) => { expect(source).toBe(item.source); return item.model },
    parseRegisteredMermaid: (source: string) => { expect(source).toBe(item.source); return editable },
  }, 'sequence', item.source)!
}
const view = (value: ReturnType<typeof parsed>) => nativeSchemaView('adewale/agentic-mermaid', 'sequence', {
  ...value.model, nativeParser: value.operation, editingModel: value.editingModel, editingComments: value.editingComments,
}, hooks)

for (const [name, types, labels] of [
  ['should handle loop statements', [5, 2, 10, 6, 11], ['Hello Bob, how are you?', 'Bob thinks', 'Multiple happy responses', 'I am good thanks!', '']],
  ['should add a rect around sequence', [5, 22, 2, 6, 23], ['Hello Bob, how are you?', 'rgb(200, 255, 200)', 'Bob thinks', 'I am good thanks', '']],
  ['should allow for nested rects', [5, 22, 22, 2, 23, 6, 23], ['Hello Bob, how are you?', 'rgb(200, 255, 200)', 'rgb(0, 0, 0)', 'Bob thinks', '', 'I am good thanks', '']],
  ['should handle opt statements', [5, 2, 15, 6, 16], ['Hello Bob, how are you?', 'Bob thinks', 'Perhaps a happy response', 'I am good thanks!', '']],
  ['should handle alt statements', [5, 2, 12, 6, 13, 6, 14], ['Hello Bob, how are you?', 'Bob thinks', 'isWell', 'I am good thanks!', 'isSick', 'Feel sick...', '']],
  ['should handle alt statements with multiple elses', [5, 2, 12, 6, 13, 6, 13, 6, 14], ['Hello Bob, how are you?', 'Bob thinks', 'isWell', 'I am good thanks!', 'isSick', 'Feel sick...', 'default', ':-)', '']],
] as const) test(`Agentic native comment classification preserves complete ordered messages: ${name}`, () => {
  const messages = view(parsed(name)).getMessages()
  expect(messages.map((message: any) => message.type)).toEqual(types)
  expect(messages.map((message: any) => message.message)).toEqual(labels)
  expect(messages.map((message: any) => message.id)).toEqual(types.map((_type, index) => String(index)))
})

test('Agentic native physical comment positions retain frontmatter, init wrapper and CRLF coordinates through nested fragments', () => {
  const value = parsed('wrapper')
  expect(value.editingComments).toEqual(['  %% Before', '    %% Inside', '      %% Nested'])
  const messages = view(value).getMessages()
  expect(messages.map((message: any) => [message.type, message.message])).toEqual([
    [10, 'Work'], [0, 'request'], [12, 'Choice'], [2, 'note'], [1, 'reply'], [14, ''], [11, ''],
  ])
})

for (const name of ['unknown', 'mixed']) test(`Agentic native comments never classify unknown opaque statements as comments (${name})`, () => {
  expect(() => view(parsed(name)).getMessages()).toThrow('unsupported:')
})

for (const [name, comments] of [
  ['out of bounds', [{ text: 'Comment', line: 1000 }]],
  ['not an integer', [{ text: 'Comment', line: 5.5 }]],
  ['zero', [{ text: 'Comment', line: 0 }]],
  ['conflicting duplicate', [{ text: 'Comment', line: 5 }, { text: 'Different', line: 5 }]],
  ['mismatched text', [{ text: 'Different', line: 5 }]],
  ['wrong physical line', [{ text: 'Comment', line: 3 }]],
] as const) test(`Agentic invalid comment-position metadata retains the indexed fallback (${name})`, () => {
  // Counterfactual native metadata tests the projection guard; the capture's
  // source and semantic models remain unchanged.
  const value = parsed('should handle loop statements', editable => { editable.value.meta.comments = comments })
  expect(value.editingComments ?? []).toEqual([])
  expect(() => view(value).getMessages()).toThrow('unsupported:')
})


test('Agentic repeated opaque text is skippable only when every physical occurrence is natively classified', () => {
  const value = parsed('repeated')
  expect(value.editingComments).toEqual(['%% Comment'])
  expect(view(value).getMessages().map((message: any) => message.type)).toEqual([10, 0, 11])
  const ambiguous = parsed('repeated', editable => { editable.value.meta.comments.pop() })
  expect(ambiguous.editingComments).toEqual([])
  expect(() => view(ambiguous).getMessages()).toThrow('unsupported:')
})
