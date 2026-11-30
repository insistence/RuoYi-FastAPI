import { getRandomBytesAsync } from 'expo-crypto'
export const nativeRandomBytes = (length: number): Promise<Uint8Array> =>
  getRandomBytesAsync(length)
