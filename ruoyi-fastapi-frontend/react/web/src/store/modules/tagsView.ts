import type { VisitedView } from '@/types/router/types'
import { create } from 'zustand'
const home: VisitedView = {
  key: '/index',
  fullPath: '/index',
  icon: 'dashboard',
  closable: false,
}
// 仅在开启标签持久化时恢复记录，首页固定保留并过滤无效路径。
function restore(): VisitedView[] {
  try {
    const settings = JSON.parse(localStorage.getItem('react-layout-settings') || 'null')?.state
    if (settings?.tagsViewPersist) {
      const saved = JSON.parse(localStorage.getItem('react-visited-views') || 'null')
      if (saved?.version === 2 && Array.isArray(saved.items))
        return [
          home,
          ...(saved.items as unknown[])
            .filter(
              (item): item is Partial<VisitedView> => typeof item === 'object' && item !== null
            )
            .filter(
              (tag: Partial<VisitedView> | null): tag is VisitedView =>
                !!tag &&
                typeof tag.key === 'string' &&
                tag.key !== '/index' &&
                tag.key?.startsWith('/') &&
                !tag.key.startsWith('//') &&
                !/[\\\u0000-\u001f]/.test(tag.key)
            )
            .map(({ key, fullPath, closable, icon, customTitle }) => ({
              key,
              fullPath:
                typeof fullPath === 'string' && fullPath.split(/[?#]/)[0] === key ? fullPath : key,
              closable: !!closable,
              icon,
              ...(typeof customTitle === 'string' ? { customTitle } : {}),
            })),
        ]
    }
  } catch {}
  return [home]
}
type CloseMode = 'all' | 'others' | 'left' | 'right'
interface TagsState {
  visitedViews: VisitedView[]
  revisions: Record<string, number>
  addView: (view: VisitedView) => void
  reconcileViews: (isValid: (path: string) => boolean) => void
  closeView: (key: string) => void
  closeViews: (key: string, mode: CloseMode) => void
  refresh: (key: string) => void
  reset: () => void
  persistViews: () => void
}
const useTagsViewStore = create<TagsState>((set, get) => ({
  visitedViews: restore(),
  revisions: {},
  // 以路径键复用已有标签，同时允许更新查询参数和标题。
  addView(view) {
    const tags = get().visitedViews
    const prior = tags.find((tag) => tag.key === view.key)
    if (
      prior &&
      prior.fullPath === view.fullPath &&
      (view.customTitle === undefined || prior.customTitle === view.customTitle) &&
      (view.icon === undefined || prior.icon === view.icon)
    )
      return
    set({
      visitedViews: prior
        ? tags.map((tag) => (tag.key === view.key ? { ...tag, ...view } : tag))
        : [...tags, view],
    })
  },
  reconcileViews(isValid) {
    const views = get().visitedViews.filter((view) => view.key === '/index' || isValid(view.key))
    if (views.length !== get().visitedViews.length) set({ visitedViews: views })
  },
  // 固定标签不能通过关闭操作移除。
  closeView(key) {
    set({
      visitedViews: get().visitedViews.filter((tag) => tag.key !== key || !tag.closable),
    })
  },
  // 按左右、其他或全部模式批量关闭，始终保留固定标签。
  closeViews(key, mode) {
    const tags = get().visitedViews
    const index = tags.findIndex((tag) => tag.key === key)
    set({
      visitedViews: tags.filter(
        (tag, i) =>
          !tag.closable ||
          (mode === 'others' && tag.key === key) ||
          (mode === 'left' && i >= index) ||
          (mode === 'right' && i <= index)
      ),
    })
  },
  // 增加页面版本号，让内容区域重新挂载该标签对应的页面。
  refresh(key) {
    set({
      revisions: { ...get().revisions, [key]: (get().revisions[key] || 0) + 1 },
    })
  },
  reset() {
    set({ visitedViews: [home], revisions: {} })
    localStorage.removeItem('react-visited-views')
  },
  persistViews() {
    persistViews(get())
  },
}))
// 标签变化时按当前布局偏好保存或清除持久化记录。
function persistViews(state: Pick<TagsState, 'visitedViews'>) {
  try {
    const settings = JSON.parse(localStorage.getItem('react-layout-settings') || 'null')?.state
    if (settings?.tagsViewPersist)
      localStorage.setItem(
        'react-visited-views',
        JSON.stringify({ version: 2, items: state.visitedViews })
      )
    else localStorage.removeItem('react-visited-views')
  } catch {}
}
useTagsViewStore.subscribe(persistViews)
export default useTagsViewStore
