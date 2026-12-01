import type { JsonValue, JsonObject } from '@/types/api/contracts'
/** 校验并解析任务参数，保留JSON值类型 */
export function parseJobParameter(value: string, field: 'jobArgs'): JsonValue[]
export function parseJobParameter(value: string, field: 'jobKwargs'): JsonObject
export function parseJobParameter(
  value: string,
  field: 'jobArgs' | 'jobKwargs'
): JsonValue[] | JsonObject {
  const isArgs = field === 'jobArgs'
  const message = isArgs
    ? '位置参数必须是JSON数组，例如 ["test", 1]'
    : '关键字参数必须是JSON对象，例如 {"enabled": true}'
  let result: unknown
  try {
    result = JSON.parse(value)
  } catch {
    throw Object.assign(new Error(message), {
      code: isArgs ? 'INVALID_JOB_ARGS' : 'INVALID_JOB_KWARGS',
    })
  }
  if (
    isArgs
      ? !Array.isArray(result)
      : result === null || Array.isArray(result) || typeof result !== 'object'
  ) {
    throw Object.assign(new Error(message), {
      code: isArgs ? 'INVALID_JOB_ARGS' : 'INVALID_JOB_KWARGS',
    })
  }
  JSON.stringify(result, (_key, item) => {
    if (typeof item === 'number' && !Number.isFinite(item)) {
      throw Object.assign(new Error('参数中的数字超出可表示范围'), {
        code: 'JOB_NUMBER_OUT_OF_RANGE',
      })
    }
    return item
  })
  return result as JsonValue[] | JsonObject
}

/** 将表单中的JSON文本转为接口数组和对象 */
export function buildJobPayload<T extends { jobArgs: string; jobKwargs: string }>(
  form: T
): Omit<T, 'jobArgs' | 'jobKwargs'> & { jobArgs: JsonValue[]; jobKwargs: JsonObject } {
  return {
    ...form,
    jobArgs: parseJobParameter(form.jobArgs, 'jobArgs'),
    jobKwargs: parseJobParameter(form.jobKwargs, 'jobKwargs'),
  }
}

// 任务调度同步状态
export const syncStates = {
  pending: { label: '待同步', type: 'warning' },
  applied: { label: '已生效', type: 'success' },
  failed: { label: '同步失败', type: 'danger' },
}

// 任务执行状态
export const executionStates = {
  pending: { label: '等待派发', type: 'info' },
  submitted: { label: '已派发', type: 'primary' },
  running: { label: '执行中', type: 'primary' },
  success: { label: '执行成功', type: 'success' },
  failed: { label: '执行失败', type: 'danger' },
  rejected: { label: '达到并发上限', type: 'warning' },
  missed: { label: '已过期', type: 'warning' },
  cancelled: { label: '已取消', type: 'info' },
  unknown: { label: '结果待确认', type: 'warning' },
}

/** 显示任务变更的提交及同步结果 */
export function notifyJobMutation(
  modal: Record<'msgWarning' | 'msg' | 'msgSuccess', (message: string) => unknown>,
  response: { msg: string; data?: { syncStatus?: string } | null }
) {
  if (response.data?.syncStatus === 'failed') {
    modal.msgWarning(response.msg)
  } else if (response.data?.syncStatus === 'pending') {
    modal.msg(response.msg)
  } else {
    modal.msgSuccess(response.msg)
  }
}
