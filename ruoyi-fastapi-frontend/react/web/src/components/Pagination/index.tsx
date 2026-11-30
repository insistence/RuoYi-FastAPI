import { useI18n } from '@/i18n/adapter'
import { t } from '@/i18n'
import '@/assets/styles/components.css'
import { useEffect, useState } from 'react'
import { InputNumber, Pagination as AntPagination, Select } from 'antd'
export default function Pagination({
  total,
  page = 1,
  limit = 20,
  onChange,
  pageSizes = [10, 20, 30, 50],
}: {
  total: number
  page?: number
  limit?: number
  onChange: (query: { pageNum: number; pageSize: number }) => void
  pageSizes?: number[]
}) {
  useI18n()

  const [jump, setJump] = useState<number | null>(page)
  useEffect(() => setJump(page), [page])
  const lastPage = Math.max(1, Math.ceil(total / limit))
  const changePage = (pageNum: number, pageSize = limit) => onChange({ pageNum, pageSize })
  const commitJump = () => {
    const next = Math.max(1, Math.min(lastPage, Math.floor(Number(jump) || 1)))
    setJump(next)
    if (next !== page) changePage(next)
  }
  return (
    total > 0 && (
      <div className="pagination">
        <span className="pagination-total">
          {t('common:total')} {total} {t('common:records')}
        </span>
        <Select
          aria-label={t('components:pagination.rowsPerPage')}
          value={limit}
          options={[...new Set([...pageSizes, limit])]
            .sort((a, b) => a - b)
            .map((value) => ({ value, label: t('components:pagination.valuePage', { value }) }))}
          onChange={(pageSize) => changePage(page * pageSize > total ? 1 : page, pageSize)}
          style={{ width: 128 }}
        />
        <AntPagination
          total={total}
          current={page}
          pageSize={limit}
          showSizeChanger={false}
          onChange={(pageNum) => changePage(pageNum)}
        />
        <span className="pagination-jumper">
          {t('components:pagination.goTo')}{' '}
          <InputNumber
            aria-label={t('components:pagination.page')}
            value={jump}
            min={1}
            max={lastPage}
            controls={false}
            onChange={setJump}
            onPressEnter={commitJump}
            onBlur={commitJump}
          />{' '}
          {t('components:pagination.page')}
        </span>
      </div>
    )
  )
}
