const TokenKey = 'App-Token'

export function getToken() {
  const value: unknown = uni.getStorageSync(TokenKey)
  return typeof value === 'string' ? value : undefined
}

export function setToken(token: string) {
  return uni.setStorageSync(TokenKey, token)
}

export function removeToken() {
  return uni.removeStorageSync(TokenKey)
}
