/**
 * 模块说明：工具 / 索引。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import { parseTime } from './ruoyi'
/**
 * 表格时间格式化
 * @param {unknown} cellValue - Cell值
 * @returns {unknown} 当前处理结果
 */
export function formatDate(cellValue)
{
  return parseTime(cellValue) || ''
}
/**
 * 格式化时间
 * @param {unknown} time - 时间
 * @param {unknown} option - 选项
 * @returns {string} 当前处理结果
 */
export function formatTime(time, option)
{
  const formattedTime = parseTime(time, option || '{m}月{d}日{h}时{i}分')
  if (!formattedTime) return ''
  time = new Date(time).getTime()
  const now = Date.now()
  const diff = (now - time) / 1000
  if (diff < 30)
  {
    return '刚刚'
  }
  else if (diff < 3600)
  {
    // less 1 hour
    return `${Math.ceil(diff / 60)}分钟前`
  }
  else if (diff < 3600 * 24)
  {
    return `${Math.ceil(diff / 3600)}小时前`
  }
  else if (diff < 3600 * 24 * 2)
  {
    return '1天前'
  }
  return formattedTime
}
/**
 * 获取查询对象
 * @param {String} url - 地址
 * @returns {Object} 处理后得到的对象
 */
export function getQueryObject(url)
{
  url = url == null ? window.location.href : url
  const search = url.substring(url.lastIndexOf('?') + 1)
  const obj = {}
  const reg = /([^?&=]+)=([^?&=]*)/g
  search.replace(reg, (rs, $1, $2) =>
  {
    const name = decodeURIComponent($1)
    let val = decodeURIComponent($2)
    val = String(val)
    obj[name] = val
    return rs
  })
  return obj
}
/**
 * Byte长度
 * @param {unknown} str - 字符串
 * @returns {number} output 值
 */
export function byteLength(str)
{
  // returns the byte length of an utf8 string
  let s = str.length
  for (let i = str.length - 1; i >= 0; i--)
  {
    const code = str.charCodeAt(i)
    if (code > 0x7f && code <= 0x7ff) s++
    else if (code > 0x7ff && code <= 0xffff) s += 2
    if (code >= 0xdc00 && code <= 0xdfff) i--
  }
  return s
}
/**
 * Clean数组
 * @param {unknown} actual - 方法使用的 actual
 * @returns {Array} 处理后得到的列表
 */
export function cleanArray(actual)
{
  const newArray = []
  for (let i = 0; i < actual.length; i++)
  {
    if (actual[i])
    {
      newArray.push(actual[i])
    }
  }
  return newArray
}
/**
 * Param
 * @param {unknown} json - 方法使用的 json
 * @returns {Array} 处理后得到的列表
 */
export function param(json)
{
  if (!json) return ''
  return cleanArray(
    Object.keys(json).map((key) =>
    {
      if (json[key] === undefined) return ''
      return `${encodeURIComponent(key)}=${encodeURIComponent(json[key])}`
    })
  ).join('&')
}
/**
 * Param2对象
 * @param {String} url - 地址
 * @returns {Object} 处理后得到的对象
 */
export function param2Obj(url)
{
  const search = decodeURIComponent(url.split('?')[1]).replace(/\+/g, ' ')
  if (!search)
  {
    return {}
  }
  const obj = {}
  const searchArr = search.split('&')
  searchArr.forEach((v) =>
  {
    const index = v.indexOf('=')
    if (index !== -1)
    {
      const name = v.substring(0, index)
      const val = v.substring(index + 1, v.length)
      obj[name] = val
    }
  })
  return obj
}
/**
 * Html2文本
 * @param {unknown} val - 方法使用的 val
 * @returns {string} 当前处理结果
 */
export function html2Text(val)
{
  const div = document.createElement('div')
  div.innerHTML = val
  return div.textContent || div.innerText
}
/**
 * Merges two objects, giving the 最近 one precedence
 * @param {Object} target - 方法使用的 target
 * @param {unknown} source - 数据源
 * @returns {Object} 处理后得到的对象
 */

export function objectMerge(target, source)
{
  if (typeof target !== 'object')
  {
    target = {}
  }
  if (Array.isArray(source))
  {
    return source.slice()
  }
  Object.keys(source).forEach((property) =>
  {
    const sourceProperty = source[property]
    if (typeof sourceProperty === 'object')
    {
      target[property] = objectMerge(target[property], sourceProperty)
    }
    else
    {
      target[property] = sourceProperty
    }
  })
  return target
}
/**
 * 切换类名
 * @param {unknown} element - 元素
 * @param {unknown} className - 类名名称
 */
export function toggleClass(element, className)
{
  if (!element || !className)
  {
    return
  }
  let classString = element.className
  const nameIndex = classString.indexOf(className)
  if (nameIndex === -1)
  {
    classString += `${className}`
  }
  else
  {
    classString =
      classString.substr(0, nameIndex) + classString.substr(nameIndex + className.length)
  }
  element.className = classString
}
/**
 * 获取时间
 * @param {String} type - 类型
 * @returns {Date} 当前处理结果
 */
export function getTime(type)
{
  if (type === 'start')
  {
    return new Date().getTime() - 3600 * 1000 * 24 * 90
  }
  else
  {
    return new Date(new Date().toDateString())
  }
}
/**
 * Debounce
 * @param {unknown} func - 方法使用的 func
 * @param {unknown} wait - 方法使用的 wait
 * @param {Boolean} immediate - 方法使用的 immediate
 * @returns {Function} 当前处理结果
 */
