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

function CaptchaInput({ children, ...inputProps }: ComponentProps<typeof Input>) {
  return (
    <div className="captcha-row">
      <Input
        {...inputProps}
        prefix={<SvgIcon iconClass="validCode" />}
        maxLength={8}
        autoComplete="off"
      />
      {children}
    </div>
  )
}

export function AccountCaptcha({
  image,
  onRefresh,
  disabled,
}: {
  image?: string
  onRefresh: () => void
  disabled?: boolean
}) {
  const { t } = useI18n()
  const requiredMessage = t('auth:login.codeRequired')
  return (
    <Form.Item
      name="code"
      label={t('auth:login.code')}
      rules={[{ required: true, message: requiredMessage }]}
    >
      <CaptchaInput placeholder={requiredMessage}>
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
      </CaptchaInput>
    </Form.Item>
  )
}
