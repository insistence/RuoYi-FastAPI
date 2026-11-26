/**
 * 通用js方法封装处理
 * Copyright (c) 2019 ruoyi
 */

import { localeState } from '@/i18n/adapter'
import { formatBusinessTime, formatDisplayTime, normalizeRangeBoundary } from '@/utils/time'

// 日期格式化
export function parseTime(time: unknown, pattern?: string) {
  return pattern === undefined
    ? formatDisplayTime(time, localeState.locale)
    : formatBusinessTime(time, pattern)
}

// 表单重置
export function resetForm(this: { $refs: Record<string, unknown> }, refName: string) {
  const form = this.$refs[refName]
  if (
    form &&
    typeof form === 'object' &&
    'resetFields' in form &&
    typeof form.resetFields === 'function'
  ) {
    form.resetFields()
  }
}

// 添加日期范围
export function addDateRange<T extends object>(
  params: T,
  dateRange: readonly unknown[] | null | undefined,
  propName?: string
): T {
  const search = params as Record<string, unknown>
  dateRange = Array.isArray(dateRange) ? dateRange : []
  if (typeof propName === 'undefined') {
    search['beginTime'] = normalizeRangeBoundary(dateRange[0])
    search['endTime'] = normalizeRangeBoundary(dateRange[1])
  } else {
    search['begin' + propName] = normalizeRangeBoundary(dateRange[0])
    search['end' + propName] = normalizeRangeBoundary(dateRange[1])
  }
  return params
}

type LabelOption = { value: string | number; label: string }

// 回显数据字典
export function selectDictLabel(datas: readonly LabelOption[] | undefined, value: unknown): string {
  if (value === undefined) return ''
  return datas?.find((item) => String(item.value) === String(value))?.label ?? String(value ?? '')
}

export function selectDictLabels(
  datas: readonly LabelOption[] | undefined,
  value: string | (string | number)[] | null | undefined,
  separator = ','
): string {
  if (!value?.length) return ''
  const text = Array.isArray(value) ? value.join(',') : value
  return text
    .split(separator)
    .map((item) => selectDictLabel(datas, item))
    .join(separator)
}

export function sprintf(str: string, ...args: unknown[]): string {
  let complete = true
  let index = 0
  const result = str.replace(/%s/g, () => {
    const arg = args[index++]
    if (arg === undefined) complete = false
    return arg === undefined ? '' : String(arg)
  })
  return complete ? result : ''
}

export function parseStrEmpty(value: string | number | null | undefined): string {
  return !value || value === 'undefined' || value === 'null' ? '' : String(value)
}

export function mergeRecursive<T extends object>(source: T, target: object): T {
  const result = source as Record<string, unknown>
  for (const [key, value] of Object.entries(target)) {
    const previous = result[key]
    result[key] =
      value &&
      typeof value === 'object' &&
      value.constructor === Object &&
      previous &&
      typeof previous === 'object'
        ? mergeRecursive(previous, value)
        : value
  }
  return source
}

/**
 * 构造树型结构数据
 * @param {*} data 数据源
 * @param {*} id id字段 默认 'id'
 * @param {*} parentId 父节点字段 默认 'parentId'
 * @param {*} children 孩子节点字段 默认 'children'
 */
export function handleTree<T extends object>(
  data: T[],
  id = 'id',
  parentId = 'parentId',
  children = 'children'
): T[] {
  const childrenByParent = new Map<string, T[]>()
  const ids = new Set<string>()
  const fields = (item: T) => item as Record<string, unknown>
  for (const item of data) {
    const parent = String(fields(item)[parentId])
    const siblings = childrenByParent.get(parent) ?? []
    siblings.push(item)
    childrenByParent.set(parent, siblings)
    ids.add(String(fields(item)[id]))
  }
  const roots = data.filter((item) => !ids.has(String(fields(item)[parentId])))
  function attach(item: T): void {
    const descendants = childrenByParent.get(String(fields(item)[id]))
    fields(item)[children] = descendants
    descendants?.forEach(attach)
  }
  roots.forEach(attach)
  return roots
}

/**
 * 参数处理
 * @param {*} params  参数
 */
export function tansParams(params: unknown): string {
  if (!params || typeof params !== 'object') return ''
  let result = ''
  for (const [propName, value] of Object.entries(params) as [string, unknown][]) {
    const part = encodeURIComponent(propName) + '='
    if (value !== null && value !== '' && typeof value !== 'undefined') {
      if (Array.isArray(value)) {
        for (const item of value) {
          if (item !== null && item !== '' && typeof item !== 'undefined') {
            result += part + encodeURIComponent(String(item)) + '&'
          }
        }
      } else if (typeof value === 'object') {
        for (const [key, nested] of Object.entries(value) as [string, unknown][]) {
          if (nested !== null && nested !== '' && typeof nested !== 'undefined') {
            const params = propName + '[' + key + ']'
            const subPart = encodeURIComponent(params) + '='
            result += subPart + encodeURIComponent(String(nested)) + '&'
          }
        }
      } else {
        result += part + encodeURIComponent(String(value)) + '&'
      }
    }
  }
  return result
}

// 返回项目路径
export function getNormalPath(p: string) {
  if (!p || p === 'undefined') {
    return p
  }
  let res = p.replace('//', '/')
  if (res[res.length - 1] === '/') {
    return res.slice(0, res.length - 1)
  }
  return res
}

// 验证是否为blob格式
export function blobValidate(data: Blob) {
  return data.type !== 'application/json'
}
