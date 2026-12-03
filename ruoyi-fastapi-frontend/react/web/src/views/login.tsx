import type { CaptchaChallenge } from '@/types/api/login.types'
import { useLocalizedFormErrors } from '@/i18n/form'
import { useI18n } from '@/i18n/adapter'
import AccountEntry from '@/components/AccountEntry'
import { useEffect, useState } from 'react'
import { Button, Checkbox, Form, Input } from 'antd'
import {
  EyeInvisibleOutlined,
  EyeOutlined,
  LockOutlined,
  ReloadOutlined,
  SafetyCertificateOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import Cookies from 'js-cookie'
import { getCodeImg } from '@/api/login'
import { message } from '@/plugins/modal'
import { getErrorMessage } from '@/utils/error'
import { encrypt, decrypt } from '@/utils/jsencrypt'
import useUserStore from '@/store/modules/user'
import { getLoginRedirect } from '@/utils/router'

interface LoginForm {
  username: string
  password: string
  code?: string
  rememberMe?: boolean
}

export default function Login() {
  const { t } = useI18n()
  const [form] = Form.useForm<LoginForm>()
  useLocalizedFormErrors(form)
  const [captcha, setCaptcha] = useState<Partial<CaptchaChallenge>>({
    captchaEnabled: true,
    registerEnabled: false,
  })
  const [loading, setLoading] = useState(false)
  const savedPassword = Cookies.get('password')
  const navigate = useNavigate()
  const [params] = useSearchParams()
  async function getCode() {
    // The request interceptor displays failures without displacing the form.
    const challenge = await getCodeImg().catch(() => undefined)
    if (!challenge) return
    setCaptcha(challenge)
    form.setFieldValue('code', '')
  }
  useEffect(() => {
    void getCode()
  }, [])
  async function handleLogin(values: LoginForm) {
    setLoading(true)
    try {
      await useUserStore.getState().login({ ...values, uuid: captcha.uuid })
    } catch {
      if (captcha.captchaEnabled !== false) void getCode()
      return
    } finally {
      setLoading(false)
    }
    try {
      if (values.rememberMe) {
        Cookies.set('username', values.username, { expires: 30 })
        const encrypted = encrypt(values.password)
        if (encrypted) Cookies.set('password', encrypted, { expires: 30 })
        else Cookies.remove('password')
        Cookies.set('rememberMe', 'true', { expires: 30 })
      } else {
        ;['username', 'password', 'rememberMe'].forEach((key) => Cookies.remove(key))
      }
      navigate(getLoginRedirect(params.get('redirect')), {
        replace: true,
      })
    } catch (error) {
      message.error(getErrorMessage(error) || t('common:requestFailed'))
    }
  }
  return (
    <AccountEntry
      login
      heading={t('auth:login.heading')}
      description={t('auth:login.description')}
    >
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        initialValues={{
          username: Cookies.get('username') || '',
          password: savedPassword ? decrypt(savedPassword) || '' : '',
          rememberMe: Cookies.get('rememberMe') === 'true',
        }}
        onFinish={handleLogin}
      >
        <Form.Item
          name="username"
          label={t('auth:login.username')}
          validateTrigger="onBlur"
          rules={[{ required: true, message: t('auth:login.usernameRequired') }]}
        >
          <Input
            prefix={<UserOutlined aria-hidden="true" />}
            placeholder={t('auth:login.usernamePlaceholder')}
            autoComplete="username"
          />
        </Form.Item>
        <Form.Item
          name="password"
          label={t('auth:login.password')}
          validateTrigger="onBlur"
          rules={[{ required: true, message: t('auth:login.passwordRequired') }]}
        >
          <Input.Password
            prefix={<LockOutlined aria-hidden="true" />}
            iconRender={(visible) => (visible ? <EyeInvisibleOutlined /> : <EyeOutlined />)}
            placeholder={t('auth:login.passwordPlaceholder')}
            autoComplete="current-password"
          />
        </Form.Item>
        {captcha.captchaEnabled !== false && (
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
              onClick={getCode}
            >
              {captcha.img ? (
                <img
                  alt={t('auth:signInVerificationCode')}
                  src={`data:image/gif;base64,${captcha.img}`}
                />
              ) : (
                <ReloadOutlined />
              )}
            </button>
          </div>
        )}
        <Form.Item
          name="rememberMe"
          valuePropName="checked"
          className="login-remember"
        >
          <Checkbox>{t('auth:login.remember')}</Checkbox>
        </Form.Item>
        <Form.Item className="login-submit">
          <Button
            autoInsertSpace={false}
            block
            type="primary"
            htmlType="submit"
            loading={loading}
          >
            {t('auth:login.submit')}
          </Button>
          {captcha.registerEnabled && (
            <div className="login-link">
              <span>{t('auth:login.registrationPrompt')}</span>{' '}
              <Link to="/register">{t('auth:register.link')}</Link>
            </div>
          )}
        </Form.Item>
      </Form>
    </AccountEntry>
  )
}
