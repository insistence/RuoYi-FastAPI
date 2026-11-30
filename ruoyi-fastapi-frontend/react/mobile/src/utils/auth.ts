import { getStorage, setStorage, removeStorage } from '@/utils/platformStorage'
const TokenKey = 'App-Token'

export function getToken(): string {
  const token = getStorage(TokenKey)
  return typeof token === 'string' ? token : ''
}

export function setToken(token: string) {
  return setStorage(TokenKey, token)
}

export function removeToken() {
  return removeStorage(TokenKey)
}
