declare module 'element-ui/lib/locale/lang/*' {
  const locale: { el: Record<string, unknown> }
  export default locale
}
declare module 'ant-design-vue/es/locale/*' {
  import type { Locale } from 'ant-design-vue/types/locale-provider'
  const locale: Locale
  export default locale
}
