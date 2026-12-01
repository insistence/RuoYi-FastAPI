import { getErrorMessage } from '@/utils/error'
import { useLocalizedError } from '@/i18n/error'
import { usePageLocale } from '@/i18n/navigation'
import { t } from '@/i18n'
import { cropImage } from '@/utils/cropImage'
import { imageInfo } from '@/utils/imageInfo'
import { useRef, useState } from 'react'
import Taro, { useReady } from '@tarojs/taro'
import { View, Image, Text, Canvas } from '@tarojs/components'
import Button from '@/components/ActionButton'
import { uploadAvatar } from '@/api/system/user'
import { useUserStore } from '@/store'
import { avatarUrl } from '@/store/modules/user'
import { usePageAuth } from '@/permission'
import { getToken } from '@/utils/auth'
import type { ITouchEvent } from '@tarojs/components'
import type { CropRect, Size } from '@/types/utils/image/types'
import { initialCrop, moveCrop, resizeCrop, sourceCrop } from '@/utils/avatarCrop'
const cropEdges = ['top', 'right', 'bottom', 'left', 'bottom-right'] as const
// Taro 的 View 回调在部分平台只声明基础事件，移动与缩放需要第一个触点。
type CropTouchEvent = Pick<ITouchEvent, 'stopPropagation'> &
  Partial<Pick<ITouchEvent, 'touches' | 'preventDefault'>>
type DragMode = 'move' | (typeof cropEdges)[number]

interface CropDrag {
  mode: DragMode
  x: number
  y: number
  crop: CropRect
}

export default function Avatar() {
  usePageLocale()

  const allowed = usePageAuth()
  const [image, setImage] = useState<(Size & { src: string }) | null>(null)
  const [crop, setCrop] = useState<CropRect | null>(null)
  const [view, setView] = useState({ width: 300, height: 300 })
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)
  const [error, setError] = useLocalizedError()
  const drag = useRef<CropDrag | null>(null)
  const canvasId = 'avatar-canvas'
  async function load(src: string) {
    try {
      const info = await imageInfo(src)
      const windowWidth = Taro.getSystemInfoSync().windowWidth
      const ratio = Math.min((windowWidth - 32) / info.width, (windowWidth - 32) / info.height)
      const size = { width: info.width * ratio, height: info.height * ratio }
      setImage({ ...info, src: info.path || src })
      setView(size)
      setCrop(initialCrop(size.width, size.height))
      setError('')
    } catch (failure) {
      setError(getErrorMessage(failure) || t('mobile:avatar.loadFailed'))
    }
  }
  useReady(() => {
    if (getToken()) load(useUserStore.getState().avatar)
  })
  async function choose() {
    if (busy) return
    try {
      const result = await Taro.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
      })
      await load(result.tempFilePaths[0])
    } catch (failure) {
      if (!/cancel/i.test(getErrorMessage(failure)))
        setError((t) => t('mobile:avatar.selectFailed'))
    }
  }
  function start(event: CropTouchEvent, mode: DragMode) {
    event.stopPropagation()
    if (busy || !crop) return
    const touch = event.touches?.[0]
    if (!touch) return
    drag.current = { mode, x: touch.pageX, y: touch.pageY, crop }
  }
  function move(event: CropTouchEvent) {
    event.stopPropagation()
    event.preventDefault?.()
    const initial = drag.current
    if (!initial || busy) return
    const touch = event.touches?.[0]
    if (!touch) return
    const dx = touch.pageX - initial.x
    const dy = touch.pageY - initial.y
    setCrop(
      initial.mode === 'move'
        ? moveCrop(initial.crop, dx, dy, view.width, view.height)
        : resizeCrop(initial.crop, dx, dy, view.width, view.height, initial.mode)
    )
  }
  async function submit() {
    if (!image || !crop || lock.current) return
    lock.current = true
    setBusy(true)
    setError('')
    try {
      const selected = sourceCrop(crop, view, image)
      const croppedPath = await cropImage(image.src, selected, canvasId)
      const response = await uploadAvatar({
        name: 'avatarfile',
        filePath: croppedPath,
      })
      useUserStore.getState().SET_AVATAR(avatarUrl(response.imgUrl))
      await Taro.showToast({ title: t('common:updateSuccess'), icon: 'success' })
      Taro.navigateBack()
    } catch (failure) {
      setError(getErrorMessage(failure) || t('mobile:avatar.uploadFailed'))
    } finally {
      lock.current = false
      setBusy(false)
    }
  }
  if (!allowed) return null
  const outputHeight = crop ? Math.max(1, Math.round((400 * crop.height) / crop.width)) : 400
  return (
    <View className="mobile-page bg-black text-white">
      <Text className="block text-sm text-center text-gray-300">{t('mobile:avatar.cropHint')}</Text>
      {image && crop && (
        <View
          className="crop-stage"
          style={{ width: `${view.width}px`, height: `${view.height}px` }}
        >
          <Image
            src={image.src}
            style={{ width: `${view.width}px`, height: `${view.height}px` }}
          />
          <View
            className="crop-frame"
            style={{
              left: `${crop.x}px`,
              top: `${crop.y}px`,
              width: `${crop.width}px`,
              height: `${crop.height}px`,
            }}
            onTouchStart={(event) => start(event, 'move')}
            onTouchMove={move}
            onTouchEnd={() => {
              drag.current = null
            }}
          >
            {cropEdges.map((edge) => (
              <View
                key={edge}
                className={`crop-handle crop-handle-${edge}`}
                onTouchStart={(event) => start(event, edge)}
                onTouchMove={move}
                onTouchEnd={() => {
                  drag.current = null
                }}
              />
            ))}
          </View>
        </View>
      )}
      {error && <Text className="mobile-error">{error}</Text>}
      <View className="avatar-actions">
        <Button
          className="mobile-button avatar-button"
          onClick={choose}
          disabled={busy}
        >
          {t('mobile:avatar.choose')}
        </Button>
        <Button
          className="mobile-button avatar-button avatar-submit"
          onClick={submit}
          disabled={busy || !image}
          loading={busy}
        >
          {t('common:submit')}
        </Button>
      </View>
      <Canvas
        id={canvasId}
        canvasId={canvasId}
        style={{
          position: 'absolute',
          top: '-9999px',
          left: '-9999px',
          width: '400px',
          height: `${outputHeight}px`,
        }}
      />
    </View>
  )
}
