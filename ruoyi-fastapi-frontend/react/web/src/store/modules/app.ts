import { create } from 'zustand'
const useAppStore = create<{
  sidebarOpened: boolean
  setSidebarOpened: (open: boolean) => void
  toggleSidebar: () => void
}>((set) => ({
  sidebarOpened: true,
  setSidebarOpened: (sidebarOpened) => set({ sidebarOpened }),
  toggleSidebar: () => set((state) => ({ sidebarOpened: !state.sidebarOpened })),
}))
export default useAppStore
