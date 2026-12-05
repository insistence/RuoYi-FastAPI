import { expect, test } from 'vitest'
import { buildJobPayload, parseJobParameter } from '../../src/utils/job.ts'

test('JSON参数保持嵌套值类型和字符串内逗号，提交时转换为数组和对象', () => {
  const form = {
    jobArgs: '["tenant,a", 3, true, {"nested": [null, 2]}]',
    jobKwargs: '{"enabled": false, "limit": 30}',
    misfireGraceTime: null,
    coalesce: true,
    maxInstances: 2,
    jobGroup: '报表',
    jobStore: 'redis',
  }
  const payload = buildJobPayload(form)
  expect(payload.jobArgs).toStrictEqual(['tenant,a', 3, true, { nested: [null, 2] }])
  expect(payload.jobKwargs).toStrictEqual({ enabled: false, limit: 30 })
  expect(payload.misfireGraceTime).toBe(null)
  expect(payload.jobGroup).toBe('报表')
  expect(payload.jobStore).toBe('redis')
  expect(typeof form.jobArgs).toBe('string')
})

test('无参数使用空数组和空对象', () => {
  expect(buildJobPayload({ jobArgs: '[]', jobKwargs: '{}' })).toStrictEqual({
    jobArgs: [],
    jobKwargs: {},
  })
})

test('错误的JSON格式和参数结构返回对应字段提示', () => {
  for (const value of ['', 'a,b', '{broken', '{}', 'true', 'null']) {
    expect(() => parseJobParameter(value, 'jobArgs')).toThrow(/位置参数必须是JSON数组/)
  }
  for (const value of ['', '[1]', 'true', 'null', '{broken']) {
    expect(() => parseJobParameter(value, 'jobKwargs')).toThrow(/关键字参数必须是JSON对象/)
  }
  expect(() => parseJobParameter('[1e999]', 'jobArgs')).toThrow(/数字超出可表示范围/)
})
