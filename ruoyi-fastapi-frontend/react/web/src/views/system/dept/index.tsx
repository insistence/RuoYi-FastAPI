import ManagementList from '@/components/ManagementList'
import type { Dept as DeptRow, DeptQuery } from '@/types/api/system/dept.types'
import type { Key } from 'react'
import type { TableColumnsType } from 'antd'
import { useLocalizedFormErrors } from '@/i18n/form'
import { useI18n } from '@/i18n/adapter'
import { t } from '@/i18n'
import TableActions, { TableAction } from '@/components/TableActions'
import { renderDialogFooter } from '@/components/DialogFooter'
import { PlusOutlined, SearchOutlined, ReloadOutlined, CheckOutlined } from '@ant-design/icons'
import { useCallback, useEffect, useState } from 'react'
import {
  Button,
  Col,
  Form,
  Input,
  InputNumber,
  Modal,
  Radio,
  Row,
  Select,
  Space,
  TreeSelect,
} from 'antd'
import Table from '@/components/Table'
import {
  listDept,
  getDept,
  delDept,
  addDept,
  updateDept,
  updateDeptSort,
  listDeptExcludeChild,
} from '@/api/system/dept'
import { useDict } from '@/utils/dict'
import { handleTree, parseTime } from '@/utils/ruoyi'
import { checkPermi } from '@/utils/permission'
import { message, confirm } from '@/plugins/modal'
import HasPermi from '@/directive/permission/hasPermi'
import DictTag from '@/components/DictTag'
import RightToolbar from '@/components/RightToolbar'

type TreeRow = DeptRow & { deptId: number; children?: TreeRow[] }
function hasId(row: DeptRow): row is TreeRow {
  return row.deptId != null
}

