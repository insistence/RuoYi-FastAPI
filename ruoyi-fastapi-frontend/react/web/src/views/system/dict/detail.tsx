import type { DictData, DictType } from '@/types/api/system/dict.types'
import { useI18n } from '@/i18n/adapter'
import { i18n, t } from '@/i18n'
import { UnorderedListOutlined } from '@ant-design/icons'
import './style.css'
import { useEffect, useState } from 'react'
import { Drawer, Spin, Empty, Tag } from 'antd'
import { listData } from '@/api/system/dict/data'
export default function DictDataDrawer({
  row,
  onClose,
}: {
  row: DictType | null
  onClose: () => void
}) {
  useI18n()

  const [data, setData] = useState<DictData[]>([]),
    [loading, setLoading] = useState(false)
  useEffect(() => {
    if (!row) return
    let active = true
    setLoading(true)
    listData({ dictType: row.dictType, pageNum: 1, pageSize: 10000 })
      .then((result) => {
        if (active) setData(result.rows)
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [row])
  return (
    <Drawer
      rootClassName="dict-detail"
      title={
        <div className="drawer-head">
          <UnorderedListOutlined style={{ color: '#5b9bd5', marginRight: 8 }} />
          <span className="drawer-head-name">
            {i18n.resolveText(row?.dictName, row?.dictNameI18n)}
          </span>
          <span className="drawer-head-type">{row?.dictType}</span>
        </div>
      }
      open={!!row}
      onClose={onClose}
      size={700}
    >
      <div className="drawer-wrap">
        {loading ? (
          <div className="drawer-loading">
            <Spin size="small" />
            <span>{t('system:dict.loading')}</span>
          </div>
        ) : !data.length ? (
          <Empty description={t('system:dict.noDictionaryEntries')} />
        ) : (
          <>
            <div
              className="stat-row"
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${data.some((item) => item.status !== '0') ? 3 : 2},1fr)`,
                gap: 12,
              }}
            >
              <div className="stat-card">
                <div className="stat-num">{data.length}</div>
                <div className="stat-label">{t('system:dict.totalEntries')}</div>
              </div>
              <div className="stat-card">
                <div className="stat-num success">
                  {data.filter((item) => item.status === '0').length}
                </div>
                <div className="stat-label">{t('layout:notices.active')}</div>
              </div>
              {data.some((item) => item.status !== '0') && (
                <div className="stat-card">
                  <div className="stat-num danger">
                    {data.filter((item) => item.status !== '0').length}
                  </div>
                  <div className="stat-label">{t('common:disable')}</div>
                </div>
              )}
            </div>
            {data.map((item) => (
              <div
                className="dict-item"
                key={item.dictCode}
              >
                <div className="dict-cell">
                  <div className="dict-cell-key">{t('system:label')}</div>
                  <div className="dict-cell-val">
                    {item.listClass && item.listClass !== 'default' ? (
                      <Tag
                        className="dict-tag"
                        color={
                          {
                            primary: 'processing',
                            success: 'success',
                            info: 'default',
                            warning: 'warning',
                            danger: 'error',
                          }[item.listClass]
                        }
                      >
                        {i18n.resolveText(item.dictLabel, item.dictLabelI18n)}
                      </Tag>
                    ) : (
                      i18n.resolveText(item.dictLabel, item.dictLabelI18n)
                    )}
                  </div>
                </div>
                <div className="dict-cell">
                  <div className="dict-cell-key">{t('system:value')}</div>
                  <div className="dict-cell-val">{item.dictValue}</div>
                </div>
                <div className="dict-cell">
                  <div className="dict-cell-key">{t('common:status')}</div>
                  <div className="dict-cell-val">
                    <Tag
                      className="dict-tag"
                      color={item.status === '0' ? 'success' : 'error'}
                    >
                      {item.status === '0' ? t('layout:notices.active') : t('common:disable')}
                    </Tag>
                  </div>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </Drawer>
  )
}
