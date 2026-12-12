/**
 * 模块说明：组件 / Svg图标 / Svgicon。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import * as components from '@element-plus/icons-vue'
export default
{
  /**
   * 安装
   * @param {unknown} app - 应用
   */
  install: (app) =>
  {
    for (const key in components)
    {
      const componentConfig = components[key]
      app.component(componentConfig.name, componentConfig)
    }
  },
}
