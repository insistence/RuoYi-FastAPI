import type { ComponentProps } from 'react'
import { ReloadOutlined } from '@ant-design/icons'
import SvgIcon from '@/components/SvgIcon'
import { Form, Input } from 'antd'
import { useI18n } from '@/i18n/adapter'

export function AccountPasswordInput(props: ComponentProps<typeof Input.Password>) {
  return (
    <Input.Password
      {...props}
      prefix={<SvgIcon iconClass="lock" />}
      iconRender={(visible) => (
        <span>
          <SvgIcon iconClass={visible ? 'eye' : 'eye-open'} />
        </span>
      )}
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
          prefix={<SvgIcon iconClass="validCode" />}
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
