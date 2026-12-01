import Taro from '@tarojs/taro'
export const getStorage = (key: string): unknown => Taro.getStorageSync(key)
export const setStorage = (key: string, value: unknown): void => Taro.setStorageSync(key, value)
export const removeStorage = (key: string): void => Taro.removeStorageSync(key)
