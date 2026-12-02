import { useEffect, useState } from 'react'
import { BellOutlined, CommentOutlined, ReloadOutlined } from '@ant-design/icons'
import { useI18n } from '@/i18n/adapter'
import { listNoticeTop, markNoticeRead } from '@/api/system/notice'
import type { NoticeTop } from '@/types/api/system/notice.types'
import NoticeDetailView from '@/layout/components/HeaderNotice/DetailView'
import { parseTime } from '@/utils/ruoyi'

export default function WorkspaceNotices() {
  const { t } = useI18n()
  const [rows, setRows] = useState<NoticeTop[]>([])
  const [refresh, setRefresh] = useState(0)
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [noticeId, setNoticeId] = useState<number | null>(null)
  useEffect(() => {
    let active = true
    setState('loading')
    listNoticeTop()
      .then((result) => {
        if (active) {
          setRows(result.data || [])
          setState('ready')
        }
      })
      .catch(() => {
        if (active) setState('error')
      })
    return () => {
      active = false
    }
  }, [refresh])

  function openNotice(notice: NoticeTop) {
    setNoticeId(notice.noticeId)
    if (!notice.isRead) {
      markNoticeRead(notice.noticeId)
        .then(() =>
          setRows((current) =>
            current.map((row) =>
              row.noticeId === notice.noticeId ? { ...row, isRead: true } : row
            )
          )
        )
        .catch(() => {})
    }
  }

  return (
    <section className="wb-panel wb-notices">
      <header className="wb-heading">
        <h2>{t('layout:notices.title')}</h2>
        <button
          type="button"
          className="wb-action"
          disabled={state === 'loading'}
          aria-label={t('dashboard:refreshNotices')}
          title={t('dashboard:refreshNotices')}
          onClick={() => setRefresh((value) => value + 1)}
        >
          <ReloadOutlined />
        </button>
      </header>
      <div aria-live="polite">
        {state === 'error' ? (
          <p className="wb-empty">
            {t('dashboard:noticeFailure')}{' '}
            <button
              type="button"
              className="wb-action"
              onClick={() => setRefresh((value) => value + 1)}
            >
              {t('common:retry')}
            </button>
          </p>
        ) : rows.length ? (
          <ul className="wb-rows">
            {rows.map((row) => (
              <li key={row.noticeId}>
                <button
                  type="button"
                  className="wb-notice"
                  onClick={() => openNotice(row)}
                >
                  <span className="wb-notice-icon">
                    {row.noticeType === '2' ? <CommentOutlined /> : <BellOutlined />}
                  </span>
                  <span className="wb-notice-copy">
                    <strong>{row.noticeTitle}</strong>
                    <small>
                      {row.noticeType === '2'
                        ? t('layout:notices.announcement')
                        : t('layout:notices.notification')}
                      {row.createBy && ' · ' + row.createBy}
                    </small>
                  </span>
                  {row.createTime && (
                    <time dateTime={row.createTime}>{parseTime(row.createTime, 'YYYY-MM-DD')}</time>
                  )}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="wb-empty">
            {state === 'loading' ? t('common:loading') : t('layout:noNotifications')}
          </p>
        )}
      </div>
      <NoticeDetailView
        noticeId={noticeId}
        onClose={() => setNoticeId(null)}
      />
    </section>
  )
}