export default function Dept() {
  useI18n()

  const { sys_normal_disable } = useDict('sys_normal_disable')
  const [queryRef] = Form.useForm<DeptQuery>(),
    [deptRef] = Form.useForm<DeptRow>()
  useLocalizedFormErrors(queryRef, deptRef)
  const [rows, setRows] = useState<TreeRow[]>([]),
    [orders, setOrders] = useState<Record<number, number>>({}),
    [expanded, setExpanded] = useState<readonly Key[]>([])
  const [deptOptions, setDeptOptions] = useState<TreeRow[]>([]),
    [deptId, setDeptId] = useState<number>(),
    [query, setQuery] = useState<DeptQuery>({})
  const [open, setOpen] = useState(false),
    [loading, setLoading] = useState(false),
    [saving, setSaving] = useState(false),
    [showSearch, setShowSearch] = useState(true)
  const getList = useCallback(async () => {
    setLoading(true)
    try {
      const result = await listDept(query)
      const departments = result.data.filter(hasId)
      setRows(departments)
      setOrders({})
      setExpanded(departments.map((row) => row.deptId))
    } catch {
    } finally {
      setLoading(false)
    }
  }, [query])
  useEffect(() => {
    void getList()
  }, [getList])
  async function handleAdd(parent?: TreeRow) {
    try {
      const result = await listDept()
      setDeptOptions(handleTree(result.data.filter(hasId), 'deptId'))
      setDeptId(undefined)
      deptRef.resetFields()
      deptRef.setFieldsValue({
        parentId: parent?.deptId,
        orderNum: 0,
        status: '0',
      })
      setOpen(true)
    } catch {}
  }
  async function handleUpdate(row: TreeRow) {
    try {
      const [options, result] = await Promise.all([
        listDeptExcludeChild(row.deptId),
        getDept(row.deptId),
      ])
      setDeptOptions(handleTree(options.data.filter(hasId), 'deptId'))
      setDeptId(row.deptId)
      deptRef.resetFields()
      deptRef.setFieldsValue(result.data)
      setOpen(true)
    } catch {}
  }
  async function handleDelete(row: TreeRow) {
    try {
      await confirm(t('system:dept.deleteTheItemNamedValue', { deptName: row.deptName }))
      await delDept(row.deptId)
      message.success(t('common:deleteSuccess'))
      await getList()
    } catch {}
  }
  async function submitForm() {
    try {
      const values = await deptRef.validateFields()
      setSaving(true)
      await (deptId !== undefined ? updateDept({ ...values, deptId }) : addDept(values))
      message.success(t('system:shared.savedSuccessfully'))
      setOpen(false)
      await getList()
    } catch {
    } finally {
      setSaving(false)
    }
  }
  async function handleSaveSort() {
    const changed = rows.filter(
      (row) =>
        orders[row.deptId] !== undefined && String(orders[row.deptId]) !== String(row.orderNum)
    )
    if (!changed.length) return message.warning(t('system:shared.noSortOrderChangesDetected'))
    try {
      await updateDeptSort({
        deptIds: changed.map((row) => row.deptId).join(','),
        orderNums: changed.map((row) => orders[row.deptId]).join(','),
      })
      message.success(t('system:shared.sortOrderSaved'))
      await getList()
    } catch {}
  }
  const columns: TableColumnsType<TreeRow> = [
    { title: t('system:dept.name'), dataIndex: 'deptName', width: 260 },
    {
      title: t('common:sort'),
      dataIndex: 'orderNum',
      width: 200,
      render: (value, row) => (
        <InputNumber
          min={0}
          precision={0}
          value={orders[row.deptId] ?? value}
          disabled={!checkPermi(['system:dept:edit'])}
          onChange={(value) => setOrders({ ...orders, [row.deptId]: value ?? 0 })}
        />
      ),
    },
    {
      width: 100,
      title: t('common:status'),
      dataIndex: 'status',
      render: (value) => (
        <DictTag
          options={sys_normal_disable}
          value={value}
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
      render: (_, row) => (
        <TableActions>
          <HasPermi value={['system:dept:edit']}>
            <TableAction
              symbol="Edit"
              onClick={() => handleUpdate(row)}
            >
              {t('common:edit')}
            </TableAction>
          </HasPermi>
          <HasPermi value={['system:dept:add']}>
            <TableAction
              symbol="Plus"
              onClick={() => handleAdd(row)}
            >
              {t('common:add')}
            </TableAction>
          </HasPermi>
          {row.parentId !== 0 && (
            <HasPermi value={['system:dept:remove']}>
              <TableAction
                symbol="Delete"
                onClick={() => handleDelete(row)}
              >
                {t('common:delete')}
              </TableAction>
            </HasPermi>
          )}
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
            onFinish={setQuery}
          >
            <Form.Item
              label={t('system:dept.name')}
              name="deptName"
            >
              <Input
                style={{ width: 200 }}
                placeholder={t('common:enterADepartmentName')}
                allowClear
              />
            </Form.Item>
            <Form.Item
              label={t('common:status')}
              name="status"
            >
              <Select
                style={{ width: 200 }}
                placeholder={t('system:dept.status')}
                allowClear
                options={sys_normal_disable}
              />
            </Form.Item>
            <Form.Item>
              <Space>
                <Button
                  icon={<SearchOutlined />}
                  type="primary"
                  htmlType="submit"
                >
                  {t('common:search')}
                </Button>
                <Button
                  icon={<ReloadOutlined />}
                  onClick={() => {
                    queryRef.resetFields()
                    setQuery({})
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
          <HasPermi value={['system:dept:add']}>
            <Button
              icon={<PlusOutlined />}
              className="ruoyi-plain-button"
              onClick={() => handleAdd()}
            >
              {t('common:add')}
            </Button>
          </HasPermi>
          <HasPermi value={['system:dept:edit']}>
            <Button
              icon={<CheckOutlined />}
              className="ruoyi-plain-button ruoyi-plain-button--warning"
              type="default"
              onClick={handleSaveSort}
            >
              {t('system:shared.saveSortOrder')}
            </Button>
          </HasPermi>
          <Button
            className="ruoyi-plain-button ruoyi-plain-button--info"
            type="default"
            onClick={() => setExpanded(expanded.length ? [] : rows.map((row) => row.deptId))}
          >
            {t('system:shared.expandCollapse')}
          </Button>
          <RightToolbar
            showSearch={showSearch}
            onShowSearch={setShowSearch}
            onQuery={getList}
          />
        </>
      }
    >
      <Table
        rowKey="deptId"
        loading={loading}
        columns={columns}
        dataSource={handleTree(
          rows.map((row) => ({ ...row })),
          'deptId'
        )}
        pagination={false}
        scroll={{ x: 900 }}
        expandable={{
          expandedRowKeys: expanded,
          onExpandedRowsChange: setExpanded,
        }}
      />
      <Modal
        footer={renderDialogFooter}
        title={
          deptId !== undefined ? t('system:dept.editDepartment') : t('system:dept.addDepartment')
        }
        open={open}
        onCancel={() => setOpen(false)}
        onOk={submitForm}
        confirmLoading={saving}
        forceRender
        width="600px"
      >
        <Form
          name="src-views-system-dept-index-jsx-editor-4"
          className="ruoyi-dialog-form"
          colon={false}
          wrapperCol={{ flex: '1 1 0' }}
          labelCol={{ flex: '80px' }}
          form={deptRef}
          validateTrigger="onBlur"
          layout="horizontal"
        >
          <Form.Item
            label={t('system:dept.parent')}
            name="parentId"
            rules={[{ required: true, message: t('system:dept.parentDepartmentIsRequired') }]}
          >
            <TreeSelect
              placeholder={t('system:dept.selectParentDepartment')}
              treeData={[
                { deptId: 0, deptName: t('system:dept.rootDepartment'), children: deptOptions },
              ]}
              fieldNames={{
                value: 'deptId',
                label: 'deptName',
                children: 'children',
              }}
              treeDefaultExpandAll
              showSearch={{ treeNodeFilterProp: 'deptName' }}
            />
          </Form.Item>
          <Row gutter={20}>
            <Col
              xs={24}
              sm={12}
            >
              <Form.Item
                name="deptName"
                label={t('system:dept.name')}
                rules={[{ required: true, message: t('system:dept.departmentNameIsRequired') }]}
              >
                <Input
                  placeholder={t('common:enterADepartmentName')}
                  maxLength={30}
                />
              </Form.Item>
            </Col>
            <Col
              xs={24}
              sm={12}
            >
              <Form.Item
                name="orderNum"
                label={t('system:dept.order')}
                rules={[{ required: true, message: t('system:dept.displayOrderIsRequired') }]}
              >
                <InputNumber
                  min={0}
                  precision={0}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="leader"
                label={t('system:dept.leader')}
              >
                <Input
                  placeholder={t('system:dept.enterManagerName')}
                  maxLength={20}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="phone"
                label={t('system:dept.phone')}
                rules={[{ pattern: /^1[3-9]\d{9}$/, message: t('system:user.phoneInvalid') }]}
              >
                <Input
                  placeholder={t('system:dept.enterContactNumber')}
                  maxLength={11}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="email"
                label={t('system:user.email')}
                validateTrigger={['onBlur', 'onChange']}
                rules={[{ type: 'email', message: t('system:user.enterAValidEmailAddress') }]}
              >
                <Input
                  placeholder={t('system:user.emailPlaceholder')}
                  maxLength={50}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="status"
                label={t('system:dept.status')}
              >
                <Radio.Group options={sys_normal_disable} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </ManagementList>
  )
}
