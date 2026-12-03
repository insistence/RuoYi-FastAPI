import ManagementList from '@/components/ManagementList'
import type { Role as RoleRow, RolePageQuery } from '@/types/api/system/role.types'
import type { DataNode } from 'antd/es/tree'
import type { MenuTree } from '@/types/api/system/menu.types'
import type { Dayjs } from 'dayjs'
import type { EntityId, PageQuery } from '@/types/api/contracts'
import type { DeptTree } from '@/types/api/system/dept.types'
import type { Key } from 'react'
import type { TableColumnsType } from 'antd'
import { useLocalizedFormErrors } from '@/i18n/form'
import { useI18n } from '@/i18n/adapter'
import { i18n, t } from '@/i18n'
import TableActions, { TableAction } from '@/components/TableActions'
import { renderDialogFooter } from '@/components/DialogFooter'
import FormLabel from '@/components/FormLabel'
import {
  SearchOutlined,
  ReloadOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  DownloadOutlined,
} from '@ant-design/icons'
import { useCallback, useEffect, useState } from 'react'
import {
  Button,
  Checkbox,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Modal,
  Radio,
  Select,
  Space,
  Switch,
  Tree,
} from 'antd'
import Table from '@/components/Table'
import { useNavigate } from 'react-router-dom'
import {
  addRole,
  changeRoleStatus,
  dataScope,
  delRole,
  getRole,
  listRole,
  updateRole,
  deptTreeSelect,
} from '@/api/system/role'
import { roleMenuTreeselect, treeselect } from '@/api/system/menu'
import { useDict } from '@/utils/dict'
import { parseTime } from '@/utils/ruoyi'
import { checkPermi } from '@/utils/permission'
import { download } from '@/utils/request'
import { message, confirm } from '@/plugins/modal'
import useUserStore from '@/store/modules/user'
import HasPermi from '@/directive/permission/hasPermi'
import Pagination from '@/components/Pagination'
import RightToolbar from '@/components/RightToolbar'
import './style.css'

const allKeys = (nodes: MenuTree[]): number[] =>
  nodes.flatMap((node) => [node.id, ...allKeys(node.children || [])])
function expandableKeys(nodes: MenuTree[], recursive: boolean): number[] {
  return nodes.flatMap(({ id, children }) => {
    if (!children?.length) return []
    return recursive ? [id, ...expandableKeys(children, true)] : [id]
  })
}
function withParents(nodes: MenuTree[], selected: number[], linked: boolean) {
  const result = new Set(selected)
  function visit(node: MenuTree): boolean {
    const children = (node.children || []).map(visit)
    if (linked && children.some(Boolean)) result.add(node.id)
    return result.has(node.id)
  }
  nodes.forEach(visit)
  return [...result]
}
function permissionNodes(nodes: MenuTree[]): DataNode[] {
  return nodes.map((node) => ({
    key: node.id,
    title: i18n.resolveText(node.label, node.labelI18n),
    children: node.children ? permissionNodes(node.children) : undefined,
  }))
}

