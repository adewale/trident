import { expect, test } from 'bun:test'
import { main } from '../unified/prepare-artifacts.ts'

test.each([
  { args: ['--candidate-tarbal', 'archive.tgz'] },
  { args: ['--candidate-tarball', 'one.tgz', '--candidate-tarball', 'two.tgz'] },
])('candidate argument errors include the supported candidate syntax: %j', async ({ args }) => {
  await expect(main([...args])).rejects.toThrow('[--candidate-tarball FILE [--candidate-source-revision FULL_SHA]]')
})
