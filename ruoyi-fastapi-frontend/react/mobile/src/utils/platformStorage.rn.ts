import AsyncStorage from '@react-native-async-storage/async-storage'

// RN only offers async storage. Hydrate before mounting pages, then serialize
// writes so logout cannot race a previous token/profile write.
const cache = new Map<string, unknown>()
let writes = Promise.resolve()
export async function hydrateStorage(): Promise<void> {
  const keys = await AsyncStorage.getAllKeys()
  const values = await AsyncStorage.multiGet(keys)
  for (const [key, value] of values) {
    try {
      if (value !== null) cache.set(key, JSON.parse(value))
    } catch {
      /* Ignore stale data. */
    }
  }
}
export const getStorage = (key: string): unknown => cache.get(key) ?? ''
function enqueue(write: () => Promise<void>): Promise<void> {
  writes = writes.catch(() => {}).then(write)
  writes.catch((error) => console.error('本地存储写入失败', error))
  return writes
}
export function setStorage(key: string, value: unknown): Promise<void> {
  cache.set(key, value)
  return enqueue(() => AsyncStorage.setItem(key, JSON.stringify(value)))
}
export function removeStorage(key: string): Promise<void> {
  cache.delete(key)
  return enqueue(() => AsyncStorage.removeItem(key))
}
