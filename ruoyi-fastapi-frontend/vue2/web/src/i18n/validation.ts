// Element UI 校验器只接收字符串消息；校验时解析惰性翻译，不修改原规则和表单值。
export function resolveRuleMessages(rule: unknown): unknown {
  if (Array.isArray(rule)) return rule.map(resolveRuleMessages)
  if (!rule || typeof rule !== 'object') return rule
  const source: Record<string, unknown> = { ...rule }
  const resolved = { ...source }
  if (typeof source.message === 'function') resolved.message = source.message()
  if (source.fields && typeof source.fields === 'object') {
    resolved.fields = Object.fromEntries(
      Object.entries(source.fields).map(([field, value]) => [field, resolveRuleMessages(value)])
    )
  }
  if (source.defaultField) resolved.defaultField = resolveRuleMessages(source.defaultField)
  return resolved
}
