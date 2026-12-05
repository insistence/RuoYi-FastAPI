import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { Form } from 'antd'
import { afterAll, beforeAll, expect, it, vi } from 'vitest'
import StringListInput from '@/components/OAuthWorkspace/StringListInput'
import PluginConfigDialog from '@/views/system/plugin/components/PluginConfigDialog'

vi.mock('@/directive/permission/hasPermi', () => ({
  default: ({ children }: React.PropsWithChildren) => children,
}))

beforeAll(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  )
})
afterAll(() => vi.unstubAllGlobals())

it('把每行 OAuth 地址的失焦传给表单', async () => {
  const validator = vi.fn(async (_rule: unknown, _addresses: string[]) => {})
  render(
    <Form initialValues={{ addresses: ['first', 'second'] }}>
      <Form.Item
        name="addresses"
        validateTrigger="onBlur"
        rules={[{ validator }]}
      >
        <StringListInput />
      </Form.Item>
    </Form>
  )
  const address = screen.getAllByRole('textbox')[1]
  await act(() => fireEvent.change(address, { target: { value: 'updated' } }))
  expect(validator).not.toHaveBeenCalled()
  fireEvent.blur(address)
  await waitFor(() => expect(validator).toHaveBeenCalledTimes(1))
  expect(validator.mock.calls[0][1]).toEqual(['first', 'updated'])
})

it('插件配置在失焦时校验 JSON 和数值必填，保存时复核当前值', async () => {
  const onSubmit = vi.fn()
  render(
    <PluginConfigDialog
      loading={false}
      onClose={() => {}}
      open
      items={[
        { key: 'config', type: 'json', placeholder: 'JSON', value: '{}' },
        { key: 'count', type: 'number', required: true, value: 3, min: 1 },
      ]}
      onSubmit={onSubmit}
    />
  )
  const json = screen.getByPlaceholderText('JSON')
  const count = screen.getByRole('spinbutton')
  await act(() => fireEvent.change(json, { target: { value: '{' } }))
  expect(screen.queryByText('请输入合法 JSON')).toBeNull()
  fireEvent.blur(json)
  await screen.findByText('请输入合法 JSON')
  await act(() => fireEvent.change(count, { target: { value: '' } }))
  expect(screen.queryByText('不能为空')).toBeNull()
  fireEvent.blur(count)
  await screen.findByText('不能为空')
  await act(async () => fireEvent.click(screen.getByRole('button', { name: /保\s*存/ })))
  expect(count.getAttribute('aria-invalid')).toBe('true')
  expect(onSubmit).not.toHaveBeenCalled()
  fireEvent.change(json, { target: { value: '{"ready":true}' } })
  await act(async () => fireEvent.change(count, { target: { value: '2' } }))
  fireEvent.click(screen.getByRole('button', { name: /保\s*存/ }))
  await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ config: { ready: true }, count: 2 }))
})
