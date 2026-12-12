/**
 * 模块说明：工具 / 主题。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */

/**
 * 处理主题样式
 * @param {unknown} theme - 主题
 */
export function handleThemeStyle(theme)
{
  const isDark =
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  const primary = isDark ? softenPrimaryForDark(theme) : theme
  document.documentElement.style.setProperty('--el-color-primary', primary)
  for (let i = 1; i <= 9; i++)
  {
    document.documentElement.style.setProperty(
      `--el-color-primary-light-${i}`,
      `${getLightColor(primary, i / 10)}`
    )
  }
  for (let i = 1; i <= 9; i++)
  {
    document.documentElement.style.setProperty(
      `--el-color-primary-dark-${i}`,
      `${getDarkColor(primary, i / 10)}`
    )
  }
}
/**
 * 混合两种十六进制颜色
 * @param {unknown} fg - Fg
 * @param {unknown} bg - Bg
 * @param {unknown} t - T
 * @returns {unknown} 当前处理结果
 */
export function mixHexColors(fg, bg, t)
{
  const a = hexToRgb(String(fg).replace('#', ''))
  const b = hexToRgb(String(bg).replace('#', ''))
  const out = [0, 1, 2].map((i) => Math.round(a[i] * (1 - t) + b[i] * t))
  return rgbToHex(out[0], out[1], out[2])
}
/**
 * 暗色模式下柔化主题色
 * @param {unknown} theme - 主题
 * @returns {unknown} 当前处理结果
 */
export function softenPrimaryForDark(theme)
{
  return mixHexColors(theme, '#2d3036', 0.34)
}
/**
 * hex颜色转rgb颜色
 * @param {unknown} str - 字符串
 * @returns {Array} 处理后得到的列表
 */
export function hexToRgb(str)
{
  str = str.replace('#', '')
  const hexs = str.match(/../g)
  for (let i = 0; i < 3; i++)
  {
    hexs[i] = parseInt(hexs[i], 16)
  }
  return hexs
}
/**
 * rgb颜色转Hex颜色
 * @param {unknown} r - R
 * @param {unknown} g - G
 * @param {unknown} b - B
 * @returns {String} 处理后得到的文本
 */
export function rgbToHex(r, g, b)
{
  const hexs = [r.toString(16), g.toString(16), b.toString(16)]
  for (let i = 0; i < 3; i++)
  {
    if (hexs[i].length == 1)
    {
      hexs[i] = `0${hexs[i]}`
    }
  }
  return `#${hexs.join('')}`
}
/**
 * 变浅颜色值
 * @param {unknown} color - 颜色
 * @param {unknown} level - 级别
 * @returns {unknown} 当前处理结果
 */
export function getLightColor(color, level)
{
  const rgb = hexToRgb(color)
  for (let i = 0; i < 3; i++)
  {
    rgb[i] = Math.floor((255 - rgb[i]) * level + rgb[i])
  }
  return rgbToHex(rgb[0], rgb[1], rgb[2])
}
/**
 * 变深颜色值
 * @param {unknown} color - 颜色
 * @param {unknown} level - 级别
 * @returns {unknown} 当前处理结果
 */
export function getDarkColor(color, level)
{
  const rgb = hexToRgb(color)
  for (let i = 0; i < 3; i++)
  {
    rgb[i] = Math.floor(rgb[i] * (1 - level))
  }
  return rgbToHex(rgb[0], rgb[1], rgb[2])
}
