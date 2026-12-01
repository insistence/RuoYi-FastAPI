import { getErrorMessage } from '@/utils/error'
import { useLocalizedError } from '@/i18n/error'
import { usePageLocale } from '@/i18n/navigation'
import { useI18n } from '@/i18n/adapter'
import LanguageSelect from '@/components/LanguageSelect'
import { useRef, useState } from 'react'
import Taro, { useLoad } from '@tarojs/taro'
import { View, Text, Image } from '@tarojs/components'
import Button from '@/components/ActionButton'
import { getCodeImg } from '@/api/login'
import { getToken } from '@/utils/auth'
import { useUserStore } from '@/store'
import FormField from '@/components/FormField'
import logo from '@/assets/logo.png'
export default function Login() {
  usePageLocale()
  const { t } = useI18n()
  const [form, setForm] = useState({
    username: '',
    password: '',
    code: '',
    uuid: '',
  })
  const [captcha, setCaptcha] = useState({
    enabled: true,
    image: '',
    register: false,
  })
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)
  const captchaVersion = useRef(0)
  const [error, setError] = useLocalizedError()
  const update = (key: keyof typeof form, value: string) =>
    setForm((old) => ({ ...old, [key]: value }))
  async function refreshCode() {
    const version = ++captchaVersion.current
    try {
      const result = await getCodeImg()
      if (version !== captchaVersion.current) return
      setCaptcha({
        enabled: result.captchaEnabled !== false,
        image: result.img ? `data:image/gif;base64,${result.img}` : '',
        register: result.registerEnabled === true,
      })
      setForm((old) => ({ ...old, uuid: result.uuid || '', code: '' }))
    } catch (failure) {
      setError(getErrorMessage(failure) || ((t) => t('auth:login.captchaFailed')))
    }
  }
  useLoad(() => {
    if (getToken()) Taro.switchTab({ url: '/pages/index' })
    else refreshCode()
  })
  async function submit() {
    if (lock.current) return
    if (!form.username.trim() || !form.password || (captcha.enabled && !form.code)) {
      setError(
        !form.username.trim()
          ? (t) => t('auth:login.usernameRequired')
          : !form.password
            ? (t) => t('auth:login.passwordRequired')
            : (t) => t('auth:login.codeRequired')
      )
      return
    }
    lock.current = true
    setBusy(true)
    setError('')
    try {
      await useUserStore.getState().login(form)
      await useUserStore.getState().getInfo()
      await Taro.switchTab({ url: '/pages/index' })
    } catch (failure) {
      if (
        failure &&
        typeof failure === 'object' &&
        'code' in failure &&
        failure.code === 'USER_SESSION_CHANGED'
      )
        return
      setError(getErrorMessage(failure) || ((t) => t('auth:login.failed')))
      if (captcha.enabled) await refreshCode()
    } finally {
      lock.current = false
      setBusy(false)
    }
  }
  return (
    <View className="auth-screen">
      <View className="flex w-full justify-end pt-2">
        <LanguageSelect />
      </View>
      <View className="mt-auto flex flex-col items-center pt-2">
        <View className="auth-logo">
          <Image
            src={logo}
            className="size-10"
            mode="widthFix"
          />
        </View>
        <Text className="auth-title">{t('auth:login.title')}</Text>
      </View>
      <View className="auth-panel mb-auto">
        <FormField
          label={t('auth:login.username')}
          icon="account"
          placeholder={t('auth:login.usernameRequired')}
          maxlength={30}
          value={form.username}
          onChange={(value) => update('username', value)}
        />
        <FormField
          label={t('auth:login.password')}
          icon="lock"
          placeholder={t('auth:login.passwordRequired')}
          password
          maxlength={20}
          value={form.password}
          onChange={(value) => update('password', value)}
          onConfirm={submit}
        />
        {captcha.enabled && (
          <View className="auth-captcha mb-8 flex items-center gap-3">
            <View className="flex-1">
              <FormField
                label={t('auth:login.code')}
                compact
                icon="security"
                type="number"
                placeholder={t('auth:login.code')}
                maxlength={4}
                value={form.code}
                onChange={(value) => update('code', value)}
                onConfirm={submit}
              />
            </View>
            <View
              onClick={refreshCode}
              className="w-28 h-12 shrink-0 overflow-hidden rounded-xl bg-gray-100 shadow-sm"
            >
              {captcha.image ? (
                <Image
                  className="w-full h-full"
                  src={captcha.image}
                />
              ) : (
                <Text className="text-sm text-blue-600">{t('auth:login.refreshCaptcha')}</Text>
              )}
            </View>
          </View>
        )}
        {error && <Text className="mobile-error">{error}</Text>}
        <Button
          className="mobile-button auth-submit"
          loading={busy}
          disabled={busy}
          onClick={submit}
        >
          {t('auth:login.submit')}
        </Button>
        {captcha.register && (
          <View className="auth-footer auth-register-link">
            {t('auth:login.noAccount')}
            <Text
              className="auth-link"
              onClick={() => Taro.navigateTo({ url: '/pages/register' })}
            >
              {t('auth:login.registerLink')}
            </Text>
          </View>
        )}
        <View className="auth-footer">
          <Text>{t('auth:login.acceptTerms')}</Text>
          <Text
            className="auth-link"
            onClick={() => Taro.navigateTo({ url: '/pages/common/agreement/index' })}
          >
            {t('auth:login.agreementLink')}
          </Text>
          <Text>{t('auth:login.and')}</Text>
          <Text
            className="auth-link"
            onClick={() => Taro.navigateTo({ url: '/pages/common/privacy/index' })}
          >
            {t('auth:login.privacyLink')}
          </Text>
        </View>
      </View>
    </View>
  )
}
