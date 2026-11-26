import request from '@/utils/request'
import type { DataResponse, EntityId, IdBatch, PageResponse } from '@/types/api/contracts'
import type {
  EditJob,
  Job,
  JobExecution,
  JobExecutionQuery,
  JobMutationResult,
  JobPageQuery,
  JobPreviewRequest,
  JobPreviewResult,
  JobSync,
  JobSyncQuery,
} from '@/types/api/monitor/job.types'
import type { AxiosRequestConfig } from 'axios'

type RequestOptions = Pick<AxiosRequestConfig, 'signal' | 'skipErrorMessage'>

// 预览定时任务执行时刻
export function previewJob(data: JobPreviewRequest, signal?: AbortSignal) {
  return request<DataResponse<JobPreviewResult>>({
    url: '/monitor/job/preview',
    method: 'post',
    data,
    signal,
    skipErrorMessage: true,
    headers: { repeatSubmit: false },
  })
}

// 查询定时任务调度列表
export function listJob(query: JobPageQuery, options: RequestOptions = {}) {
  return request<PageResponse<Job>>({
    url: '/monitor/job/list',
    method: 'get',
    params: query,
    ...options,
  })
}

// 查询定时任务调度详细
export function getJob(jobId: EntityId) {
  return request<DataResponse<Job>>({
    url: '/monitor/job/' + jobId,
    method: 'get',
  })
}

// 新增定时任务调度
export function addJob(data: Job) {
  return request<DataResponse<JobMutationResult>>({
    url: '/monitor/job',
    method: 'post',
    data: data,
  })
}

// 修改定时任务调度
export function updateJob(data: EditJob) {
  return request<DataResponse<JobMutationResult>>({
    url: '/monitor/job',
    method: 'put',
    data: data,
  })
}

// 删除定时任务调度
export function delJob(jobId: IdBatch) {
  return request<DataResponse<JobMutationResult>>({
    url: '/monitor/job/' + jobId,
    method: 'delete',
  })
}

// 任务状态修改
export function changeJobStatus(jobId: EntityId, status: '0' | '1') {
  const data = {
    jobId,
    status,
  }
  return request<DataResponse<JobMutationResult>>({
    url: '/monitor/job/changeStatus',
    method: 'put',
    data: data,
  })
}

// 定时任务立即执行一次
export function runJob(jobId: EntityId) {
  const data = {
    jobId,
  }
  return request<DataResponse<JobExecution>>({
    url: '/monitor/job/run',
    method: 'put',
    data: data,
  })
}

// 查询独立执行请求和执行结果
export function listJobExecutions(query: JobExecutionQuery, options: RequestOptions = {}) {
  return request<PageResponse<JobExecution>>({
    url: '/monitor/job/execution/list',
    method: 'get',
    params: query,
    ...options,
  })
}

// 查询定时任务执行结果
export function getJobExecution(executionId: string, options: RequestOptions = {}) {
  return request<DataResponse<JobExecution>>({
    url: '/monitor/job/execution/' + executionId,
    method: 'get',
    ...options,
  })
}

// 查询同步状态，包括已删除任务的同步记录
export function listJobSync(query: JobSyncQuery, options: RequestOptions = {}) {
  return request<PageResponse<JobSync>>({
    url: '/monitor/job/sync/list',
    method: 'get',
    params: query,
    ...options,
  })
}

// 重试定时任务调度同步
export function retryJobSync(jobId: EntityId) {
  return request<DataResponse<JobMutationResult>>({
    url: '/monitor/job/sync/' + jobId,
    method: 'post',
  })
}