function PermissionTree({
  kind,
  nodes,
  value,
  onChange,
  linked,
  onLinkedChange,
}: {
  kind: 'menu' | 'dept'
  nodes: MenuTree[]
  value: number[]
  onChange: (ids: number[]) => void
  linked: boolean
  onLinkedChange: (linked: boolean) => void
}) {
  useI18n()

  const [manualExpandedKeys, setExpandedKeys] = useState<Key[]>()
  const bulkExpandKeys = expandableKeys(nodes, kind === 'dept')
  const expandedKeys = manualExpandedKeys ?? (kind === 'dept' ? bulkExpandKeys : [])
  const keys = allKeys(nodes)
  return (
    <div className="permission-tree">
      <div className="permission-tree-actions">
        <Checkbox
          checked={expandedKeys.length > 0}
          onChange={(event) => setExpandedKeys(event.target.checked ? bulkExpandKeys : [])}
        >
          {t('common:expandCollapse')}
        </Checkbox>
        <Checkbox
          checked={keys.length > 0 && value.length === keys.length}
          onChange={(event) => onChange(event.target.checked ? keys : [])}
        >
          {t('common:checkAll')}
        </Checkbox>
        <Checkbox
          checked={linked}
          onChange={(event) => onLinkedChange(event.target.checked)}
        >
          {t('system:role.linkParentAndChildSelection')}
        </Checkbox>
      </div>
      <Tree
        className="permission-tree-border"
        checkable
        treeData={permissionNodes(nodes)}
        checkedKeys={value}
        checkStrictly={!linked}
        onCheck={(keys) =>
          onChange(
            (Array.isArray(keys) ? keys : keys.checked).filter(
              (key): key is number => typeof key === 'number'
            )
          )
        }
        expandedKeys={expandedKeys}
        onExpand={setExpandedKeys}
      />
    </div>
  )
}
const dataScopeOptions = [
  {
    value: '1',
    get label() {
      return t('system:role.allData')
    },
  },
  {
    value: '2',
    get label() {
      return t('system:role.customDataScope')
    },
  },
  {
    value: '3',
    get label() {
      return t('system:role.thisDepartment')
    },
  },
  {
    value: '4',
    get label() {
      return t('system:role.thisDepartmentAndItsSubdepartments')
    },
  },
  {
    value: '5',
    get label() {
      return t('system:role.ownDataOnly')
    },
  },
]

