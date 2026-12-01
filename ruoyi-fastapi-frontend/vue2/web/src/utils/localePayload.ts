export function withLocalePatch<T extends object>(data: T) {
  const source: Record<string, unknown> = { ...data } as Record<string, unknown>
  const payload = { ...source }
  for (const field of ['menuNameI18n', 'dictNameI18n', 'dictLabelI18n']) {
    if (Object.prototype.hasOwnProperty.call(data, `${field}Patch`)) {
      payload[field] = source[`${field}Patch`]
    } else {
      delete payload[field]
    }
    delete payload[`${field}Patch`]
  }
  return payload
}
