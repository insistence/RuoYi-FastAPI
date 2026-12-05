import { useI18n } from '@/i18n/adapter'
import { t } from '@/i18n'
import { useEffect, useState } from 'react'
import { LockOutlined, CheckCircleOutlined } from '@ant-design/icons'
import LanguageSelect from '@/components/LanguageSelect'
import logo from '@/assets/logo/logo.png'
import './style.css'
export default function AuthCenterShell({
  currentStep = 0,
  steps = [t('authCenter:verifyIdentity'), t('authCenter:confirmPermissions')],
  expiresIn = 0,
  applicationName = '',
  applicationId = '',
  showProgress = true,
  children,
}: {
  currentStep?: number
  steps?: string[]
  expiresIn?: number
  applicationName?: string
  applicationId?: string
  showProgress?: boolean
  children: React.ReactNode
}) {
  useI18n()

  const [remaining, setRemaining] = useState(0)
  useEffect(() => {
    const deadline = Date.now() + Math.max(0, expiresIn) * 1000
    const update = () => setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)))
    update()
    const timer = setInterval(update, 1000)
    return () => clearInterval(timer)
  }, [expiresIn])
  const title = import.meta.env.VITE_APP_TITLE
  return (
    <main className="auth-center">
      <section
        className={`auth-shell${showProgress ? '' : ' is-compact'}`}
        aria-label={t('authCenter:authenticationCenter')}
      >
        <aside className="trust-panel">
          <div>
            <div className="brand-row">
              <span className="brand-mark">
                <img
                  src={logo}
                  alt=""
                />
              </span>
              <div>
                <strong>{title}</strong>
                <small>{t('authCenter:authenticationCenter')}</small>
              </div>
              <LanguageSelect />
            </div>
            <div className="trust-copy">
              <h1>{t('authCenter:verifyYourIdentityAndReturnSecurelyToTheApp')}</h1>
              <p>{t('authCenter:authenticationTakesPlaceHereYourPasswordVerificationCodeAnd')}</p>
            </div>
            {(applicationName || applicationId) && (
              <div className="application-card">
                <small>{t('authCenter:appRequestingAccess')}</small>
                <div className="application-identity">
                  <span>
                    {String(applicationName || applicationId || t('common:apply'))
                      .trim()
                      .slice(0, 1)
                      .toUpperCase()}
                  </span>
                  <div>
                    <strong>{applicationName || t('authCenter:externalApplication')}</strong>
                    {applicationId && <code>{applicationId}</code>}
                  </div>
                </div>
              </div>
            )}
            <ul className="trust-points">
              <li>
                <CheckCircleOutlined />
                <span>{t('authCenter:onlyInformationYouExplicitlyApproveWillBeShared')}</span>
              </li>
              <li>
                <CheckCircleOutlined />
                <span>{t('authCenter:youCanCancelAndReturnToTheAppThat')}</span>
              </li>
            </ul>
          </div>
          <div className="request-status">
            <span
              className="status-dot"
              aria-hidden
            />
            <span>
              {expiresIn > 0
                ? t('authCenter:thisRequestExpiresInValueValue', {
                    arg0: Math.floor(remaining / 60),
                    arg1: String(remaining % 60).padStart(2, '0'),
                  })
                : t('authCenter:protectedAuthenticationConnection')}
            </span>
          </div>
        </aside>
        <div className="auth-main">
          {showProgress && (
            <div
              className="progress-wrap"
              aria-label={t('authCenter:authenticationProgress')}
            >
              <span>{t('authCenter:authenticationProgress')}</span>
              <ol
                className="auth-steps"
                aria-label={t('authCenter:authenticationProgress')}
              >
                {steps.map((step, index) => (
                  <li
                    key={step}
                    className={index < currentStep ? 'is-complete' : undefined}
                    aria-current={index === currentStep ? 'step' : undefined}
                  >
                    <span
                      className="step-marker"
                      aria-hidden="true"
                    >
                      {index < currentStep ? '✓' : index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
          <div className="auth-content">{children}</div>
          <footer className="mobile-security-note">
            <LockOutlined /> {title}{' '}
            {t('authCenter:yourPasswordAndVerificationCodeWillNotBeShared')}
          </footer>
        </div>
      </section>
    </main>
  )
}
