import type { CSSProperties } from 'react'
import { useI18n } from '@/i18n/adapter'
import { t } from '@/i18n'
import { App, Button, ColorPicker, Drawer, Radio, Switch } from 'antd'
import { ReloadOutlined, SaveOutlined } from '@ant-design/icons'
import useSettingsStore from '@/store/modules/settings'
import useTagsViewStore from '@/store/modules/tagsView'
import defaultSettings from '@/settings'
import '@/assets/styles/layout-previews.css'

const colors = [
  { value: defaultSettings.colorPrimary, label: 'layout:settings.palette.clearSky' },
  { value: '#087F8C', label: 'layout:settings.palette.peacockTeal' },
  { value: '#23804C', label: 'layout:settings.palette.pineGreen' },
  { value: '#8652C7', label: 'layout:settings.palette.irisViolet' },
  { value: '#BB4D76', label: 'layout:settings.palette.begoniaRose' },
  { value: '#B56618', label: 'layout:settings.palette.goldenAmber' },
]
const navigationModes = (): [1 | 2 | 3, string, string][] => [
  [1, t('layout:settings.sidebar'), 'left'],
  [2, t('layout:settings.mixed'), 'mix'],
  [3, t('layout:settings.top'), 'top'],
]

export default function Settings({ open, onClose }: { open: boolean; onClose: () => void }) {
  useI18n()

  const settings = useSettingsStore()
  const { message } = App.useApp()
  const sidebarStyleNote = settings.dark
    ? t('layout:settings.sidebarStyleDarkNote')
    : settings.navType === 3
      ? t('layout:settings.sidebarStyleTopNote')
      : undefined
  function switchRow(
    key:
      | 'tagsView'
      | 'tagsViewPersist'
      | 'tagsIcon'
      | 'fixedHeader'
      | 'sidebarLogo'
      | 'dynamicTitle'
      | 'footerVisible',
    label: string,
    disabled = false
  ) {
    return (
      <div
        className="layout-setting-row"
        key={key}
      >
        <span>{label}</span>
        <Switch
          aria-label={label}
          checked={settings[key]}
          disabled={disabled}
          onChange={(value) => settings.update({ [key]: value })}
        />
      </div>
    )
  }
  function save() {
    try {
      settings.save()
      useTagsViewStore.getState().persistViews()
      message.success(t('layout:settingsSavedLocally'))
    } catch {
      message.error(t('layout:saveFailedCheckBrowserStorageAvailability'))
    }
  }
  function reset() {
    settings.reset()
    useTagsViewStore.getState().reset()
    onClose()
    message.success(t('layout:defaultLayoutRestored'))
  }
  return (
    <Drawer
      size="min(400px, 100vw)"
      rootClassName="layout-settings"
      title={t('layout:navbar.settings')}
      closable={{ placement: 'end' }}
      open={open}
      onClose={onClose}
      footer={
        <div className="preferences-actions">
          <Button
            icon={<ReloadOutlined />}
            onClick={reset}
          >
            {t('layout:settings.reset')}
          </Button>
          <Button
            type="primary"
            icon={<SaveOutlined />}
            onClick={save}
          >
            {t('layout:settings.save')}
          </Button>
        </div>
      }
    >
      <div className="preferences-content">
        <section className="preferences-section">
          <h3 className="preferences-title">{t('layout:settings.color')}</h3>
          <div
            className="accent-options"
            role="group"
            aria-label={t('layout:settings.color')}
          >
            {colors.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                className="accent-swatch"
                style={{ '--swatch': value } as CSSProperties}
                title={value.toUpperCase()}
                aria-pressed={settings.colorPrimary.toLowerCase() === value.toLowerCase()}
                onClick={() => settings.update({ colorPrimary: value })}
              >
                <span className="accent-swatch-name">{t(label)}</span>
              </button>
            ))}
          </div>
          <div className="accent-custom">
            <span>{t('layout:settings.customColor')}</span>
            <ColorPicker
              value={settings.colorPrimary}
              disabledAlpha
              onChange={(color) => settings.update({ colorPrimary: color.toHexString() })}
            >
              <Button
                aria-label={`${t('layout:settings.customColor')} ${settings.colorPrimary.toUpperCase()}`}
                icon={
                  <span
                    aria-hidden="true"
                    className="accent-custom-sample"
                    style={{ backgroundColor: settings.colorPrimary }}
                  />
                }
              >
                {settings.colorPrimary.toUpperCase()}
              </Button>
            </ColorPicker>
          </div>
        </section>
        <section className="preferences-section">
          <h3 className="preferences-title">{t('layout:settings.navigation')}</h3>
          <h4
            id="menu-layout-heading"
            className="preferences-subtitle"
          >
            {t('layout:settings.menuLayout')}
          </h4>
          <div
            className="layout-nav-options"
            role="group"
            aria-labelledby="menu-layout-heading"
          >
            {navigationModes().map(([value, label, style]) => (
              <button
                key={value}
                type="button"
                className="layout-choice"
                aria-pressed={settings.navType === value}
                onClick={() => settings.update({ navType: value })}
              >
                <span
                  className={`layout-nav-option ${style}`}
                  aria-hidden="true"
                >
                  <b />
                  <b />
                </span>
                <span>{label}</span>
              </button>
            ))}
          </div>
          <h4
            className="preferences-subtitle"
            id="sidebar-style-title"
          >
            {t('layout:settings.theme')}
          </h4>
          <div
            className="sidebar-style-options"
            role="group"
            aria-labelledby="sidebar-style-title"
            aria-describedby={sidebarStyleNote ? 'sidebar-style-note' : undefined}
          >
            {(
              [
                ['dark', t('layout:darkSidebar')],
                ['light', t('layout:lightSidebar')],
              ] as const
            ).map(([value, label]) => (
              <button
                type="button"
                key={value}
                aria-pressed={settings.sideTheme === value}
                className="sidebar-style-option"
                onClick={() => settings.update({ sideTheme: value })}
              >
                <span
                  aria-hidden="true"
                  className="sidebar-style-sample"
                  data-sidebar={value}
                />
                <span>{label}</span>
              </button>
            ))}
          </div>
          {sidebarStyleNote && (
            <p
              id="sidebar-style-note"
              className="sidebar-style-note"
            >
              {sidebarStyleNote}
            </p>
          )}
        </section>
        <section className="preferences-section">
          <h3 className="preferences-title">{t('layout:settings.layout')}</h3>
          <div className="preferences-rows">
            {switchRow('tagsView', t('layout:settings.tabs'))}
            {switchRow('tagsViewPersist', t('layout:settings.persistTabs'), !settings.tagsView)}
            {switchRow('tagsIcon', t('layout:settings.tabIcons'), !settings.tagsView)}
            <div className="layout-setting-row">
              <span>{t('layout:settings.tabStyle')}</span>
              <Radio.Group
                aria-label={t('layout:settings.tabStyle')}
                optionType="button"
                buttonStyle="solid"
                value={settings.tagsViewStyle}
                disabled={!settings.tagsView}
                options={[
                  { label: t('layout:settings.card'), value: 'card' },
                  { label: t('layout:settings.chrome'), value: 'chrome' },
                ]}
                onChange={(event) => settings.update({ tagsViewStyle: event.target.value })}
              />
            </div>
            {switchRow('fixedHeader', t('layout:settings.fixedHeader'))}
            {switchRow('sidebarLogo', t('layout:settings.logo'))}
            {switchRow('dynamicTitle', t('layout:settings.dynamicTitle'))}
            {switchRow('footerVisible', t('layout:settings.footer'))}
          </div>
        </section>
      </div>
    </Drawer>
  )
}
