import { compileScript, parse } from '@vue/compiler-sfc'

export function nodeSource(
  source: string,
  node?: { start?: number | null; end?: number | null } | null
) {
  if (node?.start == null || node.end == null) throw new Error('Missing source range')
  return source.slice(node.start, node.end)
}

export function componentSetup(source: string, id: string) {
  const { descriptor } = parse(source)
  const script = descriptor.scriptSetup
  const { scriptSetupAst } = compileScript(descriptor, { id })
  if (!script || !scriptSetupAst) throw new Error(`Missing script setup in ${id}`)
  return {
    statements: scriptSetupAst,
    sourceOf: (node: Parameters<typeof nodeSource>[1]) => nodeSource(script.content, node),
  }
}
