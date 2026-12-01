import type { UploadFile } from 'antd'
import { useI18n } from '@/i18n/adapter'
import { t } from '@/i18n'
import { renderDialogFooter } from '@/components/DialogFooter'
import { useEffect, useState } from 'react'
import { Alert, Button, Checkbox, Modal, Upload } from 'antd'
import { InboxOutlined } from '@ant-design/icons'
import request, { download } from '@/utils/request'
import { message } from '@/plugins/modal'
export default function ExcelImportDialog({
  open,
  onClose,
  onSuccess,
  title = t('common:import'),
  width = '400px',
  action,
  templateAction,
  templateFileName = 'template',
  updateSupportLabel = t('components:excelImport.updateExistingRecords'),
}: {
  open: boolean
  onClose: () => void
  onSuccess?: () => void
  title?: string
  action: string
  templateAction?: string
  templateFileName?: string
  updateSupportLabel?: string
  width?: number | string
}) {
  useI18n()

  const [files, setFiles] = useState<UploadFile[]>([]),
    [updateSupport, setUpdateSupport] = useState(false),
    [loading, setLoading] = useState(false),
    [result, setResult] = useState('')
  useEffect(() => {
    if (open) {
      setFiles([])
      setUpdateSupport(false)
      setResult('')
    }
  }, [open])
  async function submit() {
    const file = files[0]?.originFileObj || (files[0] instanceof File ? files[0] : undefined)
    if (!file || !/\.xlsx?$/i.test(file.name))
      return message.error(t('components:excelImport.chooseAnXlsOrXlsxFile'))
    setLoading(true)
    try {
      const data = new FormData()
      data.append('file', file)
      const response = await request<{ msg?: string }>({
        url: action,
        method: 'post',
        params: { updateSupport },
        data,
        headers: { 'Content-Type': 'multipart/form-data', repeatSubmit: false },
      })
      setResult(String(response.msg || t('common:importCompleted')))
      onSuccess?.()
    } catch {
    } finally {
      setLoading(false)
    }
  }
  return (
    <Modal
      footer={renderDialogFooter}
      width={width}
      title={title}
      open={open}
      onCancel={loading ? undefined : onClose}
      onOk={result ? onClose : submit}
      okText={result ? t('layout:search.close') : t('components:excelImport.startImport')}
      confirmLoading={loading}
      cancelButtonProps={{ disabled: loading }}
    >
      {result ? (
        <Alert
          type="success"
          title={t('components:excelImport.importResults')}
          description={
            <pre
              style={{
                whiteSpace: 'pre-wrap',
                maxHeight: '60vh',
                overflow: 'auto',
              }}
            >
              {result}
            </pre>
          }
        />
      ) : (
        <>
          <Upload.Dragger
            accept=".xls,.xlsx"
            maxCount={1}
            fileList={files}
            disabled={loading}
            beforeUpload={() => false}
            onChange={({ fileList }) => setFiles(fileList)}
          >
            <p>
              <InboxOutlined style={{ fontSize: 40 }} />
            </p>
            <p>{t('components:excelImport.dragAFileHereOrClickToUpload')}</p>
            <p>{t('components:excelImport.onlyXlsAndXlsxFilesAreSupported')}</p>
          </Upload.Dragger>
          <p>
            <Checkbox
              checked={updateSupport}
              onChange={(event) => setUpdateSupport(event.target.checked)}
            >
              {updateSupportLabel}
            </Checkbox>
          </p>
          {templateAction && (
            <Button
              type="link"
              onClick={() =>
                download(templateAction, {}, `${templateFileName}_${Date.now()}.xlsx`).catch(
                  () => {}
                )
              }
            >
              {t('components:excelImport.downloadTemplate')}
            </Button>
          )}
        </>
      )}
    </Modal>
  )
}
