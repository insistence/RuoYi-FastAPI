import { useI18n } from '@/i18n/adapter'
import { t } from '@/i18n'
import { Button, Input } from 'antd'
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons'
import './style.css'
export default function StringListInput({
  value = [],
  onChange,
  onBlur,
  placeholder = '',
  addText = t('components:oauthWorkspace.addItem'),
}: {
  value?: string[]
  onChange?: (value: string[]) => void
  onBlur?: () => void
  placeholder?: string
  addText?: string
}) {
  useI18n()

  const items = value.length ? value : ['']
  function update(index: number, next: string) {
    const list = [...items]
    list[index] = next
    onChange?.(list)
  }
  return (
    <div className="oauth-string-list">
      {items.map((item, index) => (
        <div
          className="oauth-string-row"
          key={index}
        >
          <Input
            value={item}
            placeholder={placeholder}
            onBlur={onBlur}
            onChange={(event) => update(index, event.target.value)}
            onPressEnter={(event) => {
              event.preventDefault()
              if (item.trim())
                onChange?.([...items.slice(0, index + 1), '', ...items.slice(index + 1)])
            }}
          />
          <Button
            danger
            type="text"
            aria-label={t('components:oauthWorkspace.deleteItemValue', { arg0: index + 1 })}
            icon={<DeleteOutlined />}
            onClick={() => onChange?.(items.filter((_, i) => i !== index))}
          />
        </div>
      ))}
      <Button
        className="oauth-add-row"
        type="link"
        icon={<PlusOutlined />}
        onClick={() => onChange?.([...items, ''])}
      >
        {addText}
      </Button>
    </div>
  )
}
