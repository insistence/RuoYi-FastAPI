import { t } from '@/i18n/adapter'
import type { MenuGroup } from './menuGroups'

const apps = [
  {
    view: 'system/user/index',
    tone: 'blue',
    describe: () => t('dashboard:apps.users'),
    glyph: 'idcard',
  },
  {
    view: 'system/dept/index',
    tone: 'green',
    describe: () => t('dashboard:apps.departments'),
    glyph: 'apartment',
  },
  {
    view: 'monitor/job/index',
    tone: 'amber',
    describe: () => t('dashboard:apps.jobs'),
    glyph: 'schedule',
  },
  {
    view: 'system/file/index',
    tone: 'purple',
    describe: () => t('dashboard:apps.files'),
    glyph: 'folder-open',
  },
  {
    view: 'monitor/operlog/index',
    tone: 'rose',
    describe: () => t('dashboard:apps.operations'),
    glyph: 'file-search',
  },
  {
    view: 'tool/gen/index',
    tone: 'cyan',
    describe: () => t('dashboard:apps.generator'),
    glyph: 'code',
  },
  {
    view: 'system/role/index',
    tone: 'blue',
    describe: () => t('dashboard:apps.roles'),
    shortcutGlyph: 'key',
  },
  {
    view: 'monitor/online/index',
    tone: 'green',
    describe: () => t('dashboard:apps.sessions'),
    shortcutGlyph: 'online',
  },
  {
    view: 'system/notice/index',
    tone: 'amber',
    describe: () => t('dashboard:apps.notices'),
    shortcutGlyph: 'message',
  },
  {
    view: 'system/dict/index',
    tone: 'purple',
    describe: () => t('dashboard:apps.dictionaries'),
    shortcutGlyph: 'dict',
  },
  {
    view: 'monitor/server/index',
    tone: 'rose',
    describe: () => t('dashboard:apps.server'),
    shortcutGlyph: 'server',
  },
  {
    view: 'system/menu/index',
    tone: 'cyan',
    describe: () => t('dashboard:apps.menus'),
    shortcutGlyph: 'tree-table',
  },
  { view: 'system/post/index', describe: () => t('dashboard:apps.posts') },
  { view: 'system/config/index', describe: () => t('dashboard:apps.settings') },
  { view: 'system/plugin/index', describe: () => t('dashboard:apps.plugins') },
  { view: 'monitor/logininfor/index', describe: () => t('dashboard:apps.signIns') },
]

const byView = new Map(apps.map((app) => [app.view, app]))

export function workspaceEntries(groups: MenuGroup[]) {
  const available = groups.flatMap((group) =>
    group.entries.map((entry) => ({
      entry,
      group,
      app: entry.view ? byView.get(entry.view) : undefined,
    }))
  )
  const used = new Set<string>()
  function pick(preferred: typeof apps) {
    const result: typeof available = []
    const ordered = [
      ...preferred.flatMap((app) => available.find((item) => item.app === app) ?? []),
      ...available,
    ]
    for (const item of ordered) {
      if (used.has(item.entry.path)) continue
      used.add(item.entry.path)
      result.push(item)
      if (result.length === 6) break
    }
    return result
  }
  const featured = pick(apps.filter((app) => app.glyph))
  const shortcuts = pick(apps.filter((app) => app.shortcutGlyph))
  return { featured, shortcuts }
}

export type WorkspaceEntry = ReturnType<typeof workspaceEntries>['featured'][number]
