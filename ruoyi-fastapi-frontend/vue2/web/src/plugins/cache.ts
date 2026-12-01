function createCache(storage: () => Storage | undefined) {
  return {
    set(key: string, value: string | number | boolean | null | undefined) {
      if (value != null) storage()?.setItem(key, String(value))
    },
    get(key: string): string | null {
      return storage()?.getItem(key) ?? null
    },
    setJSON(key: string, value: unknown) {
      if (value != null) this.set(key, JSON.stringify(value))
    },
    getJSON(key: string): unknown {
      const value = this.get(key)
      return value !== null ? JSON.parse(value) : null
    },
    remove(key: string) {
      storage()?.removeItem(key)
    },
  }
}

export default {
  session: createCache(() => (typeof sessionStorage === 'undefined' ? undefined : sessionStorage)),
  local: createCache(() => (typeof localStorage === 'undefined' ? undefined : localStorage)),
}
