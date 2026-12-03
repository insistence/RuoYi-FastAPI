import type { ComponentProps } from 'react'
import {
  EyeInvisibleOutlined,
  EyeOutlined,
  LockOutlined,
  ReloadOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons'
import { Form, Input } from 'antd'
import { useI18n } from '@/i18n/adapter'

export function AccountPasswordInput(props: ComponentProps<typeof Input.Password>) {
  return (
    <Input.Password
      {...props}
      prefix={<LockOutlined aria-hidden="true" />}
      iconRender={(visible) => (visible ? <EyeInvisibleOutlined /> : <EyeOutlined />)}
    />
  )
}

export function AccountCaptcha({
  image,
  onRefresh,
  disabled = false,
}: {
  image?: string
  onRefresh: () => void
  disabled?: boolean
}) {
  const { t } = useI18n()
  return (
    <div className="captcha-row">
      <Form.Item
        name="code"
        label={t('auth:login.code')}
        rules={[{ required: true, message: t('auth:login.codeRequired') }]}
      >
        <Input
          prefix={<SafetyCertificateOutlined aria-hidden="true" />}
          placeholder={t('auth:login.codeRequired')}
          maxLength={8}
          autoComplete="off"
        />
      </Form.Item>
      <button
        type="button"
        aria-label={t('auth:refreshVerificationCode')}
        disabled={disabled}
        onClick={onRefresh}
      >
        {image ? (
          <img
            alt=""
            src={`data:image/gif;base64,${image}`}
          />
        ) : (
          <ReloadOutlined />
        )}
      </button>
    </div>
  )
}
