/**
 * 模块说明：插件 / 索引。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import tab from './tab'
import auth from './auth'
import cache from './cache'
import modal from './modal'
import download from './download'
/**
 * Install插件
 * @param {Object} app - Vue 应用实例
 */
/**
 * 处理安装插件
 * @param {unknown} app - 方法使用的 app
 * @returns {void} 操作完成，无返回值
 */
export default function installPlugins(app)
{
  // 页签操作
  app.config.globalProperties.$tab = tab
  // 认证对象
  // 认证对象
  app.config.globalProperties.$auth = auth
  // 缓存对象
  // 缓存对象
  app.config.globalProperties.$cache = cache
  // 模态框对象
  // 模态框对象
  app.config.globalProperties.$modal = modal
  // 下载文件
  // 下载文件
  app.config.globalProperties.$download = download
}
