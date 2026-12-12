/**
 * 模块说明：状态仓库 / Modules / 字典。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
const useDictStore = defineStore('dict', {
  /**
   * 状态
   * @returns {Object} 处理后得到的对象
   */
  state: () => ({
    dict: [],
  }),
  actions: {
    /**
     * 获取字典
     * @param {unknown} _key - 键
     * @returns {unknown} 当前处理结果
     */
    getDict(_key)
    {
      if (_key == null && _key == '')
      {
        return null
      }
      try
      {
        for (let i = 0; i < this.dict.length; i++)
        {
          if (this.dict[i].key == _key)
          {
            return this.dict[i].value
          }
        }
      }
      catch (e)
      {
        return null
      }
    },
    /**
     * 设置字典
     * @param {unknown} _key - 键
     * @param {unknown} value - 值
     */
    setDict(_key, value)
    {
      if (_key !== null && _key !== '')
      {
        this.dict.push({
          key: _key,
          value: value,
        })
      }
    },
    /**
     * 删除字典
     * @param {unknown} _key - 键
     * @returns {Boolean} 是否满足对应条件
     */
    removeDict(_key)
    {
      let bln = false
      try
      {
        for (let i = 0; i < this.dict.length; i++)
        {
          if (this.dict[i].key == _key)
          {
            this.dict.splice(i, 1)
            return true
          }
        }
      }
      catch (e)
      {
        bln = false
      }
      return bln
    },
    /**
     * 清空字典
     */
    cleanDict()
    {
      this.dict = []
    },
    /**
     * 初始字典
     */
    initDict()
    {
    },
  },
})
export default useDictStore
