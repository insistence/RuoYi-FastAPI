/**
 * 模块说明：插件 / Modal。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import { ElMessage, ElMessageBox, ElNotification, ElLoading } from 'element-plus'
let loadingInstance
export default
{
  /**
   * 消息提示
   * @param {unknown} content - 内容
   */
  msg(content)
  {
    ElMessage.info(content)
  },
  /**
   * 错误消息
   * @param {unknown} content - 内容
   */
  msgError(content)
  {
    ElMessage.error(content)
  },
  /**
   * 成功消息
   * @param {unknown} content - 内容
   */
  msgSuccess(content)
  {
    ElMessage.success(content)
  },
  /**
   * 警告消息
   * @param {unknown} content - 内容
   */
  msgWarning(content)
  {
    ElMessage.warning(content)
  },
  /**
   * 弹出提示
   * @param {unknown} content - 内容
   */
  alert(content)
  {
    ElMessageBox.alert(content, '系统提示')
  },
  /**
   * 错误提示
   * @param {unknown} content - 内容
   */
  alertError(content)
  {
    ElMessageBox.alert(content, '系统提示', {
      type: 'error',
    })
  },
  /**
   * 成功提示
   * @param {unknown} content - 内容
   */
  alertSuccess(content)
  {
    ElMessageBox.alert(content, '系统提示', {
      type: 'success',
    })
  },
  /**
   * 警告提示
   * @param {unknown} content - 内容
   */
  alertWarning(content)
  {
    ElMessageBox.alert(content, '系统提示', {
      type: 'warning',
    })
  },
  /**
   * 通知提示
   * @param {unknown} content - 内容
   */
  notify(content)
  {
    ElNotification.info(content)
  },
  /**
   * 错误通知
   * @param {unknown} content - 内容
   */
  notifyError(content)
  {
    ElNotification.error(content)
  },
  /**
   * 成功通知
   * @param {unknown} content - 内容
   */
  notifySuccess(content)
  {
    ElNotification.success(content)
  },
  /**
   * 警告通知
   * @param {unknown} content - 内容
   */
  notifyWarning(content)
  {
    ElNotification.warning(content)
  },
  /**
   * 确认窗体
   * @param {unknown} content - 内容
   * @returns {unknown} 当前处理结果
   */
  confirm(content)
  {
    return ElMessageBox.confirm(content, '系统提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
  },
  /**
   * 提交内容
   * @param {unknown} content - 内容
   * @returns {unknown} 当前处理结果
   */
  prompt(content)
  {
    return ElMessageBox.prompt(content, '系统提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
  },
  /**
   * 打开遮罩层
   * @param {unknown} content - 内容
   */
  loading(content)
  {
    loadingInstance = ElLoading.service({
      lock: true,
      text: content,
      background: 'rgba(0, 0, 0, 0.7)',
    })
  },
  /**
   * 关闭遮罩层
   */
  closeLoading()
  {
    loadingInstance.close()
  },
}
