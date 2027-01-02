// A tool declared in the catalog, with no harness code: per output, the public export to call
// with the Mermaid source, an optional JSON options argument, and the returned field holding
// the output when it is not the return value itself. Shared by the Node worker and browser bundle.
export function declaredRenderer(api, binding, output) {
  if (!binding || typeof binding.export !== 'string') throw Error(`Declared adapter has no API binding for ${output}`)
  const path = binding.export.split('.')
  const receiver = path.slice(0, -1).reduce((value, key) => value?.[key], api)
  const render = receiver?.[path.at(-1)]
  if (typeof render !== 'function') throw Error(`Declared public export is not a function: ${binding.export}`)
  const pick = value => {
    const result = binding.result ? value?.[binding.result] : value
    if (!binding.joinLines) return result
    if (output !== 'terminal' || !Array.isArray(result) || !result.every(line => typeof line === 'string')) throw Error('Expected terminal output lines')
    return result.join('\n')
  }
  return source => {
    const value = binding.options === undefined ? render.call(receiver, source) : render.call(receiver, source, structuredClone(binding.options))
    return value && typeof value.then === 'function' ? value.then(pick) : pick(value)
  }
}
