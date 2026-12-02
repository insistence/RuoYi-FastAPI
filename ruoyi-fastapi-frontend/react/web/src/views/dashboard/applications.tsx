import { useRef, useState } from 'react'
import {
  ApartmentOutlined,
  ArrowLeftOutlined,
  ArrowRightOutlined,
  CodeTwoTone,
  FileSearchOutlined,
  FolderOpenTwoTone,
  FolderOutlined,
  IdcardTwoTone,
  ScheduleTwoTone,
} from '@ant-design/icons'
import { t } from '@/i18n'
import { useI18n } from '@/i18n/adapter'
import MenuGlyph from '@/layout/components/MenuGlyph'
import { workspaceTones, type MenuEntry, type MenuGroup, type workspaceEntries } from './data'
import MenuLink from './menu-link'

const appGlyphs: Record<string, typeof IdcardTwoTone> = {
  'system/user/index': IdcardTwoTone,
  'system/dept/index': ApartmentOutlined,
  'monitor/job/index': ScheduleTwoTone,
  'system/file/index': FolderOpenTwoTone,
  'monitor/operlog/index': FileSearchOutlined,
  'tool/gen/index': CodeTwoTone,
}

const descriptions = new Map<string, () => string>([
  ['system/user/index', () => t('dashboard:apps.users')],
  ['system/dept/index', () => t('dashboard:apps.departments')],
  ['monitor/job/index', () => t('dashboard:apps.jobs')],
  ['system/file/index', () => t('dashboard:apps.files')],
  ['monitor/operlog/index', () => t('dashboard:apps.operations')],
  ['tool/gen/index', () => t('dashboard:apps.generator')],
  ['system/role/index', () => t('dashboard:apps.roles')],
  ['system/menu/index', () => t('dashboard:apps.menus')],
  ['system/dict/index', () => t('dashboard:apps.dictionaries')],
  ['system/post/index', () => t('dashboard:apps.posts')],
  ['system/config/index', () => t('dashboard:apps.settings')],
  ['system/notice/index', () => t('dashboard:apps.notices')],
  ['system/plugin/index', () => t('dashboard:apps.plugins')],
  ['monitor/online/index', () => t('dashboard:apps.sessions')],
  ['monitor/server/index', () => t('dashboard:apps.server')],
  ['monitor/logininfor/index', () => t('dashboard:apps.signIns')],
])

function AppGlyph({ entry }: { entry: MenuEntry }) {
  const Glyph = Object.hasOwn(appGlyphs, entry.component) ? appGlyphs[entry.component] : undefined
  return Glyph ? (
    <Glyph
      aria-hidden="true"
      twoToneColor={['var(--wb-icon-ink)', 'var(--wb-icon-fill)']}
    />
  ) : (
    <MenuGlyph name={entry.icon} />
  )
}

export default function Applications({
  groups,
  featured,
}: {
  groups: MenuGroup[]
  featured: ReturnType<typeof workspaceEntries>['featured']
}) {
  const { locale } = useI18n()
  const [showGroups, setShowGroups] = useState(false)
  const [selectedGroup, setSelectedGroup] = useState('')
  const group = groups.find((item) => item.key === selectedGroup)
  const heading = useRef<HTMLHeadingElement>(null)
  function browse(show: boolean, key = '') {
    setShowGroups(show)
    setSelectedGroup(key)
    heading.current?.focus({ preventScroll: true })
  }
  return (
    <section className="wb-panel wb-applications">
      <header className="wb-heading">
        <h2
          ref={heading}
          tabIndex={-1}
        >
          {group?.title || (showGroups ? t('dashboard:directory') : t('dashboard:applications'))}
        </h2>
        {(group || showGroups) && (
          <button
            type="button"
            className="wb-action"
            onClick={() => browse(Boolean(group))}
          >
            <ArrowLeftOutlined />
            {group ? t('dashboard:allGroups') : t('dashboard:backToApps')}
          </button>
        )}
      </header>
      {group ? (
        <ul className="wb-menu-grid">
          {group.entries.map((entry) => (
            <li key={entry.path}>
              <MenuLink
                className="wb-menu"
                href={entry.href}
              >
                <MenuGlyph name={entry.icon} />
                <strong>{entry.title}</strong>
                <ArrowRightOutlined />
              </MenuLink>
            </li>
          ))}
        </ul>
      ) : showGroups ? (
        <ul className="wb-group-grid">
          {groups.map((item) => (
            <li key={item.key}>
              <button
                type="button"
                className="wb-group"
                onClick={() => browse(true, item.key)}
              >
                <span className="wb-group-name">
                  <MenuGlyph name={item.icon} />
                  {item.title}
                </span>
                <span className="wb-description">
                  {item.entries
                    .slice(0, 3)
                    .map((entry) => entry.title)
                    .join(locale.startsWith('zh') ? '、' : ', ')}
                </span>
                <span className="wb-group-footer">
                  {t('dashboard:menuCount', { count: item.entries.length })}
                  <ArrowRightOutlined />
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : featured.length ? (
        <>
          <ul className="wb-app-grid">
            {featured.map(({ entry, group: owner }) => (
              <li
                key={entry.path}
                className={workspaceTones.get(entry.component)}
              >
                <MenuLink
                  href={entry.href}
                  className="wb-app"
                >
                  <span className="wb-app-title">
                    <span className="wb-app-icon">
                      <AppGlyph entry={entry} />
                    </span>
                    <strong>{entry.title}</strong>
                  </span>
                  {descriptions.has(entry.component) && (
                    <span className="wb-description">{descriptions.get(entry.component)?.()}</span>
                  )}
                  <span className="wb-app-footer">
                    <FolderOutlined />
                    <span>{owner.title}</span>
                    <ArrowRightOutlined className="wb-enter" />
                  </span>
                </MenuLink>
              </li>
            ))}
          </ul>
          <footer className="wb-directory-footer">
            <div className="wb-group-links">
              {groups.slice(0, 3).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => browse(true, item.key)}
                >
                  {item.title}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="wb-all"
              onClick={() => browse(true)}
            >
              {t('dashboard:allGroups')}
              <ArrowRightOutlined />
            </button>
          </footer>
        </>
      ) : (
        <p className="wb-empty">{t('dashboard:noMenus')}</p>
      )}
    </section>
  )
}
