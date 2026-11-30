// The Vitest owner may die while its thread is blocked in Atomics.wait. Keep
// the parser's reaper outside that foreground group, with a separate IPC
// lifetime channel: EOF stops even a parser that cannot process stdin EOF.
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// The static import binds this subprocess source into Fidelity's existing
// harness closure without running the supervisor in the importing process.
export const bridgeSupervisorPath = fileURLToPath(import.meta.url)

function supervise() {
  const { command, args, cwd } = JSON.parse(process.argv[2])
  let parser, stopping = false
  const stop = () => {
    stopping = true
    if (!parser || parser.exitCode !== null || parser.signalCode !== null) return
    try {
      if (process.platform === 'win32') parser.kill('SIGKILL')
      else process.kill(-parser.pid, 'SIGKILL')
    } catch {}
  }
  process.on('disconnect', stop)
  process.on('message', message => { if (message?.stop) stop() })
  process.on('SIGINT', stop)
  process.on('SIGTERM', stop)

  // Disconnect can precede startup. Install lifetime handlers before creating
  // the group, and do not create it at all when the owner already disappeared.
  if (!process.connected) process.exit(0)
  parser = spawn(command, args, { cwd, detached: process.platform !== 'win32', env: { ...process.env, TRIDENT_BRIDGE_SERVE: '1' }, stdio: [0, 1, 2] })
  parser.once('error', error => {
    console.error('Parser bridge could not start: ' + error.message)
    process.exit(1)
  })
  parser.once('exit', code => {
    // libuv has reaped this parser. Clear ownership before exit so a queued
    // disconnect/stop can never signal its now-reusable process id.
    parser = undefined
    process.exit(stopping ? 0 : code ?? 1)
  })
}

if (process.argv[1] === bridgeSupervisorPath) supervise()
