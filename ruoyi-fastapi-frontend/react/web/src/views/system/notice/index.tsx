import ManagementList from '@/components/ManagementList'
import type { Notice as NoticeRow, NoticePageQuery } from '@/types/api/system/notice.types'
import type { EntityId, PageQuery } from '@/types/api/contracts'
import type { TableColumnsType } from 'antd'
import type { Dayjs } from 'dayjs'
import { useLocalizedFormErrors } from '@/i18n/form'
import { useI18n } from '@/i18n/adapter'
import { t } from '@/i18n'
import TableActions, { TableAction } from '@/components/TableActions'
import { renderDialogFooter } from '@/components/DialogFooter'
import {
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  ReloadOutlined,
  PlusOutlined,
} from '@ant-design/icons'
import { useCallback, useEffect, useState } from 'react'
import { Button, Col, Form, Input, Modal, Radio, Row, Select, Space } from 'antd'
import Table from '@/components/Table'
import { listNotice, getNotice, delNotice, addNotice, updateNotice } from '@/api/system/notice'
import { useDict } from '@/utils/dict'
import { parseTime } from '@/utils/ruoyi'
import { message, confirm } from '@/plugins/modal'
import HasPermi from '@/directive/permission/hasPermi'
import DictTag from '@/components/DictTag'
import Pagination from '@/components/Pagination'
import RightToolbar from '@/components/RightToolbar'
import Editor from '@/components/Editor'
import NoticeDetailView from '@/layout/components/HeaderNotice/DetailView'
import ReadUsers from './ReadUsers'
export default function Notice() {
  useI18n()

  const { sys_notice_status, sys_notice_type } = useDict('sys_notice_status', 'sys_notice_type')
  const [queryRef] = Form.useForm<NoticePageQuery & { dateRange?: [Dayjs, Dayjs] }>(),
    [noticeRef] = Form.useForm<NoticeRow>()
  useLocalizedFormErrors(queryRef, noticeRef)
  const [noticeList, setNoticeList] = useState<NoticeRow[]>([]),
    [total, setTotal] = useState(0),
    [ids, setIds] = useState<number[]>([]),
    [queryParams, setQueryParams] = useState<NoticePageQuery & Required<PageQuery>>({
      pageNum: 1,
      pageSize: 10,
    })
  const [loading, setLoading] = useState(false),
    [saving, setSaving] = useState(false),
    [showSearch, setShowSearch] = useState(true),
    [open, setOpen] = useState(false),
    [noticeId, setNoticeId] = useState<number>(),
    [detailId, setDetailId] = useState<number | null>(null),
    [readRow, setReadRow] = useState<NoticeRow | null>(null)
  const getList = useCallback(async () => {
    setLoading(true)
    try {
      const result = await listNotice(queryParams)
      setNoticeList(result.rows)
      setTotal(result.total)
      setIds([])
    } catch {
    } finally {
      setLoading(false)
    }
  }, [queryParams])
  useEffect(() => {
    void getList()
  }, [getList])
  async function handleEdit(id?: number | null) {
    if (id === null) return
    noticeRef.resetFields()
    setNoticeId(id)
    if (id !== undefined) {
      try {
        const result = await getNotice(id)
        noticeRef.setFieldsValue(result.data)
      } catch {
        return
      }
    } else noticeRef.setFieldsValue({ status: '0', noticeContent: '' })
    setOpen(true)
  }
  async function submitForm() {
    try {
      const values = await noticeRef.validateFields()
      setSaving(true)
      await (noticeId !== undefined ? updateNotice({ ...values, noticeId }) : addNotice(values))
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
      await confirm(t('system:notice.deleteAnnouncementsWithIdsValue', { values }))
      await delNotice(values)
      message.success(t('common:deleteSuccess'))
      await getList()
    } catch {}
  }
  const columns: TableColumnsType<NoticeRow> = [
    { width: 100, align: 'center', title: t('common:index'), dataIndex: 'noticeId' },
    {
      align: 'center',
      title: t('system:notice.titleLabel'),
      dataIndex: 'noticeTitle',
      render: (value, row) => (
        <Button
          type="link"
          onClick={() => setDetailId(row.noticeId ?? null)}
        >
          {value}
        </Button>
      ),
    },
    {
      width: 100,
      align: 'center',
      title: t('system:notice.type'),
      dataIndex: 'noticeType',
      render: (value) => (
        <DictTag
          options={sys_notice_type}
          value={value}
        />
      ),
    },
    {
      width: 100,
      align: 'center',
      title: t('common:status'),
      dataIndex: 'status',
      render: (value) => (
        <DictTag
          options={sys_notice_status}
          value={value}
        />
      ),
    },
    { width: 100, align: 'center', title: t('system:shared.createdBy'), dataIndex: 'createBy' },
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
      width: 250,
      render: (_, row) => (
        <TableActions>
          <HasPermi value={['system:notice:query']}>
            <TableAction
              symbol="User"
              onClick={() => setReadRow(row)}
            >
              {t('system:notice.readersLabel')}
            </TableAction>
          </HasPermi>
          <HasPermi value={['system:notice:edit']}>
            <TableAction
              symbol="Edit"
              onClick={() => handleEdit(row.noticeId)}
            >
              {t('common:edit')}
            </TableAction>
          </HasPermi>
          <HasPermi value={['system:notice:remove']}>
            <TableAction
              symbol="Delete"
              onClick={() => row.noticeId != null && handleDelete([row.noticeId])}
            >
              {t('common:delete')}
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
            onFinish={(values) =>
              setQueryParams({
                ...values,
                pageNum: 1,
                pageSize: queryParams.pageSize,
              })
            }
          >
            <Form.Item
              label={t('system:notice.titleLabel')}
              name="noticeTitle"
            >
              <Input
                style={{ width: 200 }}
                placeholder={t('system:notice.enterAnnouncementTitle')}
                allowClear
              />
            </Form.Item>
            <Form.Item
              label={t('monitor:log.operator')}
              name="createBy"
            >
              <Input
                style={{ width: 200 }}
                placeholder={t('system:notice.enterOperatorName')}
                allowClear
              />
            </Form.Item>
            <Form.Item
              label={t('common:type')}
              name="noticeType"
            >
              <Select
                style={{ width: 200 }}
                placeholder={t('system:notice.type')}
                allowClear
                options={sys_notice_type}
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
                    setQueryParams({ pageNum: 1, pageSize: queryParams.pageSize })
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
          <HasPermi value={['system:notice:add']}>
            <Button
              icon={<PlusOutlined />}
              className="ruoyi-plain-button"
              onClick={() => handleEdit()}
            >
              {t('common:add')}
            </Button>
          </HasPermi>
          <HasPermi value={['system:notice:edit']}>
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
          <HasPermi value={['system:notice:remove']}>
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
          <RightToolbar
            showSearch={showSearch}
            onShowSearch={setShowSearch}
            onQuery={getList}
          />
        </>
      }
    >
      <Table
        rowKey="noticeId"
        loading={loading}
        dataSource={noticeList}
        columns={columns}
        pagination={false}
        scroll={{ x: 1100 }}
        rowSelection={{
          selectedRowKeys: ids,
          onChange: (_, rows) =>
            setIds(rows.flatMap((row) => (row.noticeId == null ? [] : [row.noticeId]))),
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
        title={
          noticeId !== undefined
            ? t('system:notice.editAnnouncement')
            : t('system:notice.addAnnouncement')
        }
        open={open}
        onCancel={() => setOpen(false)}
        onOk={submitForm}
        confirmLoading={saving}
        width="780px"
        forceRender
      >
        <Form
          name="src-views-system-notice-index-jsx-editor-12"
          className="ruoyi-dialog-form"
          colon={false}
          wrapperCol={{ flex: '1 1 0' }}
          labelCol={{ flex: '80px' }}
          form={noticeRef}
          validateTrigger="onBlur"
          layout="horizontal"
        >
          <Row gutter={20}>
            <Col
              xs={24}
              sm={12}
            >
              <Form.Item
                name="noticeTitle"
                label={t('system:notice.titleLabel')}
                rules={[
                  { required: true, message: t('system:notice.announcementTitleIsRequired') },
                ]}
              >
                <Input
                  placeholder={t('system:notice.enterAnnouncementTitle')}
                  maxLength={50}
                />
              </Form.Item>
            </Col>
            <Col
              xs={24}
              sm={12}
            >
              <Form.Item
                name="noticeType"
                label={t('system:notice.type')}
                validateTrigger="onChange"
                rules={[{ required: true, message: t('system:notice.announcementTypeIsRequired') }]}
              >
                <Select
                  placeholder={t('common:selectPlaceholder')}
                  options={sys_notice_type}
                />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            name="status"
            label={t('common:status')}
          >
            <Radio.Group options={sys_notice_status} />
          </Form.Item>
          <Form.Item
            name="noticeContent"
            label={t('common:content')}
          >
            <Editor />
          </Form.Item>
        </Form>
      </Modal>
      <NoticeDetailView
        noticeId={detailId}
        onClose={() => setDetailId(null)}
      />
      <ReadUsers
        row={readRow}
        onClose={() => setReadRow(null)}
      />
    </ManagementList>
  )
}
