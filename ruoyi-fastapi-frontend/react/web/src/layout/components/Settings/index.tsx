import { useI18n } from '@/i18n/adapter'
import { t } from '@/i18n'
import { App, Button, ColorPicker, Divider, Drawer, Radio, Switch, Tooltip } from 'antd'
import { DownOutlined, ReloadOutlined, SaveOutlined } from '@ant-design/icons'
import useSettingsStore from '@/store/modules/settings'
import useTagsViewStore from '@/store/modules/tagsView'
import defaultSettings from '@/settings'
import '@/assets/styles/layout-previews.css'

const colors = [
  defaultSettings.colorPrimary,
  '#409EFF',
  '#ff4500',
  '#ff8c00',
  '#ffd700',
  '#90ee90',
  '#00ced1',
  '#1e90ff',
  '#c71585',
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
      size={300}
      rootClassName="layout-settings"
      aria-label={t('layout:navbar.settings')}
      closable={false}
      open={open}
      onClose={onClose}
    >
      <h3 className="layout-settings-title">{t('layout:settings.navigation')}</h3>
      <div
        className="layout-nav-options"
        role="group"
        aria-label={t('layout:settings.navigation')}
      >
        {navigationModes().map(([value, label, style]) => (
          <Tooltip
            title={label}
            placement="bottom"
            key={value}
          >
            <button
              type="button"
              className={`layout-nav-option ${style}`}
              aria-label={label}
              aria-pressed={settings.navType === value}
              onClick={() => settings.update({ navType: value })}
            >
              <b />
              <b />
            </button>
          </Tooltip>
        ))}
      </div>
      <h3
        className="layout-settings-title"
        id="sidebar-style-title"
      >
        {t('layout:settings.theme')}
      </h3>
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
      <div className="layout-setting-row">
        <span>{t('layout:settings.color')}</span>
        <ColorPicker
          value={settings.colorPrimary}
          presets={[{ label: t('layout:presetColor'), colors }]}
          disabledAlpha
          onChange={(color) => settings.update({ colorPrimary: color.toHexString() })}
        >
          <button
            type="button"
            className="layout-theme-color"
            aria-label={t('layout:settings.color')}
          >
            <span style={{ background: settings.colorPrimary }} />
            <DownOutlined />
          </button>
        </ColorPicker>
      </div>
      <Divider />
      <h3 className="layout-settings-title layout-settings-section">
        {t('layout:settings.layout')}
      </h3>
      {switchRow('tagsView', t('layout:settings.tabs'))}
      {switchRow('tagsViewPersist', t('layout:settings.persistTabs'), !settings.tagsView)}
      {switchRow('tagsIcon', t('layout:settings.tabIcons'), !settings.tagsView)}
      <div className="layout-setting-row">
        <span>{t('layout:settings.tabStyle')}</span>
        <Radio.Group
          size="small"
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
      <Divider />
      <div className="layout-settings-actions">
        <Button
          color="primary"
          variant="outlined"
          icon={<SaveOutlined />}
          onClick={save}
        >
          {t('layout:settings.save')}
        </Button>
        <Button
          icon={<ReloadOutlined />}
          onClick={reset}
        >
          {t('layout:settings.reset')}
        </Button>
      </div>
    </Drawer>
  )
}
