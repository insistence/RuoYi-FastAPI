/**
 * 模块说明：接口 / 系统管理 / 插件。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import request from '@/utils/request'
/**
 * 查询实际加载插件的累计运行指标
 * @param {String} pluginId - 插件标识
 * @param {unknown} signal - 取消信号
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getPluginRuntimeMetrics(pluginId, signal)
{
  return request({
    url: '/system/plugin/runtime/metrics',
    method: 'get',
    params: {
      pluginId,
    },
    signal,
    skipErrorMessage: true,
  })
}
/**
 * 查询插件列表
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listPlugin(query)
{
  return request({
    url: '/system/plugin/list',
    method: 'get',
    params: query,
  })
}
/**
 * 查询插件详细
 * @param {String} pluginId - 插件标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getPlugin(pluginId)
{
  return request({
    url: `/system/plugin/${pluginId}`,
    method: 'get',
  })
}
/**
 * 启用插件
 * @param {String} pluginId - 插件标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function enablePlugin(pluginId)
{
  return request({
    url: `/system/plugin/${pluginId}/enable`,
    method: 'put',
  })
}
/**
 * 停用插件
 * @param {String} pluginId - 插件标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function disablePlugin(pluginId)
{
  return request({
    url: `/system/plugin/${pluginId}/disable`,
    method: 'put',
  })
}
/**
 * 检查插件
 * @param {String} pluginId - 插件标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function checkPlugin(pluginId)
{
  return request({
    url: `/system/plugin/${pluginId}/check`,
    method: 'get',
  })
}
/**
 * 执行插件健康检查
 * @param {String} pluginId - 插件标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function healthPlugin(pluginId)
{
  return request({
    url: `/system/plugin/${pluginId}/health`,
    method: 'get',
  })
}
/**
 * 生成插件诊断包
 * @param {String} pluginId - 插件标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function diagnosePlugin(pluginId)
{
  return request({
    url: `/system/plugin/${pluginId}/diagnose`,
    method: 'get',
  })
}
/**
 * 安装插件
 * @param {String} pluginId - 插件标识
 * @param {Boolean} dryRun - Dry执行
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function installPlugin(pluginId, dryRun = false)
{
  return request({
    url: `/system/plugin/${pluginId}/install`,
    method: 'post',
    params: {
      dryRun,
    },
  })
}
/**
 * 升级插件
 * @param {String} pluginId - 插件标识
 * @param {Boolean} dryRun - Dry执行
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function upgradePlugin(pluginId, dryRun = false)
{
  return request({
    url: `/system/plugin/${pluginId}/upgrade`,
    method: 'post',
    params: {
      dryRun,
    },
  })
}
/**
 * 安全卸载插件
 * @param {String} pluginId - 插件标识
 * @param {Boolean} dryRun - Dry执行
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function uninstallPlugin(pluginId, dryRun = false)
{
  return request({
    url: `/system/plugin/${pluginId}/uninstall`,
    method: 'post',
    params: {
      dryRun,
    },
  })
}
/**
 * 物理清理插件平台元数据
 * @param {String} pluginId - 插件标识
 * @param {Boolean} dryRun - Dry执行
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function purgePlugin(pluginId, dryRun = false)
{
  return request({
    url: `/system/plugin/${pluginId}/purge`,
    method: 'post',
    params: {
      dryRun,
    },
  })
}
/**
 * 查询插件配置
 * @param {String} pluginId - 插件标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getPluginConfig(pluginId)
{
  return request({
    url: `/system/plugin/${pluginId}/config`,
    method: 'get',
  })
}
/**
 * 查询插件 迁移 历史
 * @param {String} pluginId - 插件标识
 * @param {unknown} status - 状态
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listPluginMigrations(pluginId, status)
{
  return request({
    url: `/system/plugin/${pluginId}/migrations`,
    method: 'get',
    params: {
      status,
    },
  })
}
/**
 * 人工标记插件 迁移 成功
 * @param {String} pluginId - 插件标识
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function markPluginMigrationSuccess(pluginId, data)
{
  return request({
    url: `/system/plugin/${pluginId}/migrations/mark-success`,
    method: 'post',
    data,
  })
}
/**
 * 人工标记插件 迁移 失败
 * @param {String} pluginId - 插件标识
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function markPluginMigrationFailed(pluginId, data)
{
  return request({
    url: `/system/plugin/${pluginId}/migrations/mark-failed`,
    method: 'post',
    data,
  })
}
/**
 * 更新插件配置
 * @param {String} pluginId - 插件标识
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function updatePluginConfig(pluginId, data)
{
  return request({
    url: `/system/plugin/${pluginId}/config`,
    method: 'put',
    data,
  })
}
/**
 * 查询配置保存版本与已观测进程的启动快照。
 * @param {String} pluginId - 插件标识
 * @param {unknown} signal - 取消信号
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getPluginConfigStatus(pluginId, signal)
{
  return request({
    url: `/system/plugin/${pluginId}/config/status`,
    method: 'get',
    signal,
    skipErrorMessage: true,
  })
}
/**
 * 检查插件依赖
 * @param {String} pluginId - 插件标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function checkPluginDependencies(pluginId)
{
  return request({
    url: `/system/plugin/${pluginId}/dependencies`,
    method: 'get',
  })
}
/**
 * 生成插件批量操作拓扑计划
 * @param {unknown} operation - 操作
 * @param {Array} pluginIds - 插件标识集合
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function planPlugins(operation, pluginIds = [])
{
  return request({
    url: '/system/plugin/plan',
    method: 'get',
    params: {
      operation,
      pluginIds,
    },
  })
}
/**
 * 批量执行插件操作
 * @param {unknown} operation - 操作
 * @param {Array} pluginIds - 插件标识集合
 * @param {Boolean} dryRun - Dry执行
 * @param {Boolean} continueOnError - Continue响应错误
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function batchPlugins(operation, pluginIds = [], dryRun = true, continueOnError = false)
{
  return request({
    url: '/system/plugin/batch',
    method: 'post',
    data: {
      operation,
      pluginIds,
      dryRun,
      continueOnError,
    },
  })
}
/**
 * 查询插件操作审计日志列表
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listPluginOperationLog(query)
{
  return request({
    url: '/system/plugin/operation-log/list',
    method: 'get',
    params: query,
  })
}
/**
 * 查询插件操作审计日志详情
 * @param {String|Number} operationId - 操作标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getPluginOperationLog(operationId)
{
  return request({
    url: `/system/plugin/operation-log/${operationId}`,
    method: 'get',
  })
}
/**
 * 执行插件操作审计日志保留策略
 * @param {Object} params - 参数
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function retainPluginOperationLog(params)
{
  return request({
    url: '/system/plugin/operation-log/retention',
    method: 'delete',
    params,
  })
}
/**
 * 生成插件依赖安装计划
 * @param {String} pluginId - 插件标识
 * @param {Boolean} dryRun - Dry执行
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function installPluginDependencies(pluginId, dryRun = true)
{
  return request({
    url: `/system/plugin/${pluginId}/dependencies/install`,
    method: 'post',
    params: {
      dryRun,
    },
  })
}
