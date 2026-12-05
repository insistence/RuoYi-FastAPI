import type { AppRouteRecord } from '@/types/router/types'
import type { MenuItem } from './menuState'
import { resolveRouteTitle } from '@/i18n'
import { useI18n } from '@/i18n/adapter'
import { t } from '@/i18n'
import { ConfigProvider, Menu } from 'antd'
import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import usePermissionStore from '@/store/modules/permission'
import useSettingsStore from '@/store/modules/settings'
import useAppStore from '@/store/modules/app'
import { routeLocation } from '@/utils/router'
import SvgIcon from '@/components/SvgIcon'
import SidebarScrollbar from './Scrollbar'
import { findMenuPath, resolveOpenKeys } from './menuState'
export function menuItems(routes: AppRouteRecord[]): MenuItem[] {
  return routes
    .filter((route) => !route.hidden)
    .map((route) => {
      const children = route.children?.filter((item) => !item.hidden)
      if (!route.alwaysShow && children?.length === 1) return menuItems(children)[0]
      return {
        key: route.path,
        icon:
          route.meta?.icon && route.meta.icon !== '#' ? (
            <SvgIcon iconClass={route.meta.icon} />
          ) : undefined,
        label: children?.length ? (
          resolveRouteTitle(route)
        ) : /^https?:/.test(route.path) ? (
          <a
            href={route.path}
            target="_blank"
            rel="noreferrer"
          >
            {resolveRouteTitle(route)}
          </a>
        ) : (
          <Link to={routeLocation(route)}>{resolveRouteTitle(route) || route.name}</Link>
        ),
        children: children?.length ? menuItems(children) : undefined,
      }
    })
}
export default function Sidebar({
  routes: suppliedRoutes,
  activeMenu,
}: {
  routes?: AppRouteRecord[]
  activeMenu?: string
}) {
  const { locale } = useI18n()

  const allRoutes = usePermissionStore((state) => state.sidebarRouters)
  const theme = useSettingsStore((state) => state.sideTheme)
  const dark = useSettingsStore((state) => state.dark)
  const collapsed = useAppStore((state) => !state.sidebarOpened)
  const routes = suppliedRoutes || allRoutes
  const { pathname } = useLocation()
  const selectedKey = activeMenu || pathname
  const items = useMemo(
    () => [
      ...(!suppliedRoutes
        ? [
            {
              key: '/index',
              icon: <SvgIcon iconClass="dashboard" />,
              label: <Link to="/index">{t('layout:route.home')}</Link>,
            },
          ]
        : []),
      ...menuItems(routes),
    ],
    [routes, suppliedRoutes, locale]
  )
  const [openKeys, setOpenKeys] = useState<string[]>([])
  useEffect(() => {
    setOpenKeys(collapsed ? [] : findMenuPath(items, selectedKey).slice(0, -1))
  }, [selectedKey, items, collapsed])
  return (
    <SidebarScrollbar>
      <ConfigProvider
        theme={{
          components: {
            Menu: {
              itemHeight: 44,
              itemMarginInline: collapsed ? 6 : 12,
              itemMarginBlock: 2,
              itemBorderRadius: 8,
              subMenuItemBorderRadius: 8,
              collapsedWidth: '100%',
              collapsedIconSize: 18,
              iconSize: 18,
              iconMarginInlineEnd: 11,
              darkItemBg: 'transparent',
              darkSubMenuItemBg: 'transparent',
              darkPopupBg: 'var(--ui-nav-dark-popup)',
              darkItemColor: 'var(--ui-nav-dark-text)',
              darkItemHoverBg: 'var(--ui-nav-dark-hover)',
              darkItemHoverColor: 'var(--ui-nav-dark-bright)',
              darkItemSelectedBg: 'var(--ui-nav-dark-active)',
              darkItemSelectedColor: 'var(--ui-nav-dark-bright)',
              subMenuItemBg: 'transparent',
              itemSelectedColor: 'var(--ui-accent-source)',
              itemSelectedBg: 'var(--ui-accent-soft)',
            },
          },
        }}
      >
        <Menu
          className="layout-sidebar-menu"
          classNames={{ popup: { root: 'shell-sidebar-popup' } }}
          theme={dark ? 'dark' : theme}
          mode="inline"
          inlineIndent={16}
          selectedKeys={[selectedKey]}
          openKeys={openKeys}
          onOpenChange={(next) => setOpenKeys((previous) => resolveOpenKeys(items, previous, next))}
          items={items}
          onClick={() => {
            if (window.matchMedia('(max-width: 991px)').matches)
              useAppStore.getState().setSidebarOpened(false)
          }}
        />
      </ConfigProvider>
    </SidebarScrollbar>
  )
}
