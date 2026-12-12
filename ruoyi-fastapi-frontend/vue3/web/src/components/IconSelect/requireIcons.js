/**
 * 模块说明：组件 / 图标选择 / 要求图标。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
const icons = []
const modules = import.meta.glob('./../../assets/icons/svg/*.svg')
for (const path in modules)
{
  const p = path.split('assets/icons/svg/')[1].split('.svg')[0]
  icons.push(p)
}
export default icons
