import { getErrorMessage } from '@/utils/error'
import { useLocalizedText } from '@/i18n/form'
import { useI18n } from '@/i18n/adapter'
import { i18n, t } from '@/i18n'
import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { unlockScreen } from '@/api/login'
import { getToken } from '@/utils/auth'
import { formatBusinessTime, getDisplayTimezone } from '@/utils/time'
import useUserStore from '@/store/modules/user'
import useLockStore from '@/store/modules/lock'
import LanguageSelect from '@/components/LanguageSelect'
import defaultAvatar from '@/assets/images/profile.jpg'
import SvgIcon from '@/components/SvgIcon'
import './lock.css'

export default function LockScreen() {
  useI18n()

  const navigate = useNavigate()
  const user = useUserStore(),
    lock = useLockStore()
  const [password, setPassword] = useState(''),
    [busy, setBusy] = useState(false),
    [shaking, setShaking] = useState(false),
    [error, setError] = useLocalizedText(''),
    [now, setNow] = useState(new Date())
  const input = useRef<HTMLInputElement>(null),
    pending = useRef(false),
    returnPath = useRef(lock.lockPath)
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])
  useEffect(() => {
    if (lock.isLock && user.token && getToken() === user.token && !user.loaded) {
      void user.getInfo().catch(() => {
        // The request layer reports the error. Unlocking still requires the password endpoint.
      })
    }
  }, [lock.isLock, user.getInfo, user.loaded, user.token])
  async function unlock(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending.current) return
    if (!password) {
      setError((t) => t('auth:login.passwordRequired'))
      setShaking(true)
      input.current?.focus()
      return
    }
    pending.current = true
    setBusy(true)
    setError('')
    try {
      await unlockScreen(password)
      lock.unlockScreen()
    } catch (reason) {
      setError((t) => getErrorMessage(reason) || t('auth:unlockFailed'))
      setShaking(true)
      setPassword('')
      input.current?.focus()
    } finally {
      pending.current = false
      setBusy(false)
    }
  }
  if (!getToken())
    return (
      <Navigate
        replace
        to="/login"
      />
    )
  if (!lock.isLock)
    return (
      <Navigate
        replace
        to={returnPath.current}
      />
    )
  return (
    <main className="lock-container">
      <div className="lock-time">{formatBusinessTime(now, 'HH:mm:ss')}</div>
      <div className="lock-date">
        {new Intl.DateTimeFormat(i18n.locale, {
          timeZone: getDisplayTimezone(),
          dateStyle: 'full',
        }).format(now)}
      </div>
      <section
        className="lock-card"
        aria-label={t('auth:screenLocked')}
      >
        <div className="avatar-wrap">
          <img
            src={(user.loaded && user.avatar) || defaultAvatar}
            className="lock-avatar"
            alt={t('auth:userAvatar')}
            onError={(event) => {
              event.currentTarget.onerror = null
              event.currentTarget.src = defaultAvatar
            }}
          />
          <div
            className="lock-icon"
            aria-hidden="true"
          >
            <SvgIcon iconClass="lock" />
          </div>
        </div>
        <div className="lock-username">
          {user.loaded && <span>{user.nickName || user.name}</span>}
          <LanguageSelect />
        </div>
        <p className="lock-hint">{t('auth:lock.hint')}</p>
        <form
          className={shaking ? 'input-wrap shake' : 'input-wrap'}
          onSubmit={unlock}
          onAnimationEnd={() => setShaking(false)}
        >
          <input
            ref={input}
            autoFocus
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-label={t('auth:signInPassword')}
            aria-invalid={!!error}
            placeholder={t('auth:lock.password')}
            className="lock-input"
            autoComplete="current-password"
          />
          <button
            className="unlock-btn"
            type="submit"
            disabled={busy}
            aria-label={t('auth:lock.unlock')}
          >
            {busy ? <span className="loading-dot">···</span> : '→'}
          </button>
        </form>
        {error && (
          <div
            className="error-msg"
            role="alert"
          >
            {error}
          </div>
        )}
        <div className="lock-footer">
          <button
            type="button"
            onClick={async () => {
              await user.logOut()
              lock.unlockScreen()
              navigate('/login', { replace: true })
            }}
          >
            {t('auth:lock.signIn')}
          </button>
        </div>
      </section>
    </main>
  )
}
