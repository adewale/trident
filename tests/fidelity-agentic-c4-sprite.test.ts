import { expect, test } from 'bun:test'
import captured from './fixtures/agentic-head-c4-sprite.json'
import { projectPublicDatabase } from '../unified/upstream-fidelity-projection.mjs'

test('Agentic deployment boundaries retain a native named sprite through both lookups', () => {
  const reject = (reason: string): never => { throw Error(reason) }
  const db = projectPublicDatabase('agentic', 'c4', captured.native.value.body, reject, reject, 'adewale/agentic-mermaid')
  expect(db.getBoundary('x').sprite).toBe('V')
  expect(db.getBoundaries().find((boundary: any) => boundary.alias === 'x').sprite).toBe('V')
})
