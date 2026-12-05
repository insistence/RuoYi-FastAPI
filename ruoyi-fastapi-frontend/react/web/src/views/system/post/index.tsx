import ManagementList from '@/components/ManagementList'
import type { Post as PostRow, PostPageQuery } from '@/types/api/system/post.types'
import type { EntityId, PageQuery } from '@/types/api/contracts'
import type { TableColumnsType } from 'antd'
import type { Dayjs } from 'dayjs'
import { useLocalizedFormErrors } from '@/i18n/form'
import { useI18n } from '@/i18n/adapter'
import { t } from '@/i18n'
import TableActions, { TableAction } from '@/components/TableActions'
import { renderDialogFooter } from '@/components/DialogFooter'
import { ReloadOutlined } from '@ant-design/icons'
import { useCallback, useEffect, useState } from 'react'
import { Button, Form, Input, InputNumber, Modal, Radio, Select, Space } from 'antd'
import Table from '@/components/Table'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  DownloadOutlined,
  SearchOutlined,
} from '@ant-design/icons'
import { listPost, addPost, delPost, getPost, updatePost } from '@/api/system/post'
import { useDict } from '@/utils/dict'
import { parseTime } from '@/utils/ruoyi'
import { download } from '@/utils/request'
import { message, confirm } from '@/plugins/modal'
import HasPermi from '@/directive/permission/hasPermi'
import DictTag from '@/components/DictTag'
import Pagination from '@/components/Pagination'
import RightToolbar from '@/components/RightToolbar'

