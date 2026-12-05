import { expect, test } from 'vitest'
import {
  createMockPluginRequest,
  createMockPluginStream,
} from '../../../../../ruoyi-fastapi-backend/plugins/examples/python/bundle_demo/web/dev/mockRequest.js'

test('development requests handle summaries, uploads and streams', async () => {
  const request = createMockPluginRequest({ getDelay: () => 0 })
  type Options = {
    method?: string
    data?: FormData | { message: string }
    onUploadProgress?: (event: { loaded: number; total: number }) => void
    signal?: AbortSignal
    params?: { count: number }
    lastEventId?: string
  }
  const config = (path: string, options: Options = {}) => ({
    url: '/apps/bundle_demo/api/' + path,
    method: 'get',
    ...options,
  })
  expect(await request(config('summary'))).toHaveProperty('userName', '本地模拟用户')
  expect(
    await request(config('echo', { method: 'post', data: { message: 'test' } }))
  ).toHaveProperty('message', 'test')
  const form = new FormData()
  form.append('file', new Blob(['test']), 'test.txt')
  const events: { loaded: number; total: number }[] = []
  const file = await request(
    config('files/inspect', {
      method: 'post',
      data: form,
      onUploadProgress: (event) => events.push(event),
    })
  )
  expect(file).toStrictEqual({
    filename: 'test.txt',
    size: 4,
    sha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
  })
  expect(events.map((event) => event.loaded)).toStrictEqual([2, 4])
  const report = await request(config('files/report'))
  if (!(report instanceof Blob)) throw new Error('Expected a report blob')
  expect(await report.text()).toMatch(/local-mock/)
  await expect(request(config('unknown'))).rejects.toThrow(/未实现/)
  await expect(request({ url: 'https://outside.test', method: 'get' })).rejects.toThrow(/当前插件/)
  const fail = createMockPluginRequest({ getDelay: () => 0, shouldFail: () => true })
  await expect(fail(config('summary'))).rejects.toThrow(/模拟接口失败/)
  const controller = new AbortController()
  const slow = createMockPluginRequest({ getDelay: () => 5000 })
  const pending = slow(config('summary', { signal: controller.signal }))
  const rejected = expect(pending).rejects.toThrow(/取消/)
  controller.abort()
  await rejected
  await expect(slow(config('summary', { signal: controller.signal }))).rejects.toThrow(/取消/)

  const streamController = new AbortController()
  const stream = createMockPluginStream({ getDelay: () => 100 })
  const streamConfig = config('events', {
    params: { count: 3 },
    lastEventId: '1',
    signal: streamController.signal,
  })
  const received = []
  for await (const event of stream(streamConfig)) received.push(event)
  expect(received.map((event) => event.id)).toStrictEqual(['2', '3'])
  expect(JSON.parse(received[0].data).index).toBe(2)
  for (const invalid of [
    { params: { count: 0 } },
    { lastEventId: '1.0' },
    { lastEventId: '001' },
  ]) {
    await expect(stream({ ...streamConfig, ...invalid }).next()).rejects.toThrow(/参数无效/)
  }
  const interrupted = stream(streamConfig)
  const next = interrupted.next()
  const interruptedResult = expect(next).rejects.toThrow(/取消/)
  streamController.abort()
  await interruptedResult
  const failedStream = createMockPluginStream({ getDelay: () => 100, shouldFail: () => true })
  await expect(
    failedStream({ ...streamConfig, signal: new AbortController().signal }).next()
  ).rejects.toThrow(/失败/)
})