export default function Role() {
  useI18n()

  const { sys_normal_disable } = useDict('sys_normal_disable'),
    navigate = useNavigate(),
    timeZone = useUserStore((state) => state.timeZone)
  const [queryRef] = Form.useForm<RolePageQuery & { dateRange?: [Dayjs, Dayjs] }>(),
    [roleRef] = Form.useForm<RoleRow>(),
    [scopeRef] = Form.useForm<RoleRow>()
  useLocalizedFormErrors(queryRef, roleRef, scopeRef)
  const [roleList, setRoleList] = useState<RoleRow[]>([]),
    [total, setTotal] = useState(0),
    [ids, setIds] = useState<number[]>([]),
    [queryParams, setQueryParams] = useState<RolePageQuery & Required<PageQuery>>({
      pageNum: 1,
      pageSize: 10,
    })
  const [loading, setLoading] = useState(false),
    [saving, setSaving] = useState(false),
    [showSearch, setShowSearch] = useState(true),
    [open, setOpen] = useState(false),
    [roleId, setRoleId] = useState<number>()
  const [menuOptions, setMenuOptions] = useState<MenuTree[]>([]),
    [menuIds, setMenuIds] = useState<number[]>([]),
    [menuLinked, setMenuLinked] = useState(true)
  const [scopeRole, setScopeRole] = useState<RoleRow | null>(null),
    [deptOptions, setDeptOptions] = useState<DeptTree[]>([]),
    [deptIds, setDeptIds] = useState<number[]>([]),
    [deptLinked, setDeptLinked] = useState(true)
  const scopeValue = Form.useWatch('dataScope', scopeRef)
  const getList = useCallback(async () => {
    setLoading(true)
    try {
      const result = await listRole(queryParams)
      setRoleList(result.rows)
      setTotal(result.total)
      setIds([])
    } catch {
    } finally {
      setLoading(false)
    }
  }, [queryParams, timeZone])
  useEffect(() => {
    void getList()
  }, [getList])
  function handleQuery({ dateRange, ...values }: RolePageQuery & { dateRange?: [Dayjs, Dayjs] }) {
    setQueryParams({
      ...values,
      beginTime: dateRange?.[0]?.format('YYYY-MM-DD'),
      endTime: dateRange?.[1]?.format('YYYY-MM-DD'),
      pageNum: 1,
      pageSize: queryParams.pageSize,
    })
  }
  async function handleEdit(id?: number | null) {
    if (id === null) return
    try {
      roleRef.resetFields()
      setRoleId(id)
      if (id !== undefined) {
        const [role, menus] = await Promise.all([getRole(id), roleMenuTreeselect(id)])
        roleRef.setFieldsValue({
          ...role.data,
          roleSort: Number(role.data.roleSort),
        })
        setMenuOptions(menus.menus ?? [])
        setMenuIds(menus.checkedKeys ?? [])
        setMenuLinked(Boolean(role.data.menuCheckStrictly))
      } else {
        const menus = await treeselect()
        setMenuOptions(menus.data)
        setMenuIds([])
        setMenuLinked(true)
        roleRef.setFieldsValue({ status: '0', roleSort: 0 })
      }
      setOpen(true)
    } catch {}
  }
  async function submitForm() {
    try {
      const values = await roleRef.validateFields()
      setSaving(true)
      const data = {
        ...values,
        roleId,
        menuIds: withParents(menuOptions, menuIds, menuLinked),
        menuCheckStrictly: menuLinked,
      }
      await (roleId !== undefined ? updateRole(data) : addRole(data))
      message.success(t('system:shared.savedSuccessfully'))
      setOpen(false)
      await getList()
    } catch {
    } finally {
      setSaving(false)
    }
  }
  async function handleDelete(values: readonly EntityId[]) {
    try {
      await confirm(t('system:role.deleteRolesWithIdsValue', { values }))
      await delRole(values)
      message.success(t('common:deleteSuccess'))
      await getList()
    } catch {}
  }
  async function handleStatusChange(row: RoleRow, checked: boolean) {
    if (row.roleId == null) return
    try {
      await confirm(
        t('system:role.valueRoleValue', {
          arg0: checked ? t('common:enable') : t('common:disable'),
          roleName: row.roleName,
        })
      )
      await changeRoleStatus(row.roleId, checked ? '0' : '1')
      message.success(t('common:updateSuccess'))
      await getList()
    } catch {}
  }
  async function handleDataScope(row: RoleRow) {
    if (row.roleId == null) return
    try {
      const [role, tree] = await Promise.all([getRole(row.roleId), deptTreeSelect(row.roleId)])
      setScopeRole(role.data)
      scopeRef.resetFields()
      scopeRef.setFieldsValue(role.data)
      setDeptOptions(tree.depts ?? [])
      setDeptIds(tree.checkedKeys ?? [])
      setDeptLinked(Boolean(role.data.deptCheckStrictly))
    } catch {}
  }
  async function submitDataScope() {
    try {
      const values = await scopeRef.validateFields()
      setSaving(true)
      await dataScope({
        ...scopeRole,
        ...values,
        deptIds: values.dataScope === '2' ? withParents(deptOptions, deptIds, deptLinked) : [],
        deptCheckStrictly: deptLinked,
      })
      message.success(t('common:updateSuccess'))
      setScopeRole(null)
      await getList()
    } catch {
    } finally {
      setSaving(false)
    }
  }
  const columns: TableColumnsType<RoleRow> = [
    { width: 120, title: t('system:shared.roleID'), dataIndex: 'roleId' },
    { width: 150, title: t('system:role.name'), dataIndex: 'roleName' },
    { width: 150, title: t('system:permission.code'), dataIndex: 'roleKey' },
    { width: 100, title: t('system:role.displayOrderLabel'), dataIndex: 'roleSort' },
    {
      width: 100,
      align: 'center',
      title: t('common:status'),
      dataIndex: 'status',
      render: (value, row) => (
        <Switch
          checked={value === '0'}
          disabled={row.roleId === 1 || !checkPermi(['system:role:edit'])}
          onChange={(checked) => handleStatusChange(row, checked)}
        />
      ),
    },
    {
      align: 'center',
      title: t('common:createdTime'),
      dataIndex: 'createTime',
      width: 208,
      className: 'management-time-cell',
      render: (value) => parseTime(value),
    },
    {
      className: 'ruoyi-actions-cell',
      align: 'center',
      title: t('common:actions'),
      width: 150,
      render: (_, row) =>
        row.roleId !== 1 && (
          <TableActions>
            <HasPermi value={['system:role:edit']}>
              <TableAction
                iconOnly
                symbol="Edit"
                onClick={() => handleEdit(row.roleId)}
              >
                {t('common:edit')}
              </TableAction>
            </HasPermi>
            <HasPermi value={['system:role:remove']}>
              <TableAction
                iconOnly
                symbol="Delete"
                onClick={() => row.roleId != null && handleDelete([row.roleId])}
              >
                {t('common:delete')}
              </TableAction>
            </HasPermi>
            <HasPermi value={['system:role:edit']}>
              <TableAction
                iconOnly
                symbol="CircleCheck"
                onClick={() => handleDataScope(row)}
              >
                {t('system:role.dataScope')}
              </TableAction>
              <TableAction
                iconOnly
                symbol="User"
                onClick={() => navigate(`/system/role-auth/user/${row.roleId}`)}
              >
                {t('layout:route.assignUsers')}
              </TableAction>
            </HasPermi>
          </TableActions>
        ),
    },
  ]
  return (
    <ManagementList
      filters={
        showSearch && (
          <Form
            form={queryRef}
            className="search-form"
            layout="inline"
            onFinish={handleQuery}
          >
            <Form.Item
              name="roleName"
              label={t('system:role.name')}
            >
              <Input
                style={{ width: 240 }}
                placeholder={t('system:role.enterRoleName')}
                allowClear
              />
            </Form.Item>
            <Form.Item
              name="roleKey"
              label={t('system:permission.code')}
            >
              <Input
                style={{ width: 240 }}
                placeholder={t('system:role.enterPermissionString')}
                allowClear
              />
            </Form.Item>
            <Form.Item
              name="status"
              label={t('common:status')}
            >
              <Select
                style={{ width: 240 }}
                placeholder={t('system:role.status')}
                allowClear
                options={sys_normal_disable}
              />
            </Form.Item>
            <Form.Item
              name="dateRange"
              label={t('common:createdTime')}
            >
              <DatePicker.RangePicker
                style={{ width: 308 }}
                placeholder={[t('common:startDate'), t('common:endDate')]}
              />
            </Form.Item>
            <Form.Item>
              <Space>
                <Button
                  icon={<SearchOutlined />}
                  htmlType="submit"
                  type="primary"
                >
                  {t('common:search')}
                </Button>
                <Button
                  icon={<ReloadOutlined />}
                  onClick={() => {
                    queryRef.resetFields()
                    handleQuery({})
                  }}
                >
                  {t('common:reset')}
                </Button>
              </Space>
            </Form.Item>
          </Form>
        )
      }
      actions={
        <>
          <HasPermi value={['system:role:add']}>
            <Button
              icon={<PlusOutlined />}
              className="ruoyi-plain-button"
              onClick={() => handleEdit()}
            >
              {t('common:add')}
            </Button>
          </HasPermi>
          <HasPermi value={['system:role:edit']}>
            <Button
              icon={<EditOutlined />}
              className="ruoyi-plain-button ruoyi-plain-button--success"
              type="default"
              disabled={ids.length !== 1}
              onClick={() => handleEdit(ids[0])}
            >
              {t('common:edit')}
            </Button>
          </HasPermi>
          <HasPermi value={['system:role:remove']}>
            <Button
              icon={<DeleteOutlined />}
              className="ruoyi-plain-button ruoyi-plain-button--danger"
              type="default"
              disabled={!ids.length}
              onClick={() => handleDelete(ids)}
            >
              {t('common:delete')}
            </Button>
          </HasPermi>
          <HasPermi value={['system:role:export']}>
            <Button
              icon={<DownloadOutlined />}
              className="ruoyi-plain-button ruoyi-plain-button--warning"
              type="default"
              onClick={() =>
                download(
                  '/system/role/export',
                  queryParams,
                  `${t('common:exportFiles.roles')}_${Date.now()}.xlsx`
                ).catch(() => {})
              }
            >
              {t('common:export')}
            </Button>
          </HasPermi>
          <RightToolbar
            showSearch={showSearch}
            onShowSearch={setShowSearch}
            onQuery={getList}
          />
        </>
      }
    >
      <Table
        rowKey="roleId"
        loading={loading}
        dataSource={roleList}
        columns={columns}
        pagination={false}
        scroll={{ x: 1150 }}
        rowSelection={{
          selectedRowKeys: ids,
          onChange: (_, rows) =>
            setIds(rows.flatMap((row) => (row.roleId == null ? [] : [row.roleId]))),
          getCheckboxProps: (row) => ({ disabled: row.roleId === 1 }),
        }}
      />
      <Pagination
        total={total}
        page={queryParams.pageNum}
        limit={queryParams.pageSize}
        onChange={(page) => setQueryParams({ ...queryParams, ...page })}
      />
      <Modal
        footer={renderDialogFooter}
        title={roleId !== undefined ? t('system:role.editRole') : t('system:role.addRole')}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={submitForm}
        confirmLoading={saving}
        width="500px"
        forceRender
      >
        <Form
          name="src-views-system-role-index-jsx-editor-18"
          className="ruoyi-dialog-form"
          colon={false}
          wrapperCol={{ flex: '1 1 0' }}
          labelCol={{ flex: '100px' }}
          form={roleRef}
          validateTrigger="onBlur"
          layout="horizontal"
        >
          <Form.Item
            name="roleName"
            label={t('system:role.name')}
            rules={[{ required: true, message: t('system:role.roleNameIsRequired') }]}
          >
            <Input placeholder={t('system:role.enterRoleName')} />
          </Form.Item>
          <Form.Item
            name="roleKey"
            label={
              <FormLabel
                label={t('system:permission.code')}
                help={t(
                  'system:role.rolePermissionDefinedInTheControllerEGRoleinterfaceauthdependencyAdmin'
                )}
              />
            }
            rules={[{ required: true, message: t('system:role.permissionStringIsRequired') }]}
          >
            <Input placeholder={t('system:role.enterPermissionString')} />
          </Form.Item>
          <Form.Item
            name="roleSort"
            label={t('system:role.order')}
            rules={[{ required: true, message: t('system:role.roleOrderIsRequired') }]}
          >
            <InputNumber
              min={0}
              precision={0}
            />
          </Form.Item>
          <Form.Item
            name="status"
            label={t('common:status')}
          >
            <Radio.Group options={sys_normal_disable} />
          </Form.Item>
          <Form.Item label={t('system:role.menuPermissions')}>
            <PermissionTree
              key={`${roleId}-${open}`}
              kind="menu"
              nodes={menuOptions}
              value={menuIds}
              onChange={setMenuIds}
              linked={menuLinked}
              onLinkedChange={setMenuLinked}
            />
          </Form.Item>
          <Form.Item
            name="remark"
            label={t('common:remark')}
          >
            <Input.TextArea
              placeholder={t('common:contentPlaceholder')}
              rows={2}
            />
          </Form.Item>
        </Form>
      </Modal>
      <Modal
        footer={renderDialogFooter}
        width="500px"
        title={t('system:role.assignDataScope')}
        open={!!scopeRole}
        onCancel={() => setScopeRole(null)}
        onOk={submitDataScope}
        confirmLoading={saving}
        forceRender
      >
        <Form
          name="src-views-system-role-index-jsx-editor-19"
          className="ruoyi-dialog-form"
          colon={false}
          wrapperCol={{ flex: '1 1 0' }}
          labelCol={{ flex: '80px' }}
          form={scopeRef}
          layout="horizontal"
        >
          <Form.Item
            name="roleName"
            label={t('system:role.name')}
          >
            <Input disabled />
          </Form.Item>
          <Form.Item
            name="roleKey"
            label={t('system:permission.code')}
          >
            <Input disabled />
          </Form.Item>
          <Form.Item
            name="dataScope"
            label={t('system:role.permissionScope')}
            rules={[{ required: true }]}
          >
            <Select
              options={dataScopeOptions}
              onChange={(value) => {
                if (value !== '2') setDeptIds([])
              }}
            />
          </Form.Item>
          {scopeValue === '2' && (
            <Form.Item label={t('system:role.dataScope')}>
              <PermissionTree
                key={scopeRole?.roleId}
                kind="dept"
                nodes={deptOptions}
                value={deptIds}
                onChange={setDeptIds}
                linked={deptLinked}
                onLinkedChange={setDeptLinked}
              />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </ManagementList>
  )
}