export function debounce(func, wait, immediate)
{
  let timeout, args, context, timestamp, result
  /**
   * Later
   */
  const later = function ()
  {
    // 据上一次触发时间间隔
    const last = +new Date() - timestamp
    // 上次被包装函数被调用时间间隔 last 小于设定时间间隔 wait
    // 上次被包装函数被调用时间间隔 last 小于设定时间间隔 wait
    if (last < wait && last > 0)
    {
      timeout = setTimeout(later, wait - last)
    }
    else
    {
      timeout = null
      // 如果设定为immediate===true，因为开始边界已经调用过了此处无需调用
      // 如果设定为immediate===true，因为开始边界已经调用过了此处无需调用
      if (!immediate)
      {
        result = func.apply(context, args)
        if (!timeout) context = args = null
      }
    }
  }
  return function (...args)
  {
    context = this
    timestamp = +new Date()
    const callNow = immediate && !timeout
    // 如果延时不存在，重新设定延时
    // 如果延时不存在，重新设定延时
    if (!timeout) timeout = setTimeout(later, wait)
    if (callNow)
    {
      result = func.apply(context, args)
      context = args = null
    }
    return result
  }
}
/**
 * This 是否 just a simple 版本 of deep 副本 是否存在 a lot of edge cases bug If you want 目标 use a perfect deep 副本, use lodash's _.cloneDeep
 * @param {unknown} source - 数据源
 * @returns {Object} 处理后得到的对象
 */
export function deepClone(source)
{
  if (!source && typeof source !== 'object')
  {
    throw new Error('error arguments', 'deepClone')
  }
  const targetObj = source.constructor === Array ? [] : {}
  Object.keys(source).forEach((keys) =>
  {
    if (source[keys] && typeof source[keys] === 'object')
    {
      targetObj[keys] = deepClone(source[keys])
    }
    else
    {
      targetObj[keys] = source[keys]
    }
  })
  return targetObj
}
/**
 * UniqueArr
 * @param {unknown} arr - 方法使用的 arr
 * @returns {Array} 处理后得到的列表
 */
export function uniqueArr(arr)
{
  return Array.from(new Set(arr))
}
/**
 * 创建Unique字符串
 * @returns {string} 当前处理结果
 */
export function createUniqueString()
{
  const timestamp = `${+new Date()}`
  const randomNum = `${parseInt((1 + Math.random()) * 65536)}`
  return (+(randomNum + timestamp)).toString(32)
}
/**
 * 检查 if an 元素 是否存在 a 类名
 * @param {unknown} ele - Ele
 * @param {unknown} cls - 方法使用的 cls
 * @returns {boolean} 当前处理结果
 */
export function hasClass(ele, cls)
{
  return !!ele.className.match(new RegExp(`(\\s|^)${cls}(\\s|$)`))
}
/**
 * 添加 类名 目标 元素
 * @param {unknown} ele - Ele
 * @param {unknown} cls - 方法使用的 cls
 */
export function addClass(ele, cls)
{
  if (!hasClass(ele, cls)) ele.className += ` ${cls}`
}
/**
 * 移除 类名 from 元素
 * @param {unknown} ele - Ele
 * @param {unknown} cls - 方法使用的 cls
 */
export function removeClass(ele, cls)
{
  if (hasClass(ele, cls))
  {
    const reg = new RegExp(`(\\s|^)${cls}(\\s|$)`)
    ele.className = ele.className.replace(reg, ' ')
  }
}
/**
 * 生成映射
 * @param {unknown} str - 字符串
 * @param {unknown} expectsLowerCase - ExpectsLowerCase
 * @returns {Function} 当前处理结果
 */
export function makeMap(str, expectsLowerCase)
{
  const map = Object.create(null)
  const list = str.split(',')
  for (let i = 0; i < list.length; i++)
  {
    map[list[i]] = true
  }
  return expectsLowerCase ? (val) => map[val.toLowerCase()] : (val) => map[val]
}
export const exportDefault = 'export default '
export const beautifierConf = {
  html: {
    indent_size: '2',
    indent_char: ' ',
    max_preserve_newlines: '-1',
    preserve_newlines: false,
    keep_array_indentation: false,
    break_chained_methods: false,
    indent_scripts: 'separate',
    brace_style: 'end-expand',
    space_before_conditional: true,
    unescape_strings: false,
    jslint_happy: false,
    end_with_newline: true,
    wrap_line_length: '110',
    indent_inner_html: true,
    comma_first: false,
    e4x: true,
    indent_empty_lines: true,
  },
  js: {
    indent_size: '2',
    indent_char: ' ',
    max_preserve_newlines: '-1',
    preserve_newlines: false,
    keep_array_indentation: false,
    break_chained_methods: false,
    indent_scripts: 'normal',
    brace_style: 'end-expand',
    space_before_conditional: true,
    unescape_strings: false,
    jslint_happy: true,
    end_with_newline: true,
    wrap_line_length: '110',
    indent_inner_html: true,
    comma_first: false,
    e4x: true,
    indent_empty_lines: true,
  },
}
/**
 * 首字母大小
 * @param {unknown} str - 字符串
 * @returns {String} 处理后得到的文本
 */
export function titleCase(str)
{
  return str.replace(/( |^)[a-z]/g, (L) => L.toUpperCase())
}
/**
 * 下划转驼峰
 * @param {unknown} str - 字符串
 * @returns {String} 处理后得到的文本
 */
export function camelCase(str)
{
  return str.replace(/_[a-z]/g, (str1) => str1.substr(-1).toUpperCase())
}
/**
 * 判断编号字符串
 * @param {unknown} str - 字符串
 * @returns {Boolean} 是否满足对应条件
 */
export function isNumberStr(str)
{
  return /^[+-]?(0|([1-9]\d*))(\.\d+)?$/g.test(str)
}
