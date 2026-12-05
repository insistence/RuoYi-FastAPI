import { expect, test } from 'vitest'
import { createMockTaskApi } from '../dev/mockRequest.js'

const draft = {
  title: '测试任务',
  description: '保留完整说明',
  status: 'todo',
  priority: 'normal',
}
type TaskApi = ReturnType<typeof createMockTaskApi>
type Options = {
  params?: Record<string, string | number>
  data?: typeof draft
  signal?: AbortSignal
}
const call = (api: TaskApi, method: string, path: string, extra: Options = {}) =>
  api.request({
    method,
    url: `/apps/task_demo/api/${path}`,
    ...extra,
  })

async function listTasks(api: TaskApi, params: Options['params'] = {}) {
  const page = await call(api, 'get', 'tasks', { params })
  if (!('items' in page) || page.items === undefined) throw new Error('列表响应缺少 items')
  return page
}

async function taskResult(request: ReturnType<typeof call>) {
  const task = await request
  if (!('id' in task)) throw new Error('任务响应缺少 id')
  return task
}

test('内存数据支持分页、筛选、完整 CRUD 和响应副本隔离', async () => {
  const api = createMockTaskApi({ getDelay: () => 0 })
  const first = await listTasks(api, { page: 1, pageSize: 10 })
  const second = await listTasks(api, { page: 2, pageSize: 10 })
  expect(first.total).toBe(12)
  expect(first.items.length).toBe(10)
  expect(second.items.length).toBe(2)
  expect(new Set([...first.items, ...second.items].map((task) => task.id)).size).toBe(12)
  const created = await taskResult(call(api, 'post', 'tasks', { data: draft }))
  expect(created.title).toBe(draft.title)
  created.title = '修改响应不能污染存储'
  expect((await taskResult(call(api, 'get', `tasks/${created.id}`))).title).toBe(draft.title)
  const updated = await taskResult(
    call(api, 'put', `tasks/${created.id}`, {
      data: { ...draft, status: 'done', priority: 'high' },
    })
  )
  expect(updated.createdAt).toBe(created.createdAt)
  const done = await listTasks(api, { status: 'done' })
  expect(done.items.every((task) => task.status === 'done')).toBe(true)
  expect(done.items.some((task) => task.id === created.id && task.priority === 'high')).toBe(true)
  expect(await call(api, 'delete', `tasks/${created.id}`)).toStrictEqual({
    deleted: true,
  })
  await expect(call(api, 'get', `tasks/${created.id}`)).rejects.toThrow(/不存在/)
})

test('只读权限在请求层拒绝所有写操作并保留数据', async () => {
  let writable = true
  const api = createMockTaskApi({
    getDelay: () => 0,
    getCanWrite: () => writable,
  })
  const task = await taskResult(call(api, 'post', 'tasks', { data: draft }))
  writable = false
  expect(await call(api, 'get', 'info')).toMatchObject({ canWrite: false })
  expect((await listTasks(api)).canWrite).toBe(false)
  for (const [method, path] of [
    ['post', 'tasks'],
    ['put', `tasks/${task.id}`],
    ['delete', `tasks/${task.id}`],
  ]) {
    await expect(call(api, method, path, { data: draft })).rejects.toThrow(/写入权限/)
  }
  expect((await listTasks(api)).total).toBe(13)
  expect((await taskResult(call(api, 'get', `tasks/${task.id}`))).title).toBe(draft.title)
})

test('失败、取消及无效输入不会产生写入副作用', async () => {
  let fail = true
  const api = createMockTaskApi({ getDelay: () => 10, shouldFail: () => fail })
  await expect(call(api, 'post', 'tasks', { data: draft })).rejects.toThrow(/模拟请求失败/)
  fail = false
  const controller = new AbortController()
  const pending = call(api, 'post', 'tasks', {
    data: draft,
    signal: controller.signal,
  })
  controller.abort()
  await expect(pending).rejects.toThrow(/取消/)
  for (const data of [
    { ...draft, title: ' ' },
    { ...draft, description: 'x'.repeat(501) },
    { ...draft, status: 'invalid' },
  ]) {
    await expect(call(api, 'post', 'tasks', { data })).rejects.toThrow()
  }
  expect((await listTasks(api)).total).toBe(12)
  api.clear()
  expect((await listTasks(api)).total).toBe(0)
  api.reset()
  expect((await listTasks(api)).total).toBe(12)
})
