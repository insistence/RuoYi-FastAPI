import { t } from '@/i18n'
import Taro from '@tarojs/taro'
export default {
  // 消息提示
  msg(content: string) {
    Taro.showToast({
      title: content,
      icon: 'none',
    })
  },
  // 错误消息
  msgError(content: string) {
    Taro.showToast({
      title: content,
      icon: 'error',
    })
  },
  // 成功消息
  msgSuccess(content: string) {
    Taro.showToast({
      title: content,
      icon: 'success',
    })
  },
  // 隐藏消息
  hideMsg(_content?: string) {
    Taro.hideToast()
  },
  // 弹出提示
  alert(content: string, title?: string) {
    Taro.showModal({
      title: title || t('common:systemNotice'),
      content: content,
      showCancel: false,
    })
  },
  // 确认窗体
  confirm(content: string, title?: string) {
    return new Promise<boolean>((resolve, reject) => {
      Taro.showModal({
        title: title || t('common:systemNotice'),
        content: content,
        cancelText: t('common:cancel'),
        confirmText: t('common:confirm'),
        fail: reject,
        success: function (res) {
          if (res.confirm) {
            resolve(res.confirm)
          }
        },
      })
    })
  },
  // 提示信息
  showToast(option: Taro.showToast.Option | string) {
    if (typeof option === 'object') {
      Taro.showToast(option)
    } else {
      Taro.showToast({
        title: option,
        icon: 'none',
        duration: 2500,
      })
    }
  },
  // 打开遮罩层
  loading(content: string) {
    Taro.showLoading({
      title: content,
    })
  },
  // 关闭遮罩层
  closeLoading() {
    try {
      Taro.hideLoading()
    } catch (e) {
      console.warn(e)
    }
  },
}
