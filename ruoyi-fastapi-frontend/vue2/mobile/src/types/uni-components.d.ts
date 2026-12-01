import type LanguageSelect from '@/components/LanguageSelect/index.vue'

interface UniAttributes {
  id?: string
  key?: string | number
  class?: string | string[] | Record<string, boolean>
  style?: string | Record<string, string | number>
  role?: string
  'aria-hidden'?: boolean | 'true' | 'false'
  'aria-label'?: string
  'aria-live'?: 'off' | 'polite' | 'assertive'
  onClick?: () => void
}

type UniComponent<Props = object> = new () => { $props: UniAttributes & Props }
type Change<Value> = (event: { detail: Value }) => void

declare module 'vue' {
  interface GlobalComponents {
    LanguageSelect: typeof LanguageSelect
    Picker: UniComponent<{
      range: readonly (string | number | object)[]
      rangeKey?: string
      value?: number | string
      disabled?: boolean
      onChange?: Change<{ value: number | string }>
    }>
    ScrollView: UniComponent<{ scrollY?: boolean; showScrollbar?: boolean }>
    Swiper: UniComponent<{
      current?: number
      autoplay?: boolean
      interval?: number | string
      circular?: boolean
      onChange?: Change<{ current: number }>
    }>
    SwiperItem: UniComponent
    WebView: UniComponent<{ src: string; webviewStyles?: { progress?: { color?: string } } }>
  }
}

// Vue 2.6 does not ship JSX element types for native uni-app tags.
declare global {
  namespace JSX {
    interface IntrinsicElements {
      view: UniAttributes & {
        'hover-class'?: string
        [key: `data-${string}`]: string | number | boolean | undefined
        onTouchstart?: (event: TouchEvent) => void
        onTouchmove?: (event: TouchEvent) => void
        onTouchend?: (event: TouchEvent) => void
      }
      text: UniAttributes
      label: UniAttributes & { for?: string }
      image: UniAttributes & {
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
      input: UniAttributes & {
        type?: string
        value?: string | number
        disabled?: boolean
        maxlength?: number | string
        placeholder?: string
        'placeholder-class'?: string
      }
      button: UniAttributes & { size?: 'mini' | 'default'; loading?: boolean; disabled?: boolean }
      canvas: UniAttributes & { 'canvas-id'?: string }
      switch: UniAttributes & {
        checked?: boolean
        disabled?: boolean
        color?: string
        onChange?: Change<{ value: boolean }>
      }
    }
  }
}
