import { useState } from 'react'
import { ArrowRightOutlined } from '@ant-design/icons'
import { useI18n } from '@/i18n/adapter'
import SvgIcon from '@/components/SvgIcon'
import type { MenuGroup } from './data'
import MenuLink from './menu-link'

export default function Applications({ groups }: { groups: MenuGroup[] }) {
  const { t } = useI18n()
  const [selected, setSelected] = useState('')
  const group = groups.find((item) => item.key === selected) ?? groups[0]

  return (
    <section className="wb-panel wb-applications">
      <header className="wb-heading">
        <h2>{t('dashboard:applications')}</h2>
      </header>
      {group ? (
        <>
          {groups.length > 1 && (
            <div
              className="wb-group-filter"
              role="group"
              aria-label={t('dashboard:allGroups')}
            >
              {groups.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={item.key === group.key}
                  onClick={() => setSelected(item.key)}
                >
                  {item.title}
                </button>
              ))}
            </div>
          )}
          <ul
            className="wb-menu-grid"
            aria-label={group.title}
          >
            {group.entries.map((entry) => (
              <li key={entry.path}>
                <MenuLink
                  href={entry.href}
                  className="wb-menu"
                >
                  <span className="wb-menu-icon">
                    <SvgIcon iconClass={entry.icon} />
                  </span>
                  <strong>{entry.title}</strong>
                  <ArrowRightOutlined aria-hidden="true" />
                </MenuLink>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="wb-empty">{t('dashboard:noMenus')}</p>
      )}
    </section>
  )
}
