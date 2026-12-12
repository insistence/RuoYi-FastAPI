<style lang="scss" scoped>
</style>

<template>
  <router-view />
</template>

<script>
/**
 * 组件名称：App
 * 功能说明：应用根组件，承载路由页面并同步主题与设备时区
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 事件说明：
 * @event refreshTimezoneOnVisible - 页面重新可见时同步设备时区。
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import useSettingsStore from '@/store/modules/settings'
import { handleThemeStyle } from '@/utils/theme'
import { refreshDeviceTimezone } from '@/utils/time'
/** 页面重新可见时同步设备时区。*/
export default
{
  /**
   * 处理组件挂载
   */
  mounted()
  {
    window.addEventListener('focus', refreshDeviceTimezone)
    document.addEventListener('visibilitychange', this.refreshTimezoneOnVisible)
    nextTick(() =>
    {
      // 初始化主题样式
      handleThemeStyle(useSettingsStore().theme)
    })
  },
  /**
   * 清理组件卸载后的资源
   */
  unmounted()
  {
    window.removeEventListener('focus', refreshDeviceTimezone)
    document.removeEventListener('visibilitychange', this.refreshTimezoneOnVisible)
  },
  methods:
  {
    /**
     * 页面重新可见时同步设备时区。
     */
    refreshTimezoneOnVisible()
    {
      if (document.visibilityState === 'visible')
      {
        refreshDeviceTimezone()
      }
    },
  },
}
</script>
