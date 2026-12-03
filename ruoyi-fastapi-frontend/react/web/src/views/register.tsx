import type { CaptchaChallenge, UserRegister } from '@/types/api/login.types'
import { useLocalizedFormErrors } from '@/i18n/form'
import { useI18n } from '@/i18n/adapter'
import AccountEntry from '@/components/AccountEntry'
import { AccountCaptcha, AccountPasswordInput } from '@/components/AccountEntry/fields'
import { useEffect, useState } from 'react'
import { Alert, Button, Form, Input } from 'antd'
import { UserOutlined } from '@ant-design/icons'
import { Link, useNavigate } from 'react-router-dom'
import { getCodeImg, register } from '@/api/login'
import { usePasswordRule } from '@/utils/passwordRule'
import { message } from '@/plugins/modal'

function feedbackSpace(...messages: string[]) {
  return (
    <span
      className="register-feedback-space"
      aria-hidden="true"
    >
      {messages.map((text) => (
        <span key={text}>{text}</span>
      ))}
    </span>
  )
}

export default function Register() {
  const { t } = useI18n()
  const { registerPwdValidator } = usePasswordRule()
  const [form] = Form.useForm<UserRegister>()
  useLocalizedFormErrors(form)
  const [captcha, setCaptcha] = useState<CaptchaChallenge | null>(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const usernameRules = [
    { required: true, message: t('auth:login.usernameRequired') },
    { min: 2, max: 20, message: t('auth:usernameMustBeBetween2And20Characters') },
  ]
  const confirmRequired = t('auth:register.confirmRequired')
  const passwordMismatch = t('auth:register.passwordMismatch')

  async function getCode() {
    const challenge = await getCodeImg().catch(() => undefined)
    if (!challenge) return
    setCaptcha(challenge)
    form.setFieldValue('code', '')
  }
  useEffect(() => {
    void getCode()
  }, [])

  function validateConfirmation() {
    if (form.getFieldValue('confirmPassword')) {
      void form.validateFields(['confirmPassword']).catch(() => {})
    }
  }

  async function handleRegister(values: UserRegister) {
    if (!captcha?.registerEnabled || loading) return
    setLoading(true)
    try {
      await register({ ...values, uuid: captcha.uuid })
    } catch {
      void getCode()
      return
    } finally {
      setLoading(false)
    }
    message.success(t('auth:accountValueCreatedSuccessfully', { username: values.username }))
    navigate('/login')
  }
  return (
    <AccountEntry
      heading={t('auth:register.heading')}
      description={t('auth:register.description')}
    >
      {captcha && !captcha.registerEnabled && (
        <Alert
          type="info"
          title={t('auth:registrationIsCurrentlyUnavailable')}
        />
      )}
      <Form
        className="register-form"
        form={form}
        layout="vertical"
        requiredMark={false}
        onFinish={handleRegister}
        disabled={!captcha?.registerEnabled}
      >
        <Form.Item
          label={t('auth:login.username')}
          name="username"
          validateTrigger="onBlur"
          validateFirst
          rules={usernameRules}
          extra={feedbackSpace(...usernameRules.map((rule) => rule.message))}
        >
          <Input
            prefix={<UserOutlined aria-hidden="true" />}
            placeholder={t('auth:login.usernamePlaceholder')}
            autoComplete="username"
          />
        </Form.Item>
        <Form.Item
          label={t('auth:login.password')}
          name="password"
          validateTrigger="onBlur"
          validateFirst
          rules={registerPwdValidator}
          extra={feedbackSpace(...registerPwdValidator.map((rule) => rule.message))}
        >
          <AccountPasswordInput
            placeholder={t('auth:login.passwordPlaceholder')}
            onBlur={validateConfirmation}
            autoComplete="new-password"
          />
        </Form.Item>
        <Form.Item
          label={t('auth:register.confirmPassword')}
          name="confirmPassword"
          validateTrigger="onBlur"
          validateFirst
          rules={[
            { required: true, message: confirmRequired },
            ({ getFieldValue }) => ({
              validator: (_, value) =>
                value === getFieldValue('password')
                  ? Promise.resolve()
                  : Promise.reject(new Error(passwordMismatch)),
            }),
          ]}
          extra={feedbackSpace(confirmRequired, passwordMismatch)}
        >
          <AccountPasswordInput
            placeholder={confirmRequired}
            autoComplete="new-password"
          />
        </Form.Item>
        {captcha?.captchaEnabled !== false && (
          <AccountCaptcha
            image={captcha?.img}
            disabled={captcha?.registerEnabled === false}
            onRefresh={getCode}
          />
        )}
        <Form.Item className="login-submit">
          <Button
            autoInsertSpace={false}
            type="primary"
            block
            htmlType="submit"
            loading={loading}
          >
            {t('layout:routes.register')}
          </Button>
          <div className="login-link">
            <Link to="/login">{t('auth:register.signIn')}</Link>
          </div>
        </Form.Item>
      </Form>
    </AccountEntry>
  )
}
