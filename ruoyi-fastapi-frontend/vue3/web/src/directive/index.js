/**
 * 模块说明：Directive / 索引。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import hasRole from './permission/hasRole'
import hasPermi from './permission/hasPermi'
import copyText from './common/copyText'
/**
 * Directive
 * @param {Object} app - Vue 应用实例
 */
/**
 * 处理指令
 * @param {unknown} app - 方法使用的 app
 * @returns {void} 操作完成，无返回值
 */
export default function directive(app)
{
  app.directive('hasRole', hasRole)
  app.directive('hasPermi', hasPermi)
  app.directive('copyText', copyText)
}
