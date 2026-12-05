import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import Build from '@/views/tool/build'
import { formConf } from '@/utils/generator/config'
import { i18n } from '@/i18n'

afterEach(() => {
  localStorage.removeItem('react-form-generator')
  vi.unstubAllGlobals()
})

test('preview validates text on blur and choices on change, showing the first matching error', async () => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  )
  await i18n.setPreference('en-US')
  const patterns = [
    { pattern: '/^valid$/', message: 'Invalid code' },
    { pattern: '/^v/', message: 'Wrong prefix' },
  ]
  const fields = [
    {
      tag: 'Input',
      tagIcon: 'input',
      formId: 1,
      label: 'Code',
      vModel: 'code',
      required: true,
      regList: patterns,
    },
    {
      tag: 'Radio.Group',
      tagIcon: 'radio',
      formId: 2,
      label: 'Choice',
      vModel: 'choice',
      options: [{ label: 'Invalid choice', value: 'bad' }],
      regList: [{ pattern: '/^valid$/', message: 'Select a valid choice' }],
    },
  ]
  localStorage.setItem('react-form-generator', JSON.stringify({ fields, config: formConf }))
  render(<Build />)
  fireEvent.click(screen.getByRole('button', { name: /preview/i }))
  const title = await screen.findByText('Form preview')
  const dialog = title.closest<HTMLElement>('[role="dialog"]')
  if (!dialog) throw new Error('Missing form preview dialog')
  const preview = within(dialog)
  const code = preview.getByRole<HTMLInputElement>('textbox', { name: 'Code' })
  await act(async () => fireEvent.change(code, { target: { value: 'bad' } }))
  expect(preview.queryByText('Invalid code')).toBeNull()
  fireEvent.blur(code)
  expect(await preview.findByText('Invalid code')).toBeTruthy()
  expect(preview.queryByText('Wrong prefix')).toBeNull()
  fireEvent.click(preview.getByRole('radio', { name: 'Invalid choice' }))
  expect(await preview.findByText('Select a valid choice')).toBeTruthy()
})
