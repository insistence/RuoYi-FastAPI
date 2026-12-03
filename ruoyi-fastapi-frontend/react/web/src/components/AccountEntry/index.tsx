import type { ReactNode } from 'react'
import { MoonOutlined, SunOutlined } from '@ant-design/icons'
import { Button, Tooltip } from 'antd'
import LanguageSelect from '@/components/LanguageSelect'
import logo from '@/assets/logo/logo.png'
import artwork from '@/assets/images/vben-authentication.svg'
import { useI18n } from '@/i18n/adapter'
import settings from '@/settings'
import useSettingsStore from '@/store/modules/settings'
import { changeTheme } from '@/utils/themeTransition'
import './style.css'

export default function AccountEntry({
  login = false,
  heading,
  description,
  children,
}: {
  login?: boolean
  heading: string
  description: string
  children: ReactNode
}) {
  const { t } = useI18n()
  const dark = useSettingsStore((state) => state.dark)
  const update = useSettingsStore((state) => state.update)
  const themeLabel = t(dark ? 'layout:switchToLightTheme' : 'layout:switchToDarkTheme')

  return (
    <main className={`account-entry login-page${login ? ' account-entry--login' : ''}`}>
      <div className="account-wordmark">
        <img
          src={logo}
          alt=""
        />
        {settings.title}
      </div>
      {login ? (
        <div
          className="login-artwork"
          aria-hidden="true"
        />
      ) : (
        <aside
          className="account-brand"
          aria-label={t('auth:workspace.title')}
        >
          <div className="account-intro">
            <img
              className="account-art"
              src={artwork}
              alt=""
              width="256"
              height="256"
            />
            <h2>{t('auth:workspace.title')}</h2>
            <p>{t('auth:workspace.description')}</p>
          </div>
        </aside>
      )}
      <section
        className="account-panel"
        aria-labelledby="account-heading"
      >
        <div className="account-language">
          <LanguageSelect />
          <Tooltip title={themeLabel}>
            <Button
              type="text"
              aria-label={themeLabel}
              icon={dark ? <SunOutlined /> : <MoonOutlined />}
              onClick={(event) => changeTheme(event, dark, update)}
            />
          </Tooltip>
        </div>
        <div className="login-card">
          <header className="account-heading">
            <h1 id="account-heading">{heading}</h1>
            <p>{description}</p>
          </header>
          {children}
        </div>
        {settings.footerContent && <footer>{settings.footerContent}</footer>}
      </section>
    </main>
  )
}
