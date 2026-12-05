import React from 'react'
import { Button, Form } from 'antd'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import TranslationFields from '@/components/TranslationFields'
import BusinessFileUpload from '@/components/BusinessFileUpload'
import { i18n } from '@/i18n'

test('source and English labels identify separate editable values in the submitted form', async () => {
  i18n.setAccount(null)
  await act(() => i18n.setPreference('zh-CN'))
  const onFinish = vi.fn()
  render(
    <Form
      name="translation-editor"
      className="ruoyi-dialog-form"
      labelCol={{ flex: '80px' }}
      wrapperCol={{ flex: '1 1 0' }}
      initialValues={{ dictName: '原始名称', dictNameI18n: { 'en-US': 'Original name' } }}
      onFinish={onFinish}
    >
      <TranslationFields
        name="dictName"
        label="字典名称"
        original={{ 'en-US': 'Original name' }}
        maxLength={100}
        translationName="dictNameI18n"
      />
      <Button htmlType="submit">Save translations</Button>
    </Form>
  )
  const source = screen.getByRole<HTMLInputElement>('textbox', { name: '字典名称' })
  const english = screen.getByRole<HTMLInputElement>('textbox', { name: '字典名称 · English' })
  expect(source.closest('.ant-space-compact')?.textContent).toContain('简体中文')
  expect(english.closest('.ant-space-compact')?.textContent).toContain('English')
  expect(source.value).toBe('原始名称')
  expect(english.value).toBe('Original name')
  fireEvent.change(english, { target: { value: 'Updated English name' } })
  expect(source.value).toBe('原始名称')
  fireEvent.click(screen.getByRole('button', { name: '收起译名' }))
  expect(screen.queryByRole('textbox', { name: '字典名称 · English' })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Save translations' }))
  await waitFor(() =>
    expect(onFinish).toHaveBeenCalledWith({
      dictName: '原始名称',
      dictNameI18n: { 'en-US': 'Updated English name' },
    })
  )
})

test('a new record only shows translation inputs after Add translation', async () => {
  await act(() => i18n.setPreference('en-US'))
  render(
    <Form>
      <TranslationFields
        name="menuName"
        translationName="menuNameI18n"
        label="Menu name"
        maxLength={50}
      />
    </Form>
  )
  expect(screen.queryByRole('textbox', { name: 'Menu name · English' })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Add translation' }))
  expect(
    screen.getByRole<HTMLInputElement>('textbox', { name: 'Menu name · English' }).maxLength
  ).toBe(50)
})

test('source-name validation follows blur and is independent of the translation inputs', async () => {
  await act(() => i18n.setPreference('en-US'))
  const message = i18n.t('system:menu.menuNameIsRequired')
  render(
    <Form validateTrigger="onBlur">
      <TranslationFields
        name="menuName"
        translationName="menuNameI18n"
        label="Menu name"
        rules={[{ required: true, whitespace: true, message }]}
      />
    </Form>
  )
  const source = screen.getByRole<HTMLInputElement>('textbox', { name: 'Menu name' })
  fireEvent.click(screen.getByRole('button', { name: 'Add translation' }))
  const translation = screen.getByRole<HTMLInputElement>('textbox', { name: 'Menu name · English' })
  fireEvent.blur(translation)
  fireEvent.change(source, { target: { value: '  ' } })
  expect(screen.queryByText(message)).toBeNull()
  fireEvent.blur(source)
  expect(await screen.findByText(message)).toBeTruthy()
  fireEvent.change(source, { target: { value: 'Menu' } })
  fireEvent.blur(source)
  await waitFor(() => expect(screen.queryByText(message)).toBeNull())
})

test.each(['zh-CN', 'en-US'])(
  'business upload guidance resolves a string in %s',
  async (locale) => {
    await act(() => i18n.setPreference(locale))
    const { container } = render(
      <BusinessFileUpload
        value={[]}
        drag={false}
        fileType={['pdf']}
      />
    )
    const hint = container.querySelector('small')?.textContent
    expect(hint?.startsWith(i18n.t('common:upload') + ' ')).toBe(true)
    expect(hint).toContain('pdf')
    expect(hint).not.toContain('returned an object')
  }
)
