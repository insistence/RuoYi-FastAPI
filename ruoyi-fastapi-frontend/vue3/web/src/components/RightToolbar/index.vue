<style lang="scss" scoped>
:deep(.el-transfer__button) { display: block; margin-left: 0px; border-radius: 50%; }
:deep(.el-transfer__button:first-child) { margin-bottom: 10px; }
:deep(.el-dropdown-menu__item) { padding: 0 17px; line-height: 30px; }
.check-line { width: 90%; height: 1px; margin: 3px auto; background-color: #ccc; }
</style>

<template>
  <div class="top-right-btn" :style="style">
    <el-row>
      <el-tooltip
        class="item"
        v-if="search"
        effect="dark"
        :content="showSearch ? '隐藏搜索' : '显示搜索'"
        placement="top">
        <el-button
          circle
          icon="Search"
          @click="toggleSearch()" />
      </el-tooltip>
      <el-tooltip
        class="item"
        effect="dark"
        content="刷新"
        placement="top">
        <el-button
          circle
          icon="Refresh"
          @click="refresh()" />
      </el-tooltip>
      <el-tooltip
        class="item"
        v-if="Object.keys(columns).length > 0"
        effect="dark"
        content="显隐列"
        placement="top">
        <el-button
          v-if="showColumnsType == 'transfer'"
          circle
          icon="Menu"
          @click="showColumn()" />
        <el-dropdown
          v-if="showColumnsType == 'checkbox'"
          style="padding-left: 12px"
          trigger="click"
          :hide-on-click="false">
          <el-button circle icon="Menu" />
          <template #dropdown>
            <el-dropdown-menu>
              <!-- 全选/反选 按钮 -->
              <el-dropdown-item>
                <el-checkbox
                  v-model="isChecked"
                  :indeterminate="isIndeterminate"
                  @change="toggleCheckAll">
                  列展示
                </el-checkbox>
              </el-dropdown-item>
              <div class="check-line"></div>
              <template :key="item.key" v-for="(item, key) in columns">
                <el-dropdown-item>
                  <el-checkbox
                    v-model="item.visible"
                    :label="item.label"
                    @change="checkboxChange($event, key)" />
                </el-dropdown-item>
              </template>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </el-tooltip>
    </el-row>
    <el-dialog
      v-model="open"
      :title="title"
      append-to-body>
      <el-transfer
        v-model="value"
        :titles="['显示', '隐藏']"
        :data="transferData"
        @change="dataChange"></el-transfer>
    </el-dialog>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：提供表格查询区切换、刷新和列显隐配置
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Boolean}      showSearch      - 是否显示检索条件
 * @prop {Array|Object} columns         - 显隐列信息（数组格式、对象格式）
 * @prop {Boolean}      search          - 是否显示检索图标
 * @prop {String}       showColumnsType - 显隐列类型（转移穿梭框、复选复选框）
 * @prop {Number}       gutter          - 右外边距
 * @prop {String}       storageKey      - 列显隐状态记忆的 local存储 键（传入则启用记忆，不传则不记忆）
 *
 * 变量说明：
 * @data {Array}   value - 显隐数据
 * @data {String}  title - 弹出层标题
 * @data {Boolean} open  - 是否显示弹出层
 *
 * 事件说明：
 * @event toggleSearch   - 切换搜索
 * @event animateSearch  - Animate搜索
 * @event refresh        - 刷新 刷新
 * @event dataChange     - 右侧列表元素变化 右侧列表元素变化
 * @event showColumn     - 打开显隐列dialog 打开显隐列dialog
 * @event checkboxChange - 单勾选 单勾选
 * @event toggleCheckAll - 切换全选/反选 切换全选/反选
 * @event saveStorage    - 将当前列显隐状态持久化到 local存储 将当前列显隐状态持久化到 local存储
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import cache from '@/plugins/cache'
export default
{
  emits: ['update:showSearch', 'query-table'],
  props:
  {
    /* 是否显示检索条件*/
    showSearch: { type: Boolean, default: true },
    /* 显隐列信息（数组格式、对象格式）*/
    /**
     * 默认
     * @returns {Object} 处理后得到的对象
     */
    columns: { type: [Array, Object], default: () => ({}) },
    /* 是否显示检索图标*/
    search: { type: Boolean, default: true },
    /* 显隐列类型（transfer穿梭框、checkbox复选框）*/
    showColumnsType: { type: String, default: 'checkbox' },
    /* 右外边距*/
    gutter: { type: Number, default: 10 },
    /* 列显隐状态记忆的 localStorage key（传入则启用记忆，不传则不记忆）*/
    storageKey: { type: String, default: '' },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    // 显隐数据

    componentData.value = []
    // 弹出层标题

    componentData.title = '显示/隐藏'
    // 是否显示弹出层

    componentData.open = false
    return componentData
  },
  computed:
  {
    /**
     * 样式
     * @returns {Object} 处理后得到的对象
     */
    style()
    {
      const ret = {}
      if (this.$props.gutter)
      {
        ret.marginRight = `${this.$props.gutter / 2}px`
      }
      return ret
    },
    isChecked:
    {
      /**
       * 读取 isChecked 的当前值
       * @returns {Boolean} 是否满足对应条件
       */
      get()
      {
        return Array.isArray(this.$props.columns)
          ? this.$props.columns.every((col) => col.visible)
          : Object.values(this.$props.columns).every((col) => col.visible)
      },
      /**
       * 更新 isChecked 的值
       */
      set()
      {
      },
    },
    /**
     * 判断Indeterminate
     * @returns {unknown} 当前处理结果
     */
    isIndeterminate()
    {
      return Array.isArray(this.$props.columns)
        ? this.$props.columns.some((col) => col.visible) && !this.isChecked
        : Object.values(this.$props.columns).some((col) => col.visible) && !this.isChecked
    },
    /**
     * 转移数据
     * @returns {Array} 处理后得到的列表
     */
    transferData()
    {
      return Array.isArray(this.$props.columns)
        ? this.$props.columns.map((item, index) => ({
            key: index,
            label: item.label,
          }))
        : Object.keys(this.$props.columns).map((key, index) => ({
            key: index,
            label: this.$props.columns[key].label,
          }))
    },
  },
  /**
   * 初始化组件业务
   */
  created()
  {
    // 如果传入了 storageKey，从 localStorage 恢复列显隐状态
    if (this.$props.storageKey)
    {
      try
      {
        const saved = cache.local.getJSON(this.$props.storageKey)
        if (saved && typeof saved === 'object')
        {
          if (Array.isArray(this.$props.columns))
          {
            this.$props.columns.forEach((col, index) =>
            {
              if (saved[index] !== undefined) col.visible = saved[index]
            })
          }
          else
          {
            Object.keys(this.$props.columns).forEach((key) =>
            {
              if (saved[key] !== undefined) this.$props.columns[key].visible = saved[key]
            })
          }
        }
      }
      catch (e)
      {
      }
    }
    if (this.$props.showColumnsType == 'transfer')
    {
      // transfer穿梭显隐列初始默认隐藏列
      if (Array.isArray(this.$props.columns))
      {
        for (let item in this.$props.columns)
        {
          if (this.$props.columns[item].visible === false)
          {
            this.value.push(parseInt(item))
          }
        }
      }
      else
      {
        Object.keys(this.$props.columns).forEach((key, index) =>
        {
          if (this.$props.columns[key].visible === false)
          {
            this.value.push(index)
          }
        })
      }
    }

    // 单勾选
  },
  methods:
  {
    /**
     * 切换搜索
     * @returns {void} 操作完成，无返回值
     */
    toggleSearch()
    {
      let el = this.$el
      let formEl = null
      while ((el = el.parentElement) && el !== document.body)
      {
        if ((formEl = el.querySelector('.el-form'))) break
      }
      if (!formEl) return this.$emit('update:showSearch', !this.$props.showSearch)
      this.animateSearch(formEl, this.$props.showSearch)
    },
    /**
     * Animate搜索
     * @param {unknown} el - 组件
     * @param {Boolean} isHide - 是否隐藏
     */
    animateSearch(el, isHide)
    {
      const DURATION = 260
      const TRANSITION = 'max-height 0.25s ease, opacity 0.2s ease'
      /**
       * 清除
       * @returns {unknown} 当前处理结果
       */
      const clear = () =>
        Object.assign(el.style, {
          transition: '',
          maxHeight: '',
          opacity: '',
          overflow: '',
        })
      Object.assign(el.style, {
        overflow: 'hidden',
        transition: '',
      })
      if (isHide)
      {
        Object.assign(el.style, {
          maxHeight: `${el.scrollHeight}px`,
          opacity: '1',
          transition: TRANSITION,
        })
        requestAnimationFrame(() =>
          Object.assign(el.style, {
            maxHeight: '0',
            opacity: '0',
          })
        )
        setTimeout(() =>
        {
          this.$emit('update:showSearch', false)
          clear()
        }, DURATION)
      }
      else
      {
        this.$emit('update:showSearch', true)
        nextTick(() =>
        {
          Object.assign(el.style, {
            maxHeight: '0',
            opacity: '0',
          })
          requestAnimationFrame(() =>
            requestAnimationFrame(() =>
            {
              Object.assign(el.style, {
                transition: TRANSITION,
                maxHeight: `${el.scrollHeight}px`,
                opacity: '1',
              })
            })
          )
          setTimeout(clear, DURATION)
        })
      }
    },
    /**
     * 刷新
     */
    refresh()
    {
      this.$emit('query-table')
    },
    /**
     * 右侧列表元素变化
     * @param {unknown} data - 数据
     */
    dataChange(data)
    {
      if (Array.isArray(this.$props.columns))
      {
        for (let item in this.$props.columns)
        {
          const key = this.$props.columns[item].key
          this.$props.columns[item].visible = !data.includes(key)
        }
      }
      else
      {
        Object.keys(this.$props.columns).forEach((key, index) =>
        {
          this.$props.columns[key].visible = !data.includes(index)
        })
      }
      this.saveStorage()
    },
    /**
     * 打开显隐列dialog
     */
    showColumn()
    {
      this.open = true
    },
    /**
     * 单勾选
     * @param {Object} event - 事件
     * @param {String|Number} key - 键
     */
    checkboxChange(event, key)
    {
      if (Array.isArray(this.$props.columns))
      {
        this.$props.columns.filter((item) => item.key == key)[0].visible = event
      }
      else
      {
        this.$props.columns[key].visible = event
      }
      this.saveStorage()
    },
    /**
     * 切换全选/反选
     */
    toggleCheckAll()
    {
      const newValue = !this.isChecked
      if (Array.isArray(this.$props.columns))
      {
        this.$props.columns.forEach((col) => (col.visible = newValue))
      }
      else
      {
        Object.values(this.$props.columns).forEach((col) => (col.visible = newValue))
      }
      this.saveStorage()
    },
    /**
     * 将当前列显隐状态持久化到 local存储
     */
    saveStorage()
    {
      if (!this.$props.storageKey) return
      try
      {
        const state = {}
        if (Array.isArray(this.$props.columns))
        {
          this.$props.columns.forEach((col, index) =>
          {
            state[index] = col.visible
          })
        }
        else
        {
          Object.keys(this.$props.columns).forEach((key) =>
          {
            state[key] = this.$props.columns[key].visible
          })
        }
        cache.local.setJSON(this.$props.storageKey, state)
      }
      catch (e)
      {
      }
    },
  },
}
</script>
