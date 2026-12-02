import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { resolveRouteTitle } from '@/i18n'
import { useI18n } from '@/i18n/adapter'
import { findRoute } from '@/router'
import usePermissionStore from '@/store/modules/permission'
import './style.css'

interface ManagementListProps {
  className?: string
  sidebar?: ReactNode
  filters: ReactNode
  actions?: ReactNode
  children: ReactNode
}

export default function ManagementList({
  className = '',
  sidebar,
  filters,
  actions,
  children,
}: ManagementListProps) {
  useI18n()
  const { pathname } = useLocation()
  const routes = usePermissionStore((state) => state.routes)
  const title = resolveRouteTitle(findRoute(pathname, routes))

  return (
    <section
      className={`app-container management-list ${className}`.trim()}
      aria-label={title}
    >
      {sidebar}
      <div className="management-list-column">
        {filters}
        <div className="management-list-surface">
          <header className="management-list-header">
            <h1>{title}</h1>
            {actions && <div className="table-toolbar">{actions}</div>}
          </header>
          {children}
        </div>
      </div>
    </section>
  )
}
