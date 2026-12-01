import type { CaptchaChallenge } from '@/types/api/login.types'
import { getErrorMessage } from '@/utils/error'
import { useLocalizedFormErrors } from '@/i18n/form'
import { useI18n } from '@/i18n/adapter'
import LanguageSelect from '@/components/LanguageSelect'
import defaultSettings from '@/settings'
import { useEffect, useState } from 'react'
import { Alert, Button, Checkbox, Form, Input } from 'antd'
import { UserOutlined, LockOutlined, SafetyOutlined } from '@ant-design/icons'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import Cookies from 'js-cookie'
import { getCodeImg } from '@/api/login'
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
  const [error, setError] = useState('')
  const savedPassword = Cookies.get('password')
  const navigate = useNavigate()
  const [params] = useSearchParams()
  async function getCode() {
    try {
      setCaptcha(await getCodeImg())
      form.setFieldValue('code', '')
    } catch (error) {
      setError(getErrorMessage(error))
    }
  }
  useEffect(() => {
    void getCode()
  }, [])
  async function handleLogin(values: LoginForm) {
    setLoading(true)
    setError('')
    try {
      await useUserStore.getState().login({ ...values, uuid: captcha.uuid })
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
      setError(getErrorMessage(error))
      if (captcha.captchaEnabled !== false) void getCode()
    } finally {
      setLoading(false)
    }
  }
  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-heading">
          <h1>{import.meta.env.VITE_APP_TITLE}</h1>
          <LanguageSelect />
        </div>
        {error && (
          <Alert
            type="error"
            title={error}
            showIcon
          />
        )}
        <Form
          form={form}
          layout="vertical"
          size="large"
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
            rules={[{ required: true, message: t('auth:login.usernameRequired') }]}
          >
            <Input
              placeholder={t('auth:login.username')}
              prefix={<UserOutlined />}
              autoComplete="username"
            />
          </Form.Item>
          <Form.Item
            name="password"
            label={t('auth:login.password')}
            rules={[{ required: true, message: t('auth:login.passwordRequired') }]}
          >
            <Input.Password
              placeholder={t('auth:login.password')}
              prefix={<LockOutlined />}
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
                  placeholder={t('auth:login.code')}
                  prefix={<SafetyOutlined />}
                  maxLength={8}
                  autoComplete="off"
                />
              </Form.Item>
              <button
                type="button"
                aria-label={t('auth:refreshVerificationCode')}
                onClick={getCode}
              >
                {captcha.img && (
                  <img
                    alt={t('auth:signInVerificationCode')}
                    src={`data:image/gif;base64,${captcha.img}`}
                  />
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
              block
              type="primary"
              htmlType="submit"
              loading={loading}
            >
              {t('auth:login.submit')}
            </Button>
            {captcha.registerEnabled && (
              <div className="login-link">
                <Link to="/register">{t('auth:register.link')}</Link>
              </div>
            )}
          </Form.Item>
        </Form>
      </section>
      <footer className="login-footer">{defaultSettings.footerContent}</footer>
    </main>
  )
}