export default function Post() {
  useI18n()

  const { sys_normal_disable } = useDict('sys_normal_disable')
  const [queryRef] = Form.useForm<PostPageQuery & { dateRange?: [Dayjs, Dayjs] }>(),
    [postRef] = Form.useForm<PostRow>()
  useLocalizedFormErrors(queryRef, postRef)
  const [postList, setPostList] = useState<PostRow[]>([]),
    [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false),
    [saving, setSaving] = useState(false)
  const [showSearch, setShowSearch] = useState(true),
    [ids, setIds] = useState<number[]>([])
  const [queryParams, setQueryParams] = useState<PostPageQuery & Required<PageQuery>>({
    pageNum: 1,
    pageSize: 10,
  })
  const [open, setOpen] = useState(false),
    [postId, setPostId] = useState<number>()
  const getList = useCallback(async () => {
    setLoading(true)
    try {
      const response = await listPost(queryParams)
      setPostList(response.rows)
      setTotal(response.total)
      setIds([])
    } catch {
    } finally {
      setLoading(false)
    }
  }, [queryParams])
  useEffect(() => {
    void getList()
  }, [getList])
  function handleQuery(values: PostPageQuery) {
    setQueryParams({ ...values, pageNum: 1, pageSize: queryParams.pageSize })
  }
  function handleAdd() {
    setPostId(undefined)
    postRef.resetFields()
    postRef.setFieldsValue({ postSort: 0, status: '0' })
    setOpen(true)
  }
  async function handleUpdate(id?: number | null) {
    if (id == null) return
    try {
      const result = await getPost(id)
      setPostId(id)
      postRef.resetFields()
      postRef.setFieldsValue(result.data)
      setOpen(true)
    } catch {}
  }
  async function handleDelete(values: readonly EntityId[]) {
    try {
      await confirm(t('system:post.deletePositionsWithIdsValue', { values }))
      await delPost(values)
      message.success(t('common:deleteSuccess'))
      await getList()
    } catch {}
  }
  async function submitForm() {
    try {
      const values = await postRef.validateFields()
      setSaving(true)
      await (postId !== undefined ? updatePost({ ...values, postId }) : addPost(values))
      message.success(postId !== undefined ? t('common:updateSuccess') : t('common:addSuccess'))
      setOpen(false)
      await getList()
    } catch {
    } finally {
      setSaving(false)
    }
  }
  const columns: TableColumnsType<PostRow> = [
    { align: 'center', title: t('system:post.postID'), dataIndex: 'postId' },
    { align: 'center', title: t('system:post.code'), dataIndex: 'postCode' },
    { align: 'center', title: t('system:post.name'), dataIndex: 'postName' },
    { align: 'center', title: t('system:post.order'), dataIndex: 'postSort' },
    {
      align: 'center',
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
      key: 'action',
      width: 180,
      render: (_, row) => (
        <TableActions>
          <HasPermi value={['system:post:edit']}>
            <TableAction
              symbol="Edit"
              onClick={() => handleUpdate(row.postId)}
            >
              {t('common:edit')}
            </TableAction>
          </HasPermi>
          <HasPermi value={['system:post:remove']}>
            <TableAction
              symbol="Delete"
              onClick={() => row.postId != null && handleDelete([row.postId])}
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
            layout="inline"
            className="search-form"
            onFinish={handleQuery}
          >
            <Form.Item
              label={t('system:post.code')}
              name="postCode"
            >
              <Input
                style={{ width: 200 }}
                placeholder={t('system:post.enterPostCode')}
                allowClear
              />
            </Form.Item>
            <Form.Item
              label={t('system:post.name')}
              name="postName"
            >
              <Input
                style={{ width: 200 }}
                placeholder={t('system:post.enterPostName')}
                allowClear
              />
            </Form.Item>
            <Form.Item
              label={t('common:status')}
              name="status"
            >
              <Select
                style={{ width: 200 }}
                placeholder={t('system:post.status')}
                allowClear
                options={sys_normal_disable}
              />
            </Form.Item>
            <Form.Item>
              <Space>
                <Button
                  type="primary"
                  htmlType="submit"
                  icon={<SearchOutlined />}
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
          <HasPermi value={['system:post:add']}>
            <Button
              className="ruoyi-plain-button"
              icon={<PlusOutlined />}
              onClick={handleAdd}
            >
              {t('common:add')}
            </Button>
          </HasPermi>
          <HasPermi value={['system:post:edit']}>
            <Button
              className="ruoyi-plain-button ruoyi-plain-button--success"
              type="default"
              icon={<EditOutlined />}
              disabled={ids.length !== 1}
              onClick={() => handleUpdate(ids[0])}
            >
              {t('common:edit')}
            </Button>
          </HasPermi>
          <HasPermi value={['system:post:remove']}>
            <Button
              className="ruoyi-plain-button ruoyi-plain-button--danger"
              type="default"
              icon={<DeleteOutlined />}
              disabled={!ids.length}
              onClick={() => handleDelete(ids)}
            >
              {t('common:delete')}
            </Button>
          </HasPermi>
          <HasPermi value={['system:post:export']}>
            <Button
              className="ruoyi-plain-button ruoyi-plain-button--warning"
              type="default"
              icon={<DownloadOutlined />}
              onClick={() =>
                download(
                  '/system/post/export',
                  queryParams,
                  `${t('common:exportFiles.posts')}_${Date.now()}.xlsx`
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
        rowKey="postId"
        loading={loading}
        dataSource={postList}
        columns={columns}
        pagination={false}
        scroll={{ x: 900 }}
        rowSelection={{
          selectedRowKeys: ids,
          onChange: (_, rows) =>
            setIds(rows.flatMap((row) => (row.postId == null ? [] : [row.postId]))),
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
        width="500px"
        open={open}
        title={postId !== undefined ? t('system:post.editPost') : t('system:post.addPost')}
        onCancel={() => setOpen(false)}
        onOk={submitForm}
        confirmLoading={saving}
        forceRender
      >
        <Form
          name="src-views-system-post-index-jsx-editor-17"
          className="ruoyi-dialog-form"
          colon={false}
          wrapperCol={{ flex: '1 1 0' }}
          labelCol={{ flex: '80px' }}
          form={postRef}
          validateTrigger="onBlur"
          layout="horizontal"
        >
          <Form.Item
            label={t('system:post.name')}
            name="postName"
            rules={[{ required: true, message: t('system:post.postNameIsRequired') }]}
          >
            <Input
              placeholder={t('system:post.enterPostName')}
              maxLength={50}
            />
          </Form.Item>
          <Form.Item
            label={t('system:post.code')}
            name="postCode"
            rules={[{ required: true, message: t('system:post.postCodeIsRequired') }]}
          >
            <Input
              placeholder={t('system:post.enterCodeName')}
              maxLength={64}
            />
          </Form.Item>
          <Form.Item
            label={t('system:post.postOrderLabel')}
            name="postSort"
            rules={[{ required: true, message: t('system:post.postOrderIsRequired') }]}
          >
            <InputNumber
              min={0}
              precision={0}
            />
          </Form.Item>
          <Form.Item
            label={t('common:status')}
            name="status"
          >
            <Radio.Group options={sys_normal_disable} />
          </Form.Item>
          <Form.Item
            label={t('common:remark')}
            name="remark"
          >
            <Input.TextArea
              placeholder={t('common:contentPlaceholder')}
              rows={2}
            />
          </Form.Item>
        </Form>
      </Modal>
    </ManagementList>
  )
}
