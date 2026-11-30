import type { DefineComponent, NativeElements } from 'vue'

interface PickerChange {
  detail: { value: number | string }
}

declare module 'vue' {
  interface GlobalComponents {
    Picker: DefineComponent<{
      range: readonly (string | number | object)[]
      rangeKey?: string
      value?: number | string
      disabled?: boolean
      onChange?: (event: PickerChange) => void
    }>
    Swiper: DefineComponent<{
      current?: number
      autoplay?: boolean
      interval?: number | string
      circular?: boolean
      onChange?: (event: { detail: { current: number } }) => void
    }>
    SwiperItem: DefineComponent
    ScrollView: DefineComponent<{ scrollY?: boolean; showScrollbar?: boolean }>
    WebView: DefineComponent<{ src: string; webviewStyles?: { progress?: { color?: string } } }>
  }
}

// These uni-app tags share names with HTML and SVG elements in Vue's template compiler.
declare module 'vue/jsx-runtime' {
  namespace JSX {
    interface IntrinsicElements {
      view: NativeElements['view'] & {
        'hover-class'?: string
        [key: `data-${string}`]: string | number | boolean | undefined
      }
      image: NativeElements['image'] & {
        src?: string
        mode?:
          | 'scaleToFill'
          | 'aspectFit'
          | 'aspectFill'
          | 'widthFix'
          | 'heightFix'
          | 'top'
          | 'bottom'
          | 'center'
          | 'left'
          | 'right'
          | 'top left'
          | 'top right'
          | 'bottom left'
          | 'bottom right'
      }
      switch: NativeElements['switch'] & { checked?: boolean; disabled?: boolean; color?: string }
      input: NativeElements['input'] & { 'placeholder-class'?: string }
      button: NativeElements['button'] & { loading?: boolean; size?: 'default' | 'mini' }
      canvas: NativeElements['canvas'] & { 'canvas-id'?: string }
    }
  }
}
