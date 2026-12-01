import type { TOptions } from 'i18next'

let translator: ((key: string, options?: TOptions) => string) | undefined

/** 构建配置和协议工具可独立运行，界面启动后由调用方注入翻译器。 */
export function setMessageTranslator(value?: typeof translator) {
  translator = value
}

export function translateMessage(key: string, fallback: string, options?: TOptions) {
  return translator ? translator(key, options) : fallback
}
