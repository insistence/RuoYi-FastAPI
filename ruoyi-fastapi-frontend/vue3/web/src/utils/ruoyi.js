/**
 * 模块说明：工具 / Ruoyi。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import { formatBusinessTime, normalizeRangeBoundary } from '@/utils/time'
/**
 * 日期格式化
 * @param {unknown} time - 时间
 * @param {unknown} pattern - 匹配模式
 * @returns {unknown} 当前处理结果
 */
export function parseTime(time, pattern)
{
  return formatBusinessTime(time, pattern)
}
/**
 * 表单重置
 * @param {unknown} refName - 引用名称
 */
export function resetForm(refName)
{
  if (this.$refs[refName])
  {
    this.$refs[refName].resetFields()
  }
}
/**
 * 添加日期范围
 * @param {Object} params - 参数
 * @param {unknown} dateRange - 日期范围
 * @param {unknown} propName - 属性名称
 * @returns {unknown} 当前处理结果
 */
export function addDateRange(params, dateRange, propName)
{
  const search = params
  dateRange = Array.isArray(dateRange) ? dateRange : []
  if (typeof propName === 'undefined')
  {
    search['beginTime'] = normalizeRangeBoundary(dateRange[0])
    search['endTime'] = normalizeRangeBoundary(dateRange[1])
  }
  else
  {
    search[`begin${propName}`] = normalizeRangeBoundary(dateRange[0])
    search[`end${propName}`] = normalizeRangeBoundary(dateRange[1])
  }
  return search
}
/**
 * 回显数据字典
 * @param {unknown} datas - Datas
 * @param {unknown} value - 值
 * @returns {String} 处理后得到的文本
 */
export function selectDictLabel(datas, value)
{
  if (value === undefined)
  {
    return ''
  }
  const actions = []
  Object.keys(datas).some((key) =>
  {
    if (datas[key].value == `${value}`)
    {
      actions.push(datas[key].label)
      return true
    }
  })
  if (actions.length === 0)
  {
    actions.push(value)
  }
  return actions.join('')
}
/**
 * 回显数据字典（字符串数组）
 * @param {unknown} datas - Datas
 * @param {unknown} value - 值
 * @param {unknown} separator - 分隔符
 * @returns {unknown} 当前处理结果
 */
export function selectDictLabels(datas, value, separator)
{
  if (value === undefined || value.length === 0)
  {
    return ''
  }
  if (Array.isArray(value))
  {
    value = value.join(',')
  }
  const actions = []
  const currentSeparator = undefined === separator ? ',' : separator
  const temp = value.split(currentSeparator)
  Object.keys(value.split(currentSeparator)).some((val) =>
  {
    let match = false
    Object.keys(datas).some((key) =>
    {
      if (datas[key].value == `${temp[val]}`)
      {
        actions.push(datas[key].label + currentSeparator)
        match = true
      }
    })
    if (!match)
    {
      actions.push(temp[val] + currentSeparator)
    }
  })
  return actions.join('').substring(0, actions.join('').length - 1)
}
/**
 * 字符串格式化(%s )
 * @param {unknown} str - 字符串
 * @returns {unknown} 当前处理结果
 */
export function sprintf(str)
{
  const args = arguments
  let flag = true,
    i = 1
  str = str.replace(/%s/g, function ()
  {
    const arg = args[i++]
    if (typeof arg === 'undefined')
    {
      flag = false
      return ''
    }
    return arg
  })
  return flag ? str : ''
}
/**
 * 转换字符串，undefined,null等转化为""
 * @param {unknown} str - 字符串
 * @returns {unknown} 当前处理结果
 */
export function parseStrEmpty(str)
{
  if (!str || str == 'undefined' || str == 'null')
  {
    return ''
  }
  return str
}
/**
 * 数据合并
 * @param {unknown} source - 来源
 * @param {Object} target - 目标
 * @returns {unknown} 当前处理结果
 */
export function mergeRecursive(source, target)
{
  for (const p in target)
  {
    try
    {
      if (target[p].constructor == Object)
      {
        source[p] = mergeRecursive(source[p], target[p])
      }
      else
      {
        source[p] = target[p]
      }
    }
    catch (e)
    {
      source[p] = target[p]
    }
  }
  return source
}
/**
 * 构造树型结构数据
 * @param {unknown} data - 数据源
 * @param {String|Number} id - 标识字段 默认 '标识'
 * @param {String|Number} parentId - 父节点字段 默认 'parent标识'
 * @param {unknown} children - 孩子节点字段 默认 'children'
 * @returns {Array} 处理后得到的列表
 */
export function handleTree(data, id, parentId, children)
{
  const config = {
    id: id || 'id',
    parentId: parentId || 'parentId',
    childrenList: children || 'children',
  }
  const childrenListMap = {}
  const nodeIds = {}
  const tree = []
  for (let d of data)
  {
    const parentId = d[config.parentId]
    if (childrenListMap[parentId] == null)
    {
      childrenListMap[parentId] = []
    }
    nodeIds[d[config.id]] = d
    childrenListMap[parentId].push(d)
  }
  for (let d of data)
  {
    const parentId = d[config.parentId]
    if (nodeIds[parentId] == null)
    {
      tree.push(d)
    }
  }
  for (let t of tree)
  {
    adaptToChildrenList(t)
  }
  /**
   * Adapt目标子项列表
   * @param {unknown} o - O
   */
  function adaptToChildrenList(o)
  {
    if (childrenListMap[o[config.id]] !== null)
    {
      o[config.childrenList] = childrenListMap[o[config.id]]
    }
    if (o[config.childrenList])
    {
      for (let c of o[config.childrenList])
      {
        adaptToChildrenList(c)
      }
    }
  }
  return tree
}
/**
 * 参数处理
 * @param {Object} params - 参数
 * @returns {String} 处理后得到的文本
 */
export function tansParams(params)
{
  let result = ''
  for (const propName of Object.keys(params))
  {
    const value = params[propName]
    const part = `${encodeURIComponent(propName)}=`
    if (value !== null && value !== '' && typeof value !== 'undefined')
    {
      if (Array.isArray(value))
      {
        for (const item of value)
        {
          if (item !== null && item !== '' && typeof item !== 'undefined')
          {
            result += `${part + encodeURIComponent(item)}&`
          }
        }
      }
      else if (typeof value === 'object')
      {
        for (const key of Object.keys(value))
        {
          if (value[key] !== null && value[key] !== '' && typeof value[key] !== 'undefined')
          {
            const params = `${propName}[${key}]`
            const subPart = `${encodeURIComponent(params)}=`
            result += `${subPart + encodeURIComponent(value[key])}&`
          }
        }
      }
      else
      {
        result += `${part + encodeURIComponent(value)}&`
      }
    }
  }
  return result
}
/**
 * 返回项目路径
 * @param {unknown} p - P
 * @returns {unknown} 当前处理结果
 */
export function getNormalPath(p)
{
  if (p.length === 0 || !p || p == 'undefined')
  {
    return p
  }
  const res = p.replace('//', '/')
  if (res[res.length - 1] === '/')
  {
    return res.slice(0, res.length - 1)
  }
  return res
}
/**
 * 验证是否为blob格式
 * @param {unknown} data - 数据
 * @returns {Boolean} 是否满足对应条件
 */
export function blobValidate(data)
{
  return data.type !== 'application/json'
}
