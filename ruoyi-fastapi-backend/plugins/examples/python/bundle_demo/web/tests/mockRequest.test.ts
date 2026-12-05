import { expect, test, vi } from 'vitest'
import { createMockPluginRequest } from '../dev/mockRequest.js'

test('inspects the uploaded bytes and reports progress through completion', async () => {
  const request = createMockPluginRequest({ getDelay: () => 0 })
  const data = new FormData()
  data.append('file', new Blob(['abc']), 'sample.txt')
  const onUploadProgress = vi.fn()

  await expect(
    request({ url: '/apps/bundle_demo/api/files/inspect', method: 'post', data, onUploadProgress })
  ).resolves.toEqual({
    filename: 'sample.txt',
    size: 3,
    sha256: 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
  })
  expect(onUploadProgress.mock.calls).toEqual([
    [{ loaded: 1, total: 3 }],
    [{ loaded: 3, total: 3 }],
  ])
})

test('rejects a request addressed to another plugin', async () => {
  const request = createMockPluginRequest({ getDelay: () => 0 })
  await expect(request({ url: '/apps/other/api/summary', method: 'get' })).rejects.toThrow(
    '模拟宿主只处理当前插件 API'
  )
})
