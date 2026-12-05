import { t } from '@/i18n/adapter'
import { loadView } from '@/store/modules/permission'
import type { MenuEntry, MenuGroup } from './menuGroups'

const apps = [
  {
    view: 'system/user/index',
    tone: 'blue',
    describe: () => t('dashboard:apps.users'),
    placement: 'featured',
  },
  {
    view: 'system/dept/index',
    tone: 'green',
    describe: () => t('dashboard:apps.departments'),
    placement: 'featured',
  },
  {
    view: 'monitor/job/index',
    tone: 'amber',
    describe: () => t('dashboard:apps.jobs'),
    placement: 'featured',
  },
  {
    view: 'system/file/index',
    tone: 'purple',
    describe: () => t('dashboard:apps.files'),
    placement: 'featured',
  },
  {
    view: 'monitor/operlog/index',
    tone: 'rose',
    describe: () => t('dashboard:apps.operations'),
    placement: 'featured',
  },
  {
    view: 'tool/gen/index',
    tone: 'cyan',
    describe: () => t('dashboard:apps.generator'),
    placement: 'featured',
  },
  {
    view: 'system/role/index',
    tone: 'blue',
    describe: () => t('dashboard:apps.roles'),
    placement: 'shortcut',
  },
  {
    view: 'monitor/online/index',
    tone: 'green',
    describe: () => t('dashboard:apps.sessions'),
    placement: 'shortcut',
  },
  {
    view: 'system/notice/index',
    tone: 'amber',
    describe: () => t('dashboard:apps.notices'),
    placement: 'shortcut',
  },
  {
    view: 'system/dict/index',
    tone: 'purple',
    describe: () => t('dashboard:apps.dictionaries'),
    placement: 'shortcut',
  },
  {
    view: 'monitor/server/index',
    tone: 'rose',
    describe: () => t('dashboard:apps.server'),
    placement: 'shortcut',
  },
  {
    view: 'system/menu/index',
    tone: 'cyan',
    describe: () => t('dashboard:apps.menus'),
    placement: 'shortcut',
  },
  { view: 'system/post/index', describe: () => t('dashboard:apps.posts') },
  { view: 'system/config/index', describe: () => t('dashboard:apps.settings') },
  { view: 'system/plugin/index', describe: () => t('dashboard:apps.plugins') },
  { view: 'monitor/logininfor/index', describe: () => t('dashboard:apps.signIns') },
]

// The permission store retains each page's loader even when an administrator renames its menu URL.
const byView = new Map<MenuEntry['view'], (typeof apps)[number]>()
for (const app of apps) {
  const loader = loadView(app.view)
  if (loader) byView.set(loader, app)
}

export function workspaceEntries(groups: MenuGroup[]) {
  const available = groups.flatMap((group) =>
    group.entries.map((entry) => ({ entry, group, app: byView.get(entry.view) }))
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
  const featured = pick(apps.filter((app) => app.placement === 'featured'))
  const shortcuts = pick(apps.filter((app) => app.placement === 'shortcut'))
  return { featured, shortcuts }
}

export type WorkspaceEntry = ReturnType<typeof workspaceEntries>['featured'][number]
