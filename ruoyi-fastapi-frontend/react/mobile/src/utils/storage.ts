import { getStorage, setStorage, removeStorage } from '@/utils/platformStorage'
import constant from './constant'

// 存储变量名
const storageKey = 'storage_data'

// 存储节点变量名
const storageNodeKeys = [
  constant.avatar,
  constant.id,
  constant.name,
  constant.roles,
  constant.permissions,
  constant.timezone,
]

function readStorage(): Record<string, unknown> {
  const value: unknown = getStorage(storageKey)
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
}

const storage = {
  set(key: string, value: unknown) {
    if (storageNodeKeys.indexOf(key) != -1) {
      const tmp = readStorage()
      tmp[key] = value
      setStorage(storageKey, tmp)
    }
  },
  get(key: string): unknown {
    const storageData = readStorage()
    return storageData[key] || ''
  },
  remove(key: string) {
    const storageData = readStorage()
    delete storageData[key]
    setStorage(storageKey, storageData)
  },
  clean() {
    removeStorage(storageKey)
  },
}

export default storage
