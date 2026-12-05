interface ImportMetaEnv {
  readonly VITE_APP_TITLE: string
  readonly VITE_APP_BASE_API: string
  readonly VITE_APP_ENV: string
  readonly VITE_APP_PLUGIN_BASE?: string
  readonly VITE_APP_PUBLIC_PATH?: string
}

declare module 'virtual:svg-icons-register'

declare module 'virtual:svg-icons-names' {
  const symbolIds: string[]
  export default symbolIds
}
