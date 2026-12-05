import { t } from '@/i18n'
export default {
  // 消息提示
  msg(content: string) {
    uni.showToast({
      title: content,
      icon: 'none',
    })
  },
  // 错误消息
  msgError(content: string) {
    uni.showToast({
      title: content,
      icon: 'error',
    })
  },
  // 成功消息
  msgSuccess(content: string) {
    uni.showToast({
      title: content,
      icon: 'success',
    })
  },
  // 隐藏消息
  hideMsg() {
    uni.hideToast()
  },
  // 弹出提示
  alert(content: string, title?: string) {
    uni.showModal({
      title: title || t('mobile:app.systemNotice'),
      content: content,
      showCancel: false,
      confirmText: t('common:confirm'),
    })
  },
  // 确认窗体
  confirm(content: string, title?: string) {
    return new Promise<boolean>((resolve) => {
      uni.showModal({
        title: title || t('mobile:app.systemNotice'),
        content: content,
        cancelText: t('common:cancel'),
        confirmText: t('common:confirm'),
        success: function (res) {
          if (res.confirm) {
            resolve(res.confirm)
          }
        },
      })
    })
  },
  // 提示信息
  showToast(option: string | UniApp.ShowToastOptions) {
    if (typeof option === 'object') {
      uni.showToast(option)
    } else {
      uni.showToast({
        title: option,
        icon: 'none',
        duration: 2500,
      })
    }
  },
  // 打开遮罩层
  loading(content: string) {
    uni.showLoading({
      title: content,
    })
  },
  // 关闭遮罩层
  closeLoading() {
    try {
      uni.hideLoading()
    } catch (e) {
      console.warn(e)
    }
  },
}
