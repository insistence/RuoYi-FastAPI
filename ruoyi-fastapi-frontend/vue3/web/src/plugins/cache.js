/**
 * 模块说明：插件 / 缓存。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
const sessionCache = {
  /**
   * 更新  的值
   * @param {String|Number} key - 键
   * @param {unknown} value - 值
   */
  set(key, value)
  {
    if (!sessionStorage)
    {
      return
    }
    if (key != null && value != null)
    {
      sessionStorage.setItem(key, value)
    }
  },
  /**
   * 读取  的当前值
   * @param {String|Number} key - 键
   * @returns {unknown} 当前处理结果
   */
  get(key)
  {
    if (!sessionStorage)
    {
      return null
    }
    if (key == null)
    {
      return null
    }
    return sessionStorage.getItem(key)
  },
  /**
   * 设置JSON
   * @param {String|Number} key - 键
   * @param {unknown} jsonValue - JSON值
   */
  setJSON(key, jsonValue)
  {
    if (jsonValue != null)
    {
      this.set(key, JSON.stringify(jsonValue))
    }
  },
  /**
   * 获取JSON
   * @param {String|Number} key - 键
   * @returns {unknown} 当前处理结果
   */
  getJSON(key)
  {
    const value = this.get(key)
    if (value != null)
    {
      return JSON.parse(value)
    }
    return null
  },
  /**
   * 移除
   * @param {String|Number} key - 键
   */
  remove(key)
  {
    sessionStorage.removeItem(key)
  },
}
const localCache = {
  /**
   * 更新  的值
   * @param {String|Number} key - 键
   * @param {unknown} value - 值
   */
  set(key, value)
  {
    if (!localStorage)
    {
      return
    }
    if (key != null && value != null)
    {
      localStorage.setItem(key, value)
    }
  },
  /**
   * 读取  的当前值
   * @param {String|Number} key - 键
   * @returns {unknown} 当前处理结果
   */
  get(key)
  {
    if (!localStorage)
    {
      return null
    }
    if (key == null)
    {
      return null
    }
    return localStorage.getItem(key)
  },
  /**
   * 设置JSON
   * @param {String|Number} key - 键
   * @param {unknown} jsonValue - JSON值
   */
  setJSON(key, jsonValue)
  {
    if (jsonValue != null)
    {
      this.set(key, JSON.stringify(jsonValue))
    }
  },
  /**
   * 获取JSON
   * @param {String|Number} key - 键
   * @returns {unknown} 当前处理结果
   */
  getJSON(key)
  {
    const value = this.get(key)
    if (value != null)
    {
      return JSON.parse(value)
    }
    return null
  },
  /**
   * 移除
   * @param {String|Number} key - 键
   */
  remove(key)
  {
    localStorage.removeItem(key)
  },
}
export default
{
  session: sessionCache,
  local: localCache,
}
