/** Sequential time attributable to each project's collector loop, including
 * setup, warmups, assessment, checkpoints and teardown inside that loop.
 * Shared startup and final reporting belong to the enclosing command. */
export class ProjectClock {
  readonly projectWallMs: Record<string, number> = Object.create(null)
  measure(project: string) {
    if (Object.hasOwn(this.projectWallMs, project)) throw Error('Repeated project clock for ' + project)
    const start = performance.now()
    return {
      [Symbol.dispose]: () => {
        this.projectWallMs[project] = performance.now() - start
      },
    }
  }
}
