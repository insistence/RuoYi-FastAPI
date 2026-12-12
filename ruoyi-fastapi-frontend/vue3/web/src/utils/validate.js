/**
 * 路径匹配器
 * @param {unknown} pattern - 匹配模式
 * @param {String} path - 路径
 * @returns {Boolean} 是否满足对应条件
 */
export function isPathMatch(pattern, path)
{
  const regexPattern = pattern
    .replace(/([.+^${}()|\[\]\\])/g, '\\$1')
    .replace(/\*\*/g, '__DOUBLE_STAR__')
    .replace(/\*/g, '[^/]*')
    .replace(/__DOUBLE_STAR__/g, '.*')
    .replace(/\?/g, '[^/]')
  const regex = new RegExp(`^${regexPattern}$`)
  return regex.test(path)
}
/**
 * 判断值字符串是否为空
 * @param {unknown} value - 值
 * @returns {Boolean} 是否满足对应条件
 */

export function isEmpty(value)
{
  if (value == null || value == '' || value == undefined || value == 'undefined')
  {
    return true
  }
  return false
}
/**
 * 判断地址是否是http或https
 * @param {String} url - 地址
 * @returns {Boolean} 是否满足对应条件
 */

export function isHttp(url)
{
  return url.indexOf('http://') !== -1 || url.indexOf('https://') !== -1
}
/**
 * 判断路径是否为外链
 * @param {String} path - 路径
 * @returns {Boolean} 是否满足对应条件
 */

export function isExternal(path)
{
  return /^(https?:|mailto:|tel:)/.test(path)
}
/**
 * 校验结果Username
 * @param {unknown} str - 字符串
 * @returns {Boolean} 是否满足对应条件
 */
export function validUsername(str)
{
  const validMap = ['admin', 'editor']
  return validMap.indexOf(str.trim()) >= 0
}
/**
 * 校验结果URL
 * @param {String} url - 地址
 * @returns {Boolean} 是否满足对应条件
 */
export function validURL(url)
{
  const reg =
    /^(https?|ftp):\/\/([a-zA-Z0-9.-]+(:[a-zA-Z0-9.&%$-]+)*@)*((25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9][0-9]?)(\.(25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9]?[0-9])){3}|([a-zA-Z0-9-]+\.)*[a-zA-Z0-9-]+\.(com|edu|gov|int|mil|net|org|biz|arpa|info|name|pro|aero|coop|museum|[a-zA-Z]{2}))(:[0-9]+)*(\/($|[a-zA-Z0-9.,?'\\+&%$#=~_-]+))*$/
  return reg.test(url)
}
/**
 * 校验结果LowerCase
 * @param {unknown} str - 字符串
 * @returns {Boolean} 是否满足对应条件
 */
export function validLowerCase(str)
{
  const reg = /^[a-z]+$/
  return reg.test(str)
}
/**
 * 校验结果UpperCase
 * @param {unknown} str - 字符串
 * @returns {Boolean} 是否满足对应条件
 */
export function validUpperCase(str)
{
  const reg = /^[A-Z]+$/
  return reg.test(str)
}
/**
 * 校验结果Alphabets
 * @param {unknown} str - 字符串
 * @returns {Boolean} 是否满足对应条件
 */
export function validAlphabets(str)
{
  const reg = /^[A-Za-z]+$/
  return reg.test(str)
}
/**
 * 校验结果Email
 * @param {unknown} email - 方法使用的 email
 * @returns {Boolean} 是否满足对应条件
 */
export function validEmail(email)
{
  const reg =
    /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
  return reg.test(email)
}
/**
 * 判断字符串
 * @param {unknown} str - 字符串
 * @returns {Boolean} 是否满足对应条件
 */
export function isString(str)
{
  return typeof str === 'string' || str instanceof String
}
/**
 * 判断数组
 * @param {unknown} arg - 方法使用的 arg
 * @returns {Boolean} 是否满足对应条件
 */
export function isArray(arg)
{
  if (typeof Array.isArray === 'undefined')
  {
    return Object.prototype.toString.call(arg) === '[object Array]'
  }
  return Array.isArray(arg)
}
