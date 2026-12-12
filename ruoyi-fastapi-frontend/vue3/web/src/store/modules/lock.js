/**
 * 模块说明：状态仓库 / Modules / Lock。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
const LOCK_KEY = 'screen-lock'
const LOCK_PATH_KEY = 'screen-lock-path'
export const useLockStore = defineStore('lock', {
  /**
   * 状态
   * @returns {Object} 处理后得到的对象
   */
  state: () => ({
    isLock: JSON.parse(localStorage.getItem(LOCK_KEY) || 'false'),
    lockPath: localStorage.getItem(LOCK_PATH_KEY) || '/index',
  }),
  actions: {
    /**
     * 锁定屏幕，同时记录当前路径
     * @param {unknown} currentPath - 当前路径
     */
    lockScreen(currentPath)
    {
      this.lockPath = currentPath || '/index'
      localStorage.setItem(LOCK_PATH_KEY, this.lockPath)
      this.isLock = true
      localStorage.setItem(LOCK_KEY, 'true')
    },
    /**
     * 解锁屏幕，清除路径
     */
    unlockScreen()
    {
      this.isLock = false
      localStorage.setItem(LOCK_KEY, 'false')
      this.lockPath = '/index'
      localStorage.setItem(LOCK_PATH_KEY, '/index')
    },
  },
})
export default useLockStore
