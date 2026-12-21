import { join } from 'node:path'
import { TerminalCallWorker } from './terminal-call-worker.ts'
import { tridentDirectory } from './trident-paths.ts'
import { davebenchSvgValidity } from './davebench-validity.ts'
import type { PreparedCommunity } from './community-types.ts'

/** Reuse the timed JSONL transport; only the public invocation and admission differ. */
export class SvgCallWorker extends TerminalCallWorker {
  constructor(peer: PreparedCommunity, file: string) {
    super(peer, file, [process.env.NODE_BIN ?? 'node', join(tridentDirectory, 'unified/davebench-svg-worker.mjs'), file], (output, source) => typeof output === 'string' ? davebenchSvgValidity(output, source) : { valid: false, reason: 'non-SVG return' })
  }
}
