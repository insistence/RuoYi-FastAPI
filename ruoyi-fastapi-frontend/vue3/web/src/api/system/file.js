/**
 * 模块说明：接口 / 系统管理 / 文件。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import request from '@/utils/request'
/**
 * 查询文件列表
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listFile(query)
{
  return request({
    url: '/system/file/list',
    method: 'get',
    params: query,
  })
}
/**
 * 查询文件统计
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getFileStats(query)
{
  return request({
    url: '/system/file/stats',
    method: 'get',
    params: query,
  })
}
/**
 * 查询文件存储对账异常
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listFileReconcileIssue(query)
{
  return request({
    url: '/system/file/reconcile/issues/list',
    method: 'get',
    params: query,
  })
}
/**
 * 查询文件存储对账任务
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listFileReconcileRun(query)
{
  return request({
    url: '/system/file/reconcile/runs/list',
    method: 'get',
    params: query,
  })
}
/**
 * 查询文件存储对账统计
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getFileReconcileStats()
{
  return request({
    url: '/system/file/reconcile/stats',
    method: 'get',
  })
}
/**
 * 启动文件存储对账任务
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function startFileReconcile(data)
{
  return request({
    url: '/system/file/reconcile/run',
    method: 'post',
    data: data,
  })
}
/**
 * 处理文件存储对账异常
 * @param {String|Number} issueId - 问题标识
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function handleFileReconcileIssue(issueId, data)
{
  return request({
    url: `/system/file/reconcile/issues/${issueId}`,
    method: 'put',
    data: data,
  })
}
/**
 * 查询文件业务保留策略
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listFileRetentionPolicy()
{
  return request({
    url: '/system/file/retention-policy/list',
    method: 'get',
  })
}
/**
 * 新增文件业务保留策略
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function addFileRetentionPolicy(data)
{
  return request({
    url: '/system/file/retention-policy',
    method: 'post',
    data: data,
  })
}
/**
 * 修改文件业务保留策略
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function updateFileRetentionPolicy(data)
{
  return request({
    url: '/system/file/retention-policy',
    method: 'put',
    data: data,
  })
}
/**
 * 删除文件业务保留策略
 * @param {unknown} businessType - 业务类型
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function delFileRetentionPolicy(businessType)
{
  return request({
    url: `/system/file/retention-policy/${encodeURIComponent(businessType)}`,
    method: 'delete',
  })
}
/**
 * 查询文件保留期限提醒
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listFileRetentionReminder(query)
{
  return request({
    url: '/system/file/retention-reminder/list',
    method: 'get',
    params: query,
  })
}
/**
 * 执行文件保留期限提醒扫描
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function scanFileRetentionReminder()
{
  return request({
    url: '/system/file/retention-reminder/scan',
    method: 'post',
  })
}
/**
 * 标记文件保留期限提醒为已读
 * @param {Array} noticeIds - 通知标识集合
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function readFileRetentionReminder(noticeIds)
{
  return request({
    url: `/system/file/retention-reminder/${noticeIds}/read`,
    method: 'put',
  })
}
/**
 * 延长文件保留期限
 * @param {String|Number} noticeId - 通知标识
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function extendFileRetention(noticeId, data)
{
  return request({
    url: `/system/file/retention-reminder/${noticeId}/extend`,
    method: 'put',
    data: data,
  })
}
/**
 * 处置到期文件
 * @param {String|Number} noticeId - 通知标识
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function disposeExpiredFile(noticeId, data)
{
  return request({
    url: `/system/file/retention-reminder/${noticeId}/dispose`,
    method: 'put',
    data: data,
  })
}
/**
 * 查询文件详情
 * @param {String|Number} fileId - 文件标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getFile(fileId)
{
  return request({
    url: `/system/file/${fileId}`,
    method: 'get',
  })
}
/**
 * 查询文件业务引用列表
 * @param {String|Number} fileId - 文件标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listFileReference(fileId)
{
  return request({
    url: `/system/file/${fileId}/reference/list`,
    method: 'get',
  })
}
/**
 * 查询文件访问审计列表
 * @param {String|Number} fileId - 文件标识
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listFileAccessLog(fileId, query)
{
  return request({
    url: `/system/file/${fileId}/access-log/list`,
    method: 'get',
    params: query,
  })
}
/**
 * 查询文件访问控制列表
 * @param {String|Number} fileId - 文件标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listFileAcl(fileId)
{
  return request({
    url: `/system/file/${fileId}/acl/list`,
    method: 'get',
  })
}
/**
 * 查询文件授权主体选项
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function searchFileAclSubjects(query)
{
  return request({
    url: '/system/file/acl/subjects',
    method: 'get',
    params: query,
  })
}
/**
 * 查询文件授权部门树
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getFileAclDeptTree()
{
  return request({
    url: '/system/file/acl/dept-tree',
    method: 'get',
  })
}
/**
 * 保存文件访问控制配置
 * @param {String|Number} fileId - 文件标识
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function saveFileAcl(fileId, data)
{
  return request({
    url: `/system/file/${fileId}/acl`,
    method: 'put',
    data: data,
  })
}
/**
 * 批量保存文件访问控制配置
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function batchSaveFileAcl(data)
{
  return request({
    url: '/system/file/acl/batch',
    method: 'put',
    data: data,
  })
}
/**
 * 转移文件所有者和所属部门
 * @param {Array} fileIds - 文件标识集合
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function transferFile(fileIds, data)
{
  return request({
    url: `/system/file/${fileIds}/transfer`,
    method: 'put',
    data: data,
  })
}
/**
 * 恢复文件
 * @param {Array} fileIds - 文件标识集合
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function restoreFile(fileIds)
{
  return request({
    url: `/system/file/${fileIds}/restore`,
    method: 'put',
  })
}
/**
 * 永久清理回收站文件
 * @param {Array} fileIds - 文件标识集合
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function purgeFile(fileIds)
{
  return request({
    url: `/system/file/purge/${fileIds}`,
    method: 'delete',
  })
}
/**
 * 将文件移入回收站
 * @param {Array} fileIds - 文件标识集合
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function delFile(fileIds)
{
  return request({
    url: `/system/file/${fileIds}`,
    method: 'delete',
  })
}
