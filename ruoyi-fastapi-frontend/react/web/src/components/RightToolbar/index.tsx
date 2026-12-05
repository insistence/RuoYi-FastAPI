import { useI18n } from '@/i18n/adapter'
import { t } from '@/i18n'
import '@/assets/styles/components.css'
import { useEffect, useRef, useState } from 'react'
import { Button, Checkbox, Divider, Modal, Popover, Space, Tooltip, Transfer } from 'antd'
import { SearchOutlined, ReloadOutlined, SettingOutlined } from '@ant-design/icons'

interface VisibilityColumn {
  label: string
  visible?: boolean
}
type Columns = VisibilityColumn[] | Record<string, VisibilityColumn>
interface ToolbarProps<C extends Columns> {
  showSearch?: boolean
  onShowSearch?: (value: boolean) => void
  onQuery?: () => void
  search?: boolean
  columns?: C
  onColumnsChange?: (columns: C) => void
  showColumnsType?: string
  gutter?: number
  storageKey?: string
}
const noColumns = {}
export default function RightToolbar<C extends Columns>({
  showSearch = true,
  onShowSearch,
  onQuery,
  search = true,
  columns,
  onColumnsChange,
  showColumnsType = 'checkbox',
  gutter = 0,
  storageKey = '',
}: ToolbarProps<C>) {
  useI18n()

  const [open, setOpen] = useState(false)
  const restoredKey = useRef<string | undefined>(undefined)
  const entries = Object.entries<VisibilityColumn>(columns || noColumns)
  const hidden = entries.filter(([, column]) => column.visible === false).map(([key]) => key)
  function change(hiddenKeys: React.Key[]) {
    const next = Object.fromEntries(
      entries.map(([key, column]) => [key, { ...column, visible: !hiddenKeys.includes(key) }])
    )
    onColumnsChange?.((Array.isArray(columns) ? Object.values(next) : next) as C)
    if (storageKey) {
      try {
        localStorage.setItem(
          storageKey,
          JSON.stringify(
            Object.fromEntries(Object.entries(next).map(([key, col]) => [key, col.visible]))
          )
        )
      } catch {}
    }
  }
  useEffect(() => {
    if (!storageKey || restoredKey.current === storageKey || !entries.length) return
    restoredKey.current = storageKey
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null')
      if (saved && typeof saved === 'object') {
        const next = Object.fromEntries(
          entries.map(([key, column]) => [
            key,
            { ...column, visible: typeof saved[key] === 'boolean' ? saved[key] : column.visible },
          ])
        )
        onColumnsChange?.((Array.isArray(columns) ? Object.values(next) : next) as C)
      }
    } catch {}
  }, [storageKey, columns, onColumnsChange, entries.length])
  const columnButton = (
    <Button
      aria-label={t('components:tableToolbar.columnVisibility')}
      icon={<SettingOutlined />}
      onClick={showColumnsType === 'transfer' ? () => setOpen(true) : undefined}
    />
  )
  return (
    <>
      <Space
        className="right-toolbar"
        style={{ marginRight: gutter / 2 }}
      >
        {search && (
          <Tooltip
            title={
              showSearch
                ? t('components:tableToolbar.hideSearch')
                : t('components:tableToolbar.showSearch')
            }
          >
            <Button
              aria-label={t('components:tableToolbar.toggleSearch')}
              aria-pressed={showSearch}
              type={showSearch ? 'primary' : 'default'}
              icon={<SearchOutlined />}
              onClick={() => onShowSearch?.(!showSearch)}
            />
          </Tooltip>
        )}
        <Tooltip title={t('layout:tags.refresh')}>
          <Button
            aria-label={t('components:tableToolbar.refreshList')}
            icon={<ReloadOutlined />}
            onClick={onQuery}
          />
        </Tooltip>
        {!!entries.length && (
          <Tooltip title={t('components:tableToolbar.columnVisibility')}>
            {showColumnsType === 'transfer' ? (
              columnButton
            ) : (
              <Popover
                trigger="click"
                content={
                  <div className="column-choices">
                    <Checkbox
                      checked={!hidden.length}
                      indeterminate={hidden.length > 0 && hidden.length < entries.length}
                      onChange={(event) =>
                        change(event.target.checked ? [] : entries.map(([key]) => key))
                      }
                    >
                      {t('components:tableToolbar.columns')}
                    </Checkbox>
                    <Divider style={{ margin: '8px 0' }} />
                    <Space orientation="vertical">
                      {entries.map(([key, column]) => (
                        <Checkbox
                          key={key}
                          checked={column.visible !== false}
                          onChange={(event) =>
                            change(
                              event.target.checked
                                ? hidden.filter((item) => item !== key)
                                : [...hidden, key]
                            )
                          }
                        >
                          {column.label}
                        </Checkbox>
                      ))}
                    </Space>
                  </div>
                }
              >
                {columnButton}
              </Popover>
            )}
          </Tooltip>
        )}
      </Space>
      <Modal
        width="50%"
        title={t('components:tableToolbar.showHide')}
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
      >
        <Transfer
          titles={[t('components:tableToolbar.show'), t('components:tableToolbar.hide')]}
          dataSource={entries.map(([key, column]) => ({ key, title: column.label }))}
          targetKeys={hidden}
          render={(item) => item.title}
          onChange={change}
        />
      </Modal>
    </>
  )
}
