import { localeState } from '@/i18n/adapter'

const numberFormatters = new Map<string, Intl.NumberFormat>()

function formatWithStyle(value: number, style: 'decimal' | 'percent', fractionDigits: number) {
  const locale = localeState.locale
  const key = `${locale}:${style}:${fractionDigits}`
  let formatter = numberFormatters.get(key)
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, {
      style,
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    })
    numberFormatters.set(key, formatter)
  }
  return formatter.format(value)
}

/**
 * 按当前界面语言显示数值及指定的小数位数。
 *
 * @param {number} value 待显示的数值
 * @param {number} [fractionDigits=0] 保留的小数位数
 * @returns {string} 本地化数值
 */
export function formatNumber(value: number, fractionDigits = 0) {
  return formatWithStyle(value, 'decimal', fractionDigits)
}

/**
 * 将监控接口使用的百分数转换为 Intl 使用的比值，保留一位小数。
 *
 * @param {number} value 百分数，例如 25 表示 25%
 * @returns {string} 本地化百分比
 */
export function formatPercentage(value: number) {
  return formatWithStyle(value / 100, 'percent', 1)
}
