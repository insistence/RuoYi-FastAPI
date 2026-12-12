/**
 * 模块说明：工具 / Generator / Css。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
const styles = {
  'el-rate': '.el-rate{display: inline-block; vertical-align: text-top;}',
  'el-upload': '.el-upload__tip{line-height: 1.2;}',
}
/**
 * 添加样式
 * @param {Array} cssList - 样式列表
 * @param {unknown} el - 组件
 */
function addCss(cssList, el)
{
  const css = styles[el.tag]
  css && cssList.indexOf(css) === -1 && cssList.push(css)
  if (el.children)
  {
    el.children.forEach((el2) => addCss(cssList, el2))
  }
}
/**
 * 生成Up样式
 * @param {unknown} conf - 配置
 * @returns {String} 处理后得到的文本
 */
export function makeUpCss(conf)
{
  const cssList = []
  conf.fields.forEach((el) => addCss(cssList, el))
  return cssList.join('\n')
}
