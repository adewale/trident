import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

export function corpusCases(corpus, siren) {
  const sha = bytes => createHash('sha256').update(bytes).digest('hex')
  const cases = readdirSync(corpus).filter(file => file.endsWith('-docs.json')).sort()
    .flatMap(file => JSON.parse(readFileSync(join(corpus, file))).map((source, index) => ({file, index, source})))
  const docs = cases.map(item => item.source)
  assert.equal(docs.length, 522)
  assert.equal(sha(JSON.stringify(docs)), '146d86507dcef8f4a66e2f9baeb3a7c69303ee6c56da339a98bbea17ad408a36')
  if (siren) {
    for (const [suite, total, digest] of [
      ['drawing', 127, '49b39b1f8ab32276ac690fd199a9c4c35b28d44d3b199570baf3ba953a9426e6'],
      ['trident', 1342, '8e75d75a145757e41641ec4cb977c3d878edc5bfb39966ebd38bc8abf65b927e'],
      ['mermaid13', 3799, '3a38169aeb41c047da762d15ab3efbed3eea72ec57121202ad36d5cbb7ea2d03'],
    ]) {
      const file = suite + '.jsonl'
      const bytes = readFileSync(join(siren, file))
      assert.equal(sha(bytes), digest)
      const rows = bytes.toString().trimEnd().split('\n').map(line => JSON.parse(line))
      assert.equal(rows.length, total)
      for (const [index, {source}] of rows.entries()) {
        cases.push({file, index, source, suite})
      }
    }
  }
  return cases
}
