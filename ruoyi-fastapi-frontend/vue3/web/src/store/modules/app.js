/**
 * 模块说明：状态仓库 / Modules / 应用。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import Cookies from 'js-cookie'
const useAppStore = defineStore('app', {
  /**
   * 状态
   * @returns {Object} 处理后得到的对象
   */
  state: () => ({
    sidebar: {
      opened: Cookies.get('sidebarStatus') ? !!+Cookies.get('sidebarStatus') : true,
      withoutAnimation: false,
      hide: false,
    },
    device: 'desktop',
    size: Cookies.get('size') || 'default',
  }),
  actions: {
    /**
     * 切换侧边栏
     * @param {unknown} withoutAnimation - Without动画
     * @returns {Boolean} 是否满足对应条件
     */
    toggleSideBar(withoutAnimation)
    {
      if (this.sidebar.hide)
      {
        return false
      }
      this.sidebar.opened = !this.sidebar.opened
      this.sidebar.withoutAnimation = withoutAnimation
      if (this.sidebar.opened)
      {
        Cookies.set('sidebarStatus', 1)
      }
      else
      {
        Cookies.set('sidebarStatus', 0)
      }
    },
    /**
     * 关闭侧边栏
     * @param {Object} options - 选项
     */
    closeSideBar({ withoutAnimation })
    {
      Cookies.set('sidebarStatus', 0)
      this.sidebar.opened = false
      this.sidebar.withoutAnimation = withoutAnimation
    },
    /**
     * 切换设备类型
     * @param {unknown} device - 设备类型
     */
    toggleDevice(device)
    {
      this.device = device
    },
    /**
     * 设置大小
     * @param {unknown} size - 大小
     */
    setSize(size)
    {
      this.size = size
      Cookies.set('size', size)
    },
    /**
     * 切换侧边栏隐藏
     * @param {unknown} status - 状态
     */
    toggleSideBarHide(status)
    {
      this.sidebar.hide = status
    },
  },
})
export default useAppStore
