/**
 * 模块说明：接口 / 监控管理 / OAuth审计。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import request from '@/utils/request'
/**
 * 查询认证审计列表
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listOAuthAudit(query)
{
  return request({
    url: '/monitor/oauth/audit/list',
    method: 'get',
    params: query,
  })
}
