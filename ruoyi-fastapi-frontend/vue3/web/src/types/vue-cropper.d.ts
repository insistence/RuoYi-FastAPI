import type { App, CSSProperties, DefineComponent } from 'vue'

interface CropperProps {
  img?: string
  autoCrop?: boolean
  autoCropWidth?: number
  autoCropHeight?: number
  fixedBox?: boolean
  outputType?: string
  info?: boolean
}

export interface CropperPreview {
  url: string
  img: CSSProperties
}

export interface CropperInstance {
  rotateLeft(): void
  rotateRight(): void
  changeScale(step: number): void
  getCropBlob(onComplete: (blob: Blob) => void): void
}

type CropperEvents = { realTime: (preview: CropperPreview) => void }

export const VueCropper: DefineComponent<
  CropperProps,
  CropperInstance,
  {},
  {},
  {},
  {},
  {},
  CropperEvents
>

declare const plugin: { install(app: App): void; VueCropper: typeof VueCropper }
export default plugin
