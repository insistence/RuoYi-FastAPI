import { AppstoreOutlined, AreaChartOutlined } from '@ant-design/icons'
import { lazy, Suspense } from 'react'
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom'
import { PageLoading } from '@/components/LoadingProgress'
import { useI18n } from '@/i18n/adapter'
import useUserStore from '@/store/modules/user'
import Workspace from './index'
import './analytics.css'

const Analytics = lazy(() => import('./analytics'))

export default function DashboardHome() {
  const { t } = useI18n()
  const [search] = useSearchParams()
  const canReadLogs = useUserStore(
    ({ permissions }) =>
      permissions.includes('*:*:*') || permissions.includes('monitor:logininfor:list')
  )
  const { hash } = useLocation()
  const analytics = search.get('view') === 'analytics'
  function destination(view: 'workspace' | 'analytics') {
    const params = new URLSearchParams(search)
    if (view === 'analytics') params.set('view', view)
    else params.delete('view')
    return { pathname: '/index', search: params.toString(), hash }
  }

  if (!canReadLogs) {
    return analytics ? (
      <Navigate
        replace
        to={destination('workspace')}
      />
    ) : (
      <Workspace />
    )
  }
  return (
    <div className="dashboard-home">
      <nav
        className="home-views"
        aria-label={t('analytics:views')}
      >
        <Link
          to={destination('workspace')}
          aria-current={!analytics ? 'page' : undefined}
        >
          <AppstoreOutlined />
          {t('analytics:workspace')}
        </Link>
        <Link
          to={destination('analytics')}
          aria-current={analytics ? 'page' : undefined}
        >
          <AreaChartOutlined />
          {t('analytics:overview')}
        </Link>
      </nav>
      {!analytics ? (
        <Workspace />
      ) : (
        <Suspense fallback={<PageLoading />}>
          <Analytics />
        </Suspense>
      )}
    </div>
  )
}
