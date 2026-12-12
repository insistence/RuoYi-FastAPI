/**
 * 模块说明：工具 / Dynamic标题。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import defaultSettings from '@/settings'
import useSettingsStore from '@/store/modules/settings'
/**
 * 动态修改标题
 */

export function useDynamicTitle()
{
  const settingsStore = useSettingsStore()
  if (settingsStore.dynamicTitle)
  {
    document.title = `${settingsStore.title} - ${defaultSettings.title}`
  }
  else
  {
    document.title = defaultSettings.title
  }
}
