import type { AriaAttributes, HTMLAttributes, ObjectDirective } from 'vue'
import type * as ElementIcons from '@element-plus/icons-vue'

type NativeAttrs = Pick<
  HTMLAttributes,
  'id' | 'role' | 'tabindex' | 'title' | 'onClick' | 'onKeyup' | 'onSubmit' | 'onWheel'
>
type GlobalIcons = typeof ElementIcons

declare module 'vue' {
  interface ComponentCustomProps extends AriaAttributes, NativeAttrs {
    rel?: string
  }
  interface HTMLAttributes {
    'element-loading-text'?: string
  }
  interface GlobalComponents extends GlobalIcons {}
  interface GlobalDirectives {
    vLoading: ObjectDirective<HTMLElement, boolean>
  }
}
