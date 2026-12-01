export function applyFormDefaults<T extends object>(defaults: T, values: Partial<T>): T {
  const data = { ...defaults }
  for (const key in data) data[key] = values[key] ?? defaults[key]
  return data
}
