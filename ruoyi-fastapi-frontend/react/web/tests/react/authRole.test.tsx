import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, test, vi } from 'vitest'
import { t } from '@/i18n'
import AuthRole from '@/views/system/user/authRole'
import { getAuthRole, updateAuthRole } from '@/api/system/user'

vi.mock('@/api/system/user', () => ({ getAuthRole: vi.fn(), updateAuthRole: vi.fn() }))
vi.mock('@/plugins/modal', () => ({ message: { success: vi.fn() } }))

test('保留未访问页的既有授权，并按原始用户 ID 提交本页新勾选的角色', async () => {
  const userId = '9007199254740993'
  const roles = Array.from({ length: 11 }, (_, i) => ({
    roleId: i + 1,
    roleName: 'Role ' + (i + 1),
    status: '0' as const,
    flag: i === 10,
  }))
  vi.mocked(getAuthRole, { partial: true, deep: true }).mockResolvedValue({
    user: { userId: Number(userId), userName: 'operator' },
    roles,
  })
  vi.mocked(updateAuthRole, { partial: true, deep: true }).mockResolvedValue({})
  render(
    <MemoryRouter>
      <AuthRole
        route={{ path: '/system/user-auth/role', component: 'authRole' }}
        params={{ userId }}
      />
    </MemoryRouter>
  )

  const role = await screen.findByRole('row', { name: /Role 1$/ })
  expect(screen.queryByText('Role 11')).toBeNull()
  fireEvent.click(within(role).getByRole<HTMLInputElement>('checkbox'))
  fireEvent.click(
    screen.getByRole('button', { name: (name) => name.replace(/\s/g, '') === t('common:submit') })
  )
  await waitFor(() => expect(updateAuthRole).toHaveBeenCalledWith({ userId, roleIds: '11,1' }))
})
