import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterAll, beforeAll, expect, test, vi } from 'vitest'
import { roleMenuTreeselect } from '@/api/system/menu'
import { deptTreeSelect, getRole, listRole } from '@/api/system/role'
import { t } from '@/i18n'
import Role from '@/views/system/role'

vi.mock('@/api/system/menu')
vi.mock('@/api/system/role')
vi.mock('@/router', () => ({ findRoute: () => undefined }))
vi.mock('@/utils/dict', () => ({ useDict: () => ({ sys_normal_disable: [] }) }))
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

function threeLevels(root: string, branch: string, leaf: string) {
  return [
    {
      id: 1,
      label: root,
      children: [{ id: 2, label: branch, children: [{ id: 3, label: leaf }] }],
    },
  ]
}

async function openRoleDialog(action: string, rootLabel: string) {
  const role = {
    roleId: 2,
    roleName: 'Auditor',
    roleKey: 'audit',
    roleSort: 1,
    dataScope: '2' as const,
  }
  vi.mocked(listRole, { partial: true, deep: true }).mockResolvedValue({ rows: [role], total: 1 })
  vi.mocked(getRole, { partial: true, deep: true }).mockResolvedValue({ data: role })
  render(
    <MemoryRouter>
      <Role />
    </MemoryRouter>
  )
  const row = await screen.findByRole('row', { name: /Auditor/ })
  fireEvent.click(within(row).getByRole('button', { name: t(action) }))
  const root = await screen.findByText(rootLabel)
  const dialog = root.closest<HTMLElement>('[role="dialog"]')
  if (!dialog) throw new Error('Missing role dialog')
  return within(dialog)
}

test('角色菜单批量展开到二级，收起后隐藏下级', async () => {
  vi.mocked(roleMenuTreeselect, { partial: true, deep: true }).mockResolvedValue({
    menus: threeLevels('系统管理', '日志管理', '操作日志'),
    checkedKeys: [],
  })
  const dialog = await openRoleDialog('common:edit', '系统管理')
  const expand = dialog.getByRole<HTMLInputElement>('checkbox', {
    name: t('common:expandCollapse'),
  })
  expect(expand.checked).toBe(false)
  expect(dialog.queryByText('日志管理')).toBeNull()
  fireEvent.click(expand)
  await dialog.findByText('日志管理')
  expect(dialog.queryByText('操作日志')).toBeNull()
  fireEvent.click(expand)
  await waitFor(() => expect(dialog.queryByText('日志管理')).toBeNull())
})

test('自定义数据权限默认展开所有部门，支持收起并重新展开', async () => {
  vi.mocked(deptTreeSelect, { partial: true, deep: true }).mockResolvedValue({
    depts: threeLevels('公司', '研发部', '平台组'),
    checkedKeys: [],
  })
  const dialog = await openRoleDialog('system:role.dataScope', '公司')
  const expand = dialog.getByRole<HTMLInputElement>('checkbox', {
    name: t('common:expandCollapse'),
  })
  expect(expand.checked).toBe(true)
  await dialog.findByText('平台组')
  fireEvent.click(expand)
  await waitFor(() => expect(dialog.queryByText('研发部')).toBeNull())
  expect(dialog.queryByText('平台组')).toBeNull()
  fireEvent.click(expand)
  await dialog.findByText('平台组')
})
