import { defineStore } from 'pinia'
import Cookies from 'js-cookie'

export type AppSize = 'default' | 'small' | 'large'
export type AppDevice = 'desktop' | 'mobile'

export function readAppSize(): AppSize {
  const size = Cookies.get('size')
  return size === 'small' || size === 'large' ? size : 'default'
}

const useAppStore = defineStore('app', {
  state: () => ({
    sidebar: {
      opened: Cookies.get('sidebarStatus') !== '0',
      withoutAnimation: false,
      hide: false,
    },
    device: 'desktop' as AppDevice,
    size: readAppSize(),
  }),
  actions: {
    toggleSideBar(withoutAnimation = false) {
      if (this.sidebar.hide) {
        return false
      }
      this.sidebar.opened = !this.sidebar.opened
      this.sidebar.withoutAnimation = withoutAnimation
      if (this.sidebar.opened) {
        Cookies.set('sidebarStatus', '1')
      } else {
        Cookies.set('sidebarStatus', '0')
      }
    },
    closeSideBar({ withoutAnimation }: { withoutAnimation: boolean }) {
      Cookies.set('sidebarStatus', '0')
      this.sidebar.opened = false
      this.sidebar.withoutAnimation = withoutAnimation
    },
    toggleDevice(device: AppDevice) {
      this.device = device
    },
    setSize(size: AppSize) {
      this.size = size
      Cookies.set('size', size)
    },
    toggleSideBarHide(status: boolean) {
      this.sidebar.hide = status
    },
  },
})

export default useAppStore
