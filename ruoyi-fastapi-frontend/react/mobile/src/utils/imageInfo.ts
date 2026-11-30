import Taro from '@tarojs/taro'
import type { ImageInfo } from '@/types/utils/image/types'

export const imageInfo = (src: string): Promise<ImageInfo> => Taro.getImageInfo({ src })
