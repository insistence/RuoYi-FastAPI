import Taro from '@tarojs/taro'
import { t } from '@/i18n'
/**
 * 显示消息提示框
 * @param content 提示的标题
 */
export function toast(content: string) {
  Taro.showToast({
    icon: 'none',
    title: content,
  })
}

/**
 * 显示模态弹窗
 * @param content 提示的标题
 */
export function showConfirm(content: string) {
  return new Promise<Taro.showModal.SuccessCallbackResult>((resolve, reject) => {
    Taro.showModal({
      title: t('common:notice'),
      content: content,
      cancelText: t('common:cancel'),
      confirmText: t('common:confirm'),
      success: function (res) {
        resolve(res)
      },
      fail: reject,
    })
  })
}

/**
 * 参数处理
 * @param params 参数
 */
export function tansParams(params: object) {
  let result = ''
  for (const [propName, value] of Object.entries(params) as [string, unknown][]) {
    const part = encodeURIComponent(propName) + '='
    if (value !== null && value !== '' && typeof value !== 'undefined') {
      if (typeof value === 'object') {
        for (const [key, field] of Object.entries(value) as [string, unknown][]) {
          if (field !== null && field !== '' && typeof field !== 'undefined') {
            const fieldName = propName + '[' + key + ']'
            const subPart = encodeURIComponent(fieldName) + '='
            result += subPart + encodeURIComponent(String(field)) + '&'
          }
        }
      } else {
        result += part + encodeURIComponent(String(value)) + '&'
      }
    }
  }
  return result
}
