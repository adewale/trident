/** Deadlines explain missing drawing evidence. They are not benchmark timings. */
export const svgObserverMs = 8_000
export const svgMountMs = 30_000
export const invocationMs = 15_000

export function replayBudget(raw?: string): number {
  if (raw === undefined) return svgObserverMs
  if (!/^[1-9]\d*$/.test(raw) || Number(raw) > 2_147_483_647) throw Error('--svg-timeout-ms needs an integer between 1 and 2147483647')
  return Number(raw)
}

export function timeoutRecord(stage: string, budgetMs: number, start: number) {
  return { stage, budgetMs, elapsedMs: Math.round(performance.now() - start) }
}
export type DrawingDeadline = ReturnType<typeof timeoutRecord>

export class DrawingTimeout extends Error {
  readonly timeout: DrawingDeadline
  constructor(stage: string, budgetMs: number, start: number) {
    const timeout = timeoutRecord(stage, budgetMs, start)
    super(stage + ' deadline exceeded after ' + timeout.elapsedMs + ' ms (budget ' + budgetMs + ' ms)')
    this.timeout = timeout
  }
}

/** The caller owns disposal of this stage's page or renderer session. No
 * completion callback can update an assessment after the timeout wins. */
export async function boundedDrawing<T>(stage: string, budgetMs: number, work: () => Promise<T>): Promise<T> {
  const start = performance.now()
  let timer: ReturnType<typeof setTimeout> | undefined
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new DrawingTimeout(stage, budgetMs, start)), budgetMs)
  })
  try { return await Promise.race([work(), deadline]) }
  finally { clearTimeout(timer) }
}

export function mountDrawing(page: any, svg: string, stage: string, budgetMs = svgMountMs) {
  return boundedDrawing(stage, budgetMs, () => page.setContent('<!doctype html><style>body{margin:0}</style>' + svg, { timeout: 0 }))
}
