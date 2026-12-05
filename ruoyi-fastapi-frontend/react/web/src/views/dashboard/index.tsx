import './style.css'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar } from 'antd'
import { ArrowRightOutlined, FileTextOutlined, RightOutlined } from '@ant-design/icons'
import { useI18n } from '@/i18n/adapter'
import usePermissionStore from '@/store/modules/permission'
import useTagsViewStore from '@/store/modules/tagsView'
import useSettingsStore from '@/store/modules/settings'
import useUserStore from '@/store/modules/user'
import { getDisplayTimezone } from '@/utils/time'
import { collectMenuGroups } from './data'
import EditableLinkGroup from './editable-link-group'
import Applications from './applications'
import WorkspaceNotices from './notices'

export default function Dashboard() {
  const { t, locale } = useI18n()
  const user = useUserStore()
  const routes = usePermissionStore((state) => state.sidebarRouters)
  const visited = useTagsViewStore((state) => state.visitedViews)
  const showTabs = useSettingsStore((state) => state.tagsView)
  const groups = useMemo(() => collectMenuGroups(routes), [routes, locale])
  const allEntries = groups.flatMap((group) => group.entries)
  const entries = new Map(allEntries.map((entry) => [entry.path, entry]))
  const openPages = visited.filter((page) => entries.has(page.key)).reverse()
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60000)
    return () => window.clearInterval(timer)
  }, [])
  const today = new Intl.DateTimeFormat(locale, {
    dateStyle: 'full',
    timeZone: getDisplayTimezone(),
  }).format(now)
  const name = user.nickName || user.name

  return (
    <div className="dashboard-workspace">
      <header className="wb-panel wb-welcome">
        <div className="wb-identity">
          <span
            className="wb-avatar"
            aria-hidden="true"
          >
            <Avatar
              src={user.avatar}
              size={78}
            >
              {name.slice(0, 1)}
            </Avatar>
          </span>
          <div className="wb-copy">
            <h1>{t('dashboard:welcome', { name })}</h1>
            <p>{today}</p>
          </div>
        </div>
        <Link
          className="wb-profile"
          to="/user/profile"
        >
          {t('layout:route.profile')}
          <ArrowRightOutlined aria-hidden="true" />
        </Link>
      </header>
      <div className="wb-columns">
        <div className="wb-column">
          <Applications groups={groups} />
          <WorkspaceNotices />
        </div>
        <div className="wb-column">
          <EditableLinkGroup />
          {showTabs && (
            <section className="wb-panel">
              <header className="wb-heading">
                <h2>{t('dashboard:openMenus')}</h2>
              </header>
              {openPages.length ? (
                <ul className="wb-rows">
                  {openPages.map((page) => (
                    <li key={page.key}>
                      <Link
                        className="wb-opened"
                        to={page.fullPath}
                      >
                        <FileTextOutlined />
                        <span>{page.customTitle || entries.get(page.key)?.title}</span>
                        <RightOutlined />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="wb-empty">{t('dashboard:noOpenMenus')}</p>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
