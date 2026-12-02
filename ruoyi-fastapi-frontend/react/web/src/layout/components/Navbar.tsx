import type { AppRouteRecord } from '@/types/router/types'
import type usePermissionStore from '@/store/modules/permission'
import type useUserStore from '@/store/modules/user'
import { useI18n } from '@/i18n/adapter'
import { t } from '@/i18n'
import LanguageSelect from '@/components/LanguageSelect'
import { Avatar, Button, Dropdown, Grid, Layout as AntLayout } from 'antd'
import { MoonOutlined, SettingOutlined, SunOutlined } from '@ant-design/icons'
import { useLocation, useNavigate } from 'react-router-dom'
import { confirm } from '@/plugins/modal'
import useTagsViewStore from '@/store/modules/tagsView'
import useLockStore from '@/store/modules/lock'
import useSettingsStore from '@/store/modules/settings'
import { changeTheme } from '@/utils/themeTransition'
import TopNav from './TopNav'
import Logo from './Sidebar/Logo'
import HeaderNotice from './HeaderNotice'
import Breadcrumb from '@/components/Breadcrumb'
import Hamburger from '@/components/Hamburger'
import HeaderSearch from '@/components/HeaderSearch'
import Screenfull from '@/components/Screenfull'
import SizeSelect from '@/components/SizeSelect'
import RuoYiGit from '@/components/RuoYi/Git'
import RuoYiDoc from '@/components/RuoYi/Doc'
export default function Navbar({
  showSidebar,
  settings,
  permission,
  activeRoot,
  user,
  onSettings,
}: {
  showSidebar?: boolean
  settings: ReturnType<typeof useSettingsStore.getState>
  permission: ReturnType<typeof usePermissionStore.getState>
  activeRoot?: AppRouteRecord
  user: ReturnType<typeof useUserStore.getState>
  onSettings: () => void
}) {
  useI18n()
  const { lg: desktop } = Grid.useBreakpoint()

  const location = useLocation(),
    navigate = useNavigate()
  return (
    <AntLayout.Header className={`layout-header${settings.dark ? ' is-dark' : ''}`}>
      {showSidebar && <Hamburger />}
      {settings.navType === 3 && settings.sidebarLogo && <Logo top />}
      {settings.navType === 1 ? (
        <Breadcrumb />
      ) : (
        <TopNav
          routes={permission.sidebarRouters}
          mixed={settings.navType === 2}
          activeRoot={activeRoot}
        />
      )}
      <div className="header-actions">
        <div className="header-secondary">
          <HeaderSearch />
          {settings.showSettings && (
            <Button
              type="text"
              icon={<SettingOutlined />}
              aria-label={t('layout:navbar.settings')}
              title={t('layout:navbar.settings')}
              onClick={onSettings}
            />
          )}
        </div>
        <LanguageSelect />
        <div className="header-secondary">
          <RuoYiGit />
          <RuoYiDoc />
          <Screenfull />
          <Button
            aria-label={
              settings.dark ? t('layout:switchToLightTheme') : t('layout:switchToDarkTheme')
            }
            type="text"
            icon={settings.dark ? <SunOutlined /> : <MoonOutlined />}
            aria-pressed={settings.dark}
            onClick={(event) => changeTheme(event, settings.dark, settings.update)}
          />
          <SizeSelect />
          <HeaderNotice />
        </div>
        <Dropdown
          arrow
          trigger={desktop ? ['hover', 'click'] : ['click']}
          placement="bottomRight"
          align={{ offset: [-4, 8] }}
          classNames={{ root: 'header-user-menu' }}
          styles={{ root: { minWidth: 0, width: 'max-content' } }}
          menu={{
            items: [
              { key: 'profile', label: t('layout:route.profile') },
              ...(settings.showSettings
                ? [{ key: 'settings', label: t('layout:navbar.settings') }]
                : []),
              { key: 'lock', label: t('layout:route.lock') },
              { type: 'divider' },
              { key: 'logout', label: t('layout:navbar.signOut') },
            ],
            onClick: async ({ key }) => {
              if (key === 'profile') navigate('/user/profile')
              else if (key === 'settings') onSettings()
              else if (key === 'lock') {
                useLockStore.getState().lockScreen(location.pathname + location.search)
                navigate('/lock')
              } else {
                try {
                  await confirm(t('layout:navbar.signOutConfirm'))
                  await user.logOut()
                  useTagsViewStore.getState().reset()
                  permission.reset()
                  navigate('/login')
                } catch {}
              }
            },
          }}
        >
          <Button
            type="text"
            className="header-avatar"
            aria-label={t('layout:userMenu')}
            title={user.nickName || user.name}
          >
            <Avatar
              size={34}
              src={user.avatar}
            />
          </Button>
        </Dropdown>
      </div>
    </AntLayout.Header>
  )
}
