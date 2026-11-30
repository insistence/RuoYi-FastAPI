type Monaco = typeof import('monaco-editor')
interface AmdLoader {
  config(options: { paths: { vs: string } }): void
  (modules: string[], ready: () => void, reject: (error: unknown) => void): void
}
declare global {
  interface Window {
    monaco: Monaco
  }
}
function getLoader(): AmdLoader | undefined {
  const loader: unknown = Reflect.get(window, 'require')
  if (typeof loader === 'function' && 'config' in loader && typeof loader.config === 'function') {
    return loader as AmdLoader
  }
}
let loading: Promise<Monaco> | null

/** 按需加载站点自带的 Monaco 编辑器与 JSON 语言服务。 */
export function loadMonaco() {
  if (loading) return loading
  loading = new Promise<Monaco>((resolve, reject) => {
    const base = `${process.env.BASE_URL}monaco-json/vs`
    const start = () => {
      const loader = getLoader()
      if (!loader) {
        reject(new Error('编辑器加载器不可用'))
        return
      }
      loader.config({ paths: { vs: base } })
      loader(['vs/editor/editor.main'], () => resolve(window.monaco), reject)
    }
    if (getLoader()) {
      start()
      return
    }
    const script = document.createElement('script')
    script.src = `${base}/loader.js`
    script.onload = start
    script.onerror = () => {
      script.remove()
      reject(new Error('编辑器资源加载失败'))
    }
    document.head.appendChild(script)
  }).catch((error) => {
    loading = null
    throw error
  })
  return loading
}
