import type { ClientSecretResponse } from '@/types/api/system/oauthClient.types'
import { useI18n } from '@/i18n/adapter'
import { t } from '@/i18n'
import '@/components/OAuthWorkspace/entities.css'
import { useEffect, useState } from 'react'
import { Alert, Button, Checkbox, Form, Input, Modal, Space } from 'antd'
import { message } from '@/plugins/modal'
import FieldLabel from '@/components/OAuthWorkspace/FieldLabel'

export default function SecretDialog({
  open,
  secret = {},
  onClose,
}: {
  open: boolean
  secret?: Partial<ClientSecretResponse>
  onClose: () => void
}) {
  useI18n()

  const [confirmed, setConfirmed] = useState(false)
  useEffect(() => {
    if (open) setConfirmed(false)
  }, [open])
  async function copy() {
    if (!secret.clientSecret) return
    try {
      await navigator.clipboard.writeText(secret.clientSecret)
      message.success(t('oauth:client.secretCopied'))
    } catch {
      message.error(t('oauth:client.theBrowserDeniedClipboardAccessCopyTheSecretManually'))
    }
  }
  return (
    <Modal
      className="oauth-dialog oauth-secret-dialog"
      title={t('oauth:client.saveTheApplicationSecret')}
      open={open}
      width="min(680px, calc(100vw - 48px))"
      mask={{ closable: false }}
      onCancel={onClose}
      footer={
        <Button
          type="primary"
          disabled={!confirmed}
          onClick={onClose}
        >
          {t('common:finish')}
        </Button>
      }
    >
      <Space
        orientation="vertical"
        style={{ width: '100%' }}
        size="middle"
      >
        <Alert
          type="warning"
          title={t('oauth:client.theApplicationSecretIsShownOnlyOnceStoreIt')}
        />
        <Form
          name="src-views-system-oauth-client-secret-jsx-editor-14"
          className="ruoyi-dialog-form"
          colon={false}
          wrapperCol={{ flex: '1 1 0' }}
          labelCol={{ flex: '160px' }}
          layout="horizontal"
        >
          <Form.Item
            label={
              <FieldLabel
                label={t('authCenter:appId')}
                help={t('oauth:client.theSystemGeneratedApplicationIdCopyItToConfigureThe')}
              />
            }
          >
            <Input
              readOnly
              value={secret.clientId || ''}
            />
          </Form.Item>
          <Form.Item
            label={
              <FieldLabel
                label={t('oauth:client.applicationSecret')}
                help={t('oauth:client.theApplicationSecretActsAsItsPasswordAndIsShown')}
              />
            }
          >
            <Space.Compact style={{ width: '100%' }}>
              <Input
                readOnly
                value={secret.clientSecret || ''}
              />
              <Button onClick={copy}>{t('common:copy')}</Button>
            </Space.Compact>
          </Form.Item>
        </Form>
        <Checkbox
          checked={confirmed}
          onChange={(event) => setConfirmed(event.target.checked)}
        >
          {t('oauth:client.iHaveStoredTheSecretSecurely')}
        </Checkbox>
      </Space>
    </Modal>
  )
}
