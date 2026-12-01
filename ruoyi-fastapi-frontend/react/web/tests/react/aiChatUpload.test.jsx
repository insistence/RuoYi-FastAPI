import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import request from '@/utils/request'
import AiChat from '../../plugins/ai/views/chat'
import { t } from '../../plugins/ai/i18n'

vi.mock('../../plugins/ai/views/chat/components/AiMessage', () => ({ default: () => null }))
vi.mock('@/utils/transportCryptoPolicy', async (importOriginal) => {
  const policy = await importOriginal()
  return {
    ...policy,
    ensureTransportCryptoPolicyLoaded: async () => policy.getTransportCryptoPolicy(),
  }
})

test('对话图片沿用 multipart 编码传送原文件，上传成功后可预览', async () => {
  const file = new File(['image bytes'], 'sample.png', { type: 'image/png' })
  const path = '/profile/chat-image.png'
  const responses = {
    '/ai/model/all': { data: [{ modelId: 1, modelCode: 'vision', supportImages: 'Y' }] },
    '/ai/chat/config': { data: { visionEnabled: '0' } },
    '/ai/chat/session/list': { data: [] },
    '/common/upload': { fileName: path },
  }
  const adapter = vi.fn(async (config) => ({
    config,
    status: 200,
    statusText: 'OK',
    headers: {},
    data: { code: 200, ...responses[config.url] },
  }))
  const previousAdapter = request.defaults.adapter
  request.defaults.adapter = adapter
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  )
  try {
    const { container } = render(<AiChat />)
    await screen.findByRole('button', { name: t('plugin.ai:uploadImages') })
    fireEvent.change(container.querySelector('input[type="file"]'), { target: { files: [file] } })

    await waitFor(() => expect(container.querySelector(`img[src$="${path}"]`)).toBeTruthy())
    const [upload] = adapter.mock.calls.find(([config]) => config.url === '/common/upload')
    expect(upload.method).toBe('post')
    expect(upload.headers.getContentType()).toBe('multipart/form-data')
    expect(upload.data).toBeInstanceOf(FormData)
    expect(upload.data.get('file')).toBe(file)
  } finally {
    request.defaults.adapter = previousAdapter
    vi.unstubAllGlobals()
  }
})
