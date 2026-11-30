import { getErrorMessage } from '@/utils/error'
import { useLocalizedError } from '@/i18n/error'
import { usePageLocale } from '@/i18n/navigation'
import { t } from '@/i18n'
import { useRef, useState } from 'react'
import Taro, { useLoad } from '@tarojs/taro'
import { View, Text } from '@tarojs/components'
import Button from '@/components/ActionButton'
import type { UpdateUserProfile } from '@/types/api/system/user.types'
import { getUserProfile, updateUserProfile } from '@/api/system/user'
import { useUserStore } from '@/store'
import { usePageAuth } from '@/permission'
import { getToken } from '@/utils/auth'
import FormField from '@/components/FormField'
interface ProfileForm {
  nickName: string
  phonenumber: string
  email: string
  sex: UpdateUserProfile['sex']
}

export default function EditProfile() {
  usePageLocale()

  const allowed = usePageAuth()
  const [user, setUser] = useState<ProfileForm>({
    nickName: '',
    phonenumber: '',
    email: '',
    sex: null,
  })
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)
  const [error, setError] = useLocalizedError()
  const update = <K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) =>
    setUser((old) => ({ ...old, [key]: value }))
  async function load() {
    if (!getToken()) return
    try {
      const { data } = await getUserProfile()
      if (!data) {
        setReady(false)
        setError(() => t('mobile:profile.editLoadFailed'))
        return
      }
      setUser({
        nickName: data.nickName ?? '',
        phonenumber: data.phonenumber ?? '',
        email: data.email ?? '',
        sex: data.sex,
      })
      setReady(true)
      setError('')
    } catch (failure) {
      setError(getErrorMessage(failure) || (() => t('mobile:profile.editLoadFailed')))
    }
  }
  useLoad(load)
  async function submit() {
    if (lock.current || !ready) return
    const message = !user.nickName?.trim()
      ? () => t('mobile:profile.nicknameRequired')
      : !/^1[3-9]\d{9}$/.test(user.phonenumber)
        ? () => t('mobile:profile.phoneInvalid')
        : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email)
          ? () => t('mobile:profile.emailInvalid')
          : ''
    if (message) {
      setError(message)
      return
    }
    lock.current = true
    setBusy(true)
    setError('')
    try {
      await updateUserProfile(user)
      await useUserStore.getState().getInfo()
      await Taro.showToast({ title: t('common:updateSuccess'), icon: 'success' })
      Taro.navigateBack()
    } catch (failure) {
      setError(getErrorMessage(failure) || (() => t('common:updateFailed')))
    } finally {
      lock.current = false
      setBusy(false)
    }
  }
  if (!allowed) return null
  return (
    <View className="mobile-page bg-white">
      <FormField
        label={t('mobile:profile.nickname')}
        placeholder={t('mobile:profile.nicknamePlaceholder')}
        maxlength={30}
        value={user.nickName}
        onChange={(value) => update('nickName', value)}
      />
      <FormField
        label={t('mobile:profile.phone')}
        placeholder={t('mobile:profile.phonePlaceholder')}
        type="number"
        maxlength={11}
        value={user.phonenumber}
        onChange={(value) => update('phonenumber', value)}
      />
      <FormField
        label={t('mobile:profile.email')}
        placeholder={t('mobile:profile.emailPlaceholder')}
        maxlength={50}
        value={user.email}
        onChange={(value) => update('email', value)}
      />
      <Text className="mobile-label">{t('mobile:profile.sex')}</Text>
      <View
        className="flex gap-4"
        role="group"
        aria-label={t('mobile:profile.sex')}
      >
        {(
          [
            ['0', t('mobile:profile.male')],
            ['1', t('mobile:profile.female')],
          ] as const
        ).map(([value, label]) => (
          <Button
            key={value}
            className={`flex flex-1 items-center justify-center rounded-xl border py-2.5 text-sm font-medium ${user.sex === value ? 'bg-blue-50 border-blue-500 text-blue-600' : 'bg-gray-50 border-transparent text-gray-500'}`}
            aria-pressed={user.sex === value}
            disabled={busy || !ready}
            onClick={() => update('sex', value)}
          >
            {label}
          </Button>
        ))}
      </View>
      {error && <Text className="mobile-error">{error}</Text>}
      {!ready && <Button onClick={load}>{t('common:reload')}</Button>}
      <Button
        className="mobile-button"
        disabled={busy || !ready}
        loading={busy}
        onClick={submit}
      >
        {t('common:submit')}
      </Button>
    </View>
  )
}
