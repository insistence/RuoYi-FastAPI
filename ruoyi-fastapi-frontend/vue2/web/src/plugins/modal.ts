import { t } from '@/i18n'
import { Message, MessageBox, Notification, Loading } from 'element-ui'

let loadingInstance: ReturnType<typeof Loading.service> | undefined

export default {
  // 消息提示
  msg(content: string) {
    Message.info(content)
  },
  // 错误消息
  msgError(content: string) {
    Message.error(content)
  },
  // 成功消息
  msgSuccess(content: string) {
    Message.success(content)
  },
  // 警告消息
  msgWarning(content: string) {
    Message.warning(content)
  },
  // 弹出提示
  alert(content: string) {
    MessageBox.alert(content, t('common:notice'))
  },
  // 错误提示
  alertError(content: string) {
    MessageBox.alert(content, t('common:notice'), { type: 'error' })
  },
  // 成功提示
  alertSuccess(content: string) {
    MessageBox.alert(content, t('common:notice'), { type: 'success' })
  },
  // 警告提示
  alertWarning(content: string) {
    MessageBox.alert(content, t('common:notice'), { type: 'warning' })
  },
  // 通知提示
  notify(content: string) {
    Notification.info(content)
  },
  // 错误通知
  notifyError(content: string) {
    Notification.error(content)
  },
  // 成功通知
  notifySuccess(content: string) {
    Notification.success(content)
  },
  // 警告通知
  notifyWarning(content: string) {
    Notification.warning(content)
  },
  // 确认窗体
  confirm(content: string) {
    return MessageBox.confirm(content, t('common:notice'), {
      confirmButtonText: t('common:confirm'),
      cancelButtonText: t('common:cancel'),
      type: 'warning',
    })
  },
  // 提交内容
  prompt(content: string) {
    return MessageBox.prompt(content, t('common:notice'), {
      confirmButtonText: t('common:confirm'),
      cancelButtonText: t('common:cancel'),
      type: 'warning',
    })
  },
  // 打开遮罩层
  loading(content: string) {
    loadingInstance = Loading.service({
      lock: true,
      text: content,
      spinner: 'el-icon-loading',
      background: 'rgba(0, 0, 0, 0.7)',
    })
  },
  // 关闭遮罩层
  closeLoading() {
    loadingInstance?.close()
  },
}
