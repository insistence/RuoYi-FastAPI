import request from '@/utils/request'
import type { ApiResponse, IdBatch, PageResponse } from '@/types/api/contracts'
import type { JobLog, JobLogPageQuery } from '@/types/api/monitor/job.types'

// 查询调度日志列表
export function listJobLog(query: JobLogPageQuery) {
  return request<PageResponse<JobLog>>({
    url: '/monitor/jobLog/list',
    method: 'get',
    params: query,
  })
}

// 删除调度日志
export function delJobLog(jobLogId: IdBatch) {
  return request<ApiResponse>({
    url: '/monitor/jobLog/' + jobLogId,
    method: 'delete',
  })
}

// 清空调度日志
export function cleanJobLog() {
  return request<ApiResponse>({
    url: '/monitor/jobLog/clean',
    method: 'delete',
  })
}
