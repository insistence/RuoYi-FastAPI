import { Button, Form, Input, Modal, App } from 'antd'
import { useState } from 'react'
import { LinkOutlined, PlusOutlined } from '@ant-design/icons'
import { useLocalizedFormErrors } from '@/i18n/form'
import { useI18n } from '@/i18n/adapter'
import MenuGlyph from '@/layout/components/MenuGlyph'
import MenuLink from './menu-link'
import { workspaceTones, type MenuEntry } from './data'

interface Shortcut {
  href: string
  title: string
}

const shortcutGlyphs: Record<string, string> = {
  'system/role/index': 'key',
  'monitor/online/index': 'online',
  'system/notice/index': 'message',
  'system/dict/index': 'dict',
  'monitor/server/index': 'server',
  'system/menu/index': 'tree-table',
}

const storageKey = 'react-dashboard-links'

function isSupportedAddress(href: string) {
  try {
    const target = new URL(href, window.location.origin)
    if (/^https?:\/\//i.test(href)) return true
    return (
      href.startsWith('/') && !href.startsWith('//') && target.origin === window.location.origin
    )
  } catch {
    return false
  }
}

function readSavedLinks(): unknown[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

// Earlier versions stored six empty preset links together with the user's links.
function isCustomLink(entry: unknown): entry is Shortcut {
  return (
    typeof entry === 'object' &&
    entry !== null &&
    'href' in entry &&
    typeof entry.href === 'string' &&
    isSupportedAddress(entry.href) &&
    'title' in entry &&
    typeof entry.title === 'string'
  )
}

export default function EditableLinkGroup({ shortcuts }: { shortcuts: MenuEntry[] }) {
  const { t } = useI18n()
  const { message } = App.useApp()
  const [savedLinks, setSavedLinks] = useState(readSavedLinks)
  const links = savedLinks.filter(isCustomLink)
  const [open, setOpen] = useState(false)
  const [form] = Form.useForm<Shortcut>()
  useLocalizedFormErrors(form)
  function add(values: Shortcut) {
    const next = [...readSavedLinks(), { title: values.title.trim(), href: values.href.trim() }]
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      message.error(t('dashboard:saveFailure'))
      return
    }
    setSavedLinks(next)
    setOpen(false)
  }
  return (
    <section className="wb-panel">
      <header className="wb-heading">
        <h2>{t('dashboard:shortcuts')}</h2>
        <Button
          type="text"
          icon={<PlusOutlined />}
          onClick={() => {
            form.resetFields()
            setOpen(true)
          }}
        >
          {t('dashboard:add')}
        </Button>
      </header>
      {shortcuts.length || links.length ? (
        <ul className="wb-shortcut-grid">
          {shortcuts.map((entry) => (
            <li
              key={entry.path}
              className={workspaceTones.get(entry.component)}
            >
              <MenuLink
                href={entry.href}
                className="wb-shortcut"
              >
                <MenuGlyph name={shortcutGlyphs[entry.component] || entry.icon} />
                <span>{entry.title}</span>
              </MenuLink>
            </li>
          ))}
          {links.map((item, index) => (
            <li key={item.href + index}>
              <a
                className="wb-shortcut"
                href={item.href}
                target="_blank"
                rel="noreferrer"
              >
                <LinkOutlined className="wb-custom-icon" />
                <span>{item.title}</span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="wb-empty">{t('dashboard:customLinkHint')}</p>
      )}
      <Modal
        title={t('dashboard:addShortcut')}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        forceRender
      >
        <Form
          form={form}
          layout="vertical"
          validateTrigger="onBlur"
          onFinish={add}
        >
          <Form.Item
            label={t('common:name')}
            name="title"
            rules={[{ required: true, whitespace: true, message: t('dashboard:requiredName') }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            label={t('common:address')}
            name="href"
            rules={[
              {
                validator: async (_, value: string | undefined) => {
                  if (!isSupportedAddress(value?.trim() ?? ''))
                    throw new Error(t('dashboard:invalidAddress'))
                },
              },
            ]}
          >
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </section>
  )
}
