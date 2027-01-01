import { timeoutRecord } from './deadline.ts'
import { JsonLineSession, SessionFailure } from '../../unified/json-line-session.ts'

/** Drawing bindings use the same owned single-flight transport as timed workers. */
export class DrawingWorker {
  readonly child: JsonLineSession['child']
  memoryExceeded = false
  private session: JsonLineSession
  private next = 0
  private readonly protocol: 'terminal' | 'raster' | 'reader'
  constructor(args: string[], protocol: 'terminal' | 'raster' | 'reader' = 'terminal') {
    this.protocol = protocol
    this.session = new JsonLineSession(args, { reply: row => Number.isSafeInteger(row.id) && (protocol === 'terminal' ? typeof row.ok === 'boolean' && (row.ok || typeof row.error === 'string') : protocol === 'reader' ? ['observed', 'unknown', 'identity'].includes(row.status) : ['correct', 'incorrect', 'unknown'].includes(row.status) && typeof row.reason === 'string') })
    this.child = this.session.child
  }
  async call(input: any, timeoutMs = 20_000): Promise<any> {
    const start = performance.now()
    try {
      // Only the transport can establish an actual timeout.
      const { timeout: _timeout, ...reply } = await this.session.call(input, this.next++, timeoutMs)
      return reply
    }
    catch (error) {
      if (!(error instanceof SessionFailure)) throw error
      this.memoryExceeded ||= error.kind === 'memory'
      const stage = this.protocol === 'reader' ? 'PNG text reader' : this.protocol === 'terminal' ? 'Terminal worker' : 'Raster worker'
      const timeout = error.kind === 'timeout' ? timeoutRecord(stage + (input.type === 'init' || input.identity ? ' initialization' : ' invocation'), timeoutMs, start) : undefined
      return { ok: false, error: error.message, failureKind: error.kind, timeout }
    }
  }
  close() { return this.session.close() }
}
