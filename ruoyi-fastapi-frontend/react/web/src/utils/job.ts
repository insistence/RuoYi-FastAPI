import type { JsonObject, JsonValue } from '@/types/api/contracts'
type StateTag = { label: string; type: 'warning' | 'success' | 'danger' | 'info' | 'primary' }
import { t } from '../i18n/index.ts'
/** 校验并解析任务参数，保留JSON值类型 */
export function parseJobParameter(value: string, field: 'jobArgs'): JsonValue[]
export function parseJobParameter(value: string, field: 'jobKwargs'): JsonObject
export function parseJobParameter(
  value: string,
  field: 'jobArgs' | 'jobKwargs'
): JsonValue[] | JsonObject
export function parseJobParameter(
  value: string,
  field: 'jobArgs' | 'jobKwargs'
): JsonValue[] | JsonObject {
  const isArgs = field === 'jobArgs'
  const message = isArgs
    ? t('monitor:job.positionalArgumentsMustBeAJsonArrayEG')
    : t('monitor:job.keywordArgumentsMustBeAJsonObjectEG')
  let result
  try {
    result = JSON.parse(value)
  } catch {
    throw new Error(message)
  }
  if (
    isArgs
      ? !Array.isArray(result)
      : result === null || Array.isArray(result) || typeof result !== 'object'
  ) {
    throw new Error(message)
  }
  JSON.stringify(result, (_key, item) => {
    if (typeof item === 'number' && !Number.isFinite(item)) {
      throw new Error(t('monitor:job.aParameterNumberIsOutsideTheSupportedRange'))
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
export const syncStates: Readonly<Record<string, StateTag>> = {
  pending: {
    get label() {
      return t('common:pendingSynchronization')
    },
    type: 'warning',
  },
  applied: {
    get label() {
      return t('common:active')
    },
    type: 'success',
  },
  failed: {
    get label() {
      return t('monitor:job.synchronizationFailed')
    },
    type: 'danger',
  },
}

// 任务执行状态
export const executionStates: Readonly<Record<string, StateTag>> = {
  pending: {
    get label() {
      return t('common:waitingForDispatch')
    },
    type: 'info',
  },
  submitted: {
    get label() {
      return t('monitor:job.dispatched')
    },
    type: 'primary',
  },
  running: {
    get label() {
      return t('monitor:job.running')
    },
    type: 'primary',
  },
  success: {
    get label() {
      return t('common:completedSuccessfully')
    },
    type: 'success',
  },
  failed: {
    get label() {
      return t('monitor:job.executionFailed')
    },
    type: 'danger',
  },
  rejected: {
    get label() {
      return t('monitor:job.concurrencyLimitReached')
    },
    type: 'warning',
  },
  missed: {
    get label() {
      return t('common:expired')
    },
    type: 'warning',
  },
  cancelled: {
    get label() {
      return t('monitor:job.cancelled')
    },
    type: 'info',
  },
  unknown: {
    get label() {
      return t('monitor:job.resultPendingConfirmation')
    },
    type: 'warning',
  },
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
