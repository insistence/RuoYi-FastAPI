import './style.css'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar } from 'antd'
import { FileTextOutlined, RightOutlined } from '@ant-design/icons'
import { useI18n } from '@/i18n/adapter'
import usePermissionStore from '@/store/modules/permission'
import useTagsViewStore from '@/store/modules/tagsView'
import useSettingsStore from '@/store/modules/settings'
import useUserStore from '@/store/modules/user'
import { getDisplayTimezone } from '@/utils/time'
import { collectMenuGroups, workspaceEntries } from './data'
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
  const { featured, shortcuts } = workspaceEntries(groups)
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
          <Link
            className="wb-avatar"
            to="/user/profile"
            aria-label={t('layout:route.profile')}
            title={t('layout:route.profile')}
          >
            <Avatar
              src={user.avatar}
              size={78}
            >
              {name.slice(0, 1)}
            </Avatar>
          </Link>
          <div>
            <h1>{t('dashboard:welcome', { name })}</h1>
            <p>{today}</p>
          </div>
        </div>
        <dl className="wb-summary">
          <div>
            <dt>{t('dashboard:availableMenus')}</dt>
            <dd>{allEntries.length}</dd>
          </div>
          <div>
            <dt>{t('dashboard:groups')}</dt>
            <dd>{groups.length}</dd>
          </div>
          {showTabs && (
            <div>
              <dt>{t('dashboard:openTabs')}</dt>
              <dd>{openPages.length}</dd>
            </div>
          )}
        </dl>
      </header>
      <div className="wb-columns">
        <div className="wb-column">
          <Applications
            featured={featured}
            groups={groups}
          />
          <WorkspaceNotices />
        </div>
        <div className="wb-column">
          <EditableLinkGroup shortcuts={shortcuts} />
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
