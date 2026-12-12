<style lang="scss" scoped>
.drawer-head { display: flex; align-items: center; }
.drawer-head-name { margin-right: 8px; font-size: 16px; font-weight: 600; color: var(--dict-drawer-title-color, #2c3e50); }
.drawer-head-type { font-size: 14px; font-family: monospace; color: var(--dict-drawer-subtext-color, #95a5a6); }
.drawer-wrap { padding: 0 20px 20px; }
.drawer-loading { display: flex; height: 120px; font-size: 13px; color: var(--dict-drawer-subtext-color, #aaa); align-items: center; justify-content: center; gap: 8px; }
.drawer-empty { padding: 60px 0; font-size: 13px; color: var(--dict-drawer-subtext-color, #bbb); text-align: center; }
.drawer-empty .el-icon { display: block; margin: 0 auto 8px; }
.stat-row { margin-bottom: 16px; }
.stat-card { padding: 10px 14px; border: 1px solid var(--dict-drawer-border-color, #e8ecf0); background: var(--dict-drawer-card-bg, #f7f9fb); text-align: center; border-radius: 6px; }
.stat-num { font-size: 22px; font-weight: 700; color: var(--dict-drawer-title-color, #2c3e50); }
.stat-num.success { color: #27ae60; }
.stat-num.danger { color: #e74c3c; }
.stat-label { margin-top: 4px; font-size: 11px; color: var(--dict-drawer-subtext-color, #95a5a6); }
.dict-item { display: grid; overflow: hidden; border: 1px solid var(--dict-drawer-border-color, #e8ecf0); margin-bottom: 8px; border-radius: 6px; grid-template-columns: 1fr 1fr 1fr; }
.dict-cell { display: grid; border-right: 1px solid var(--dict-drawer-cell-divider, #f0f4f8); grid-template-columns: 70px 1fr; }
.dict-cell:last-child { border-right: 0; }
.dict-cell-key { padding: 9px 14px; border-right: 1px solid var(--dict-drawer-cell-divider, #f0f4f8); background: var(--dict-drawer-card-bg, #f7f9fb); font-size: 12px; color: var(--dict-drawer-subtext-color, #888); }
.dict-cell-val { display: flex; padding: 9px 14px; font-size: 13px; color: var(--dict-drawer-title-color, #2c3e50); word-break: break-all; align-items: center; }
</style>

<template>
  <!-- 抽屉详情与操作 -->
  <el-drawer
    :model-value="visible"
    direction="rtl"
    size="700px"
    append-to-body
    @update:model-value="$emit('update:visible', $event)">
    <!-- 自定义标题 -->
    <template #header>
      <div class="drawer-head">
        <el-icon style="color: #5b9bd5; margin-right: 8px"><list /></el-icon>
        <span class="drawer-head-name">{{ row.dictName }}</span>
        <span class="drawer-head-type">{{ row.dictType }}</span>
      </div>
    </template>

    <div class="drawer-wrap">
      <!-- 加载中 -->
      <div class="drawer-loading" v-if="loading">
        <el-icon class="is-loading"><loading /></el-icon>
        <span>加载中...</span>
      </div>

      <!-- 空数据 -->
      <div class="drawer-empty" v-else-if="!dataList.length">
        <el-icon style="font-size: 36px"><document /></el-icon>
        <div>暂无字典数据</div>
      </div>

      <template v-else>
        <!-- 统计卡片 -->
        <el-row class="stat-row" :gutter="12">
          <el-col :span="disabledCount > 0 ? 8 : 12">
            <div class="stat-card">
              <div class="stat-num">{{ dataList.length }}</div>
              <div class="stat-label">共计条目</div>
            </div>
          </el-col>
          <el-col :span="disabledCount > 0 ? 8 : 12">
            <div class="stat-card">
              <div class="stat-num success">{{ normalCount }}</div>
              <div class="stat-label">正常</div>
            </div>
          </el-col>
          <el-col v-if="disabledCount > 0" :span="8">
            <div class="stat-card">
              <div class="stat-num danger">{{ disabledCount }}</div>
              <div class="stat-label">停用</div>
            </div>
          </el-col>
        </el-row>

        <!-- 数据列表 -->
        <div
          class="dict-item"
          :key="item.dictCode"
          v-for="item in dataList">
          <div class="dict-cell">
            <div class="dict-cell-key">标签</div>
            <div class="dict-cell-val">
              <el-tag
                v-if="getItemVisible(item)"
                :type="item.listClass === 'primary' ? undefined : item.listClass"
                size="small">{{ item.dictLabel }}</el-tag>
              <span v-else>{{ item.dictLabel }}</span>
            </div>
          </div>
          <div class="dict-cell">
            <div class="dict-cell-key">键值</div>
            <div class="dict-cell-val">{{ item.dictValue }}</div>
          </div>
          <div class="dict-cell">
            <div class="dict-cell-key">状态</div>
            <div class="dict-cell-val">
              <el-tag :type="item.status === '0' ? 'success' : 'danger'" size="small">
                {{ item.status === '0' ? '正常' : '停用' }}
              </el-tag>
            </div>
          </div>
        </div>
      </template>
    </div>
  </el-drawer>
</template>

<script>
/**
 * 组件名称：detail
 * 功能说明：页面 / 系统管理 / 字典 / 详情组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Boolean} visible - 显示状态
 * @prop {Object}  row     - 行
 *
 * 变量说明：
 * @data {Boolean} loading  - 加载状态
 * @data {Array}   dataList - 数据列表
 *
 * 事件说明：
 * @event loadData       - 加载数据
 * @event getItemVisible - 计算组件-标签的显示条件
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { listData } from '@/api/system/dict/data'
export default
{
  emits: ['update:visible'],
  props:
  {
    visible: { type: Boolean, default: false },
    /**
     * 默认
     * @returns {Object} 处理后得到的对象
     */
    row: { type: Object, default: () => ({}) },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.loading = false
    componentData.dataList = []
    return componentData
  },
  computed:
  {
    /**
     * 正常数量
     * @returns {Number} 计算后得到的数值
     */
    normalCount()
    {
      return this.dataList.filter((r) => r.status === '0').length
    },
    /**
     * 禁用数量
     * @returns {Number} 计算后得到的数值
     */
    disabledCount()
    {
      return this.dataList.filter((r) => r.status !== '0').length
    },
    /**
     * 提供 $props.visible 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource1()
    {
      return this.$props.visible
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 $props.visible 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return ((val) =>
        {
          if (val)
          {
            this.loadData()
          }
          else
          {
            this.dataList = []
          }
        })(newValue, oldValue, onCleanup)
      },
    },
  },
  methods:
  {
    /**
     * 加载数据
     */
    loadData()
    {
      if (!this.$props.row?.dictType) return
      this.loading = true
      this.dataList = []
      listData({
        dictType: this.$props.row.dictType,
        pageSize: 100,
        pageNum: 1,
      })
        .then((response) =>
        {
          this.dataList = response.rows || []
        })
        .catch(() =>
        {
        })
        .finally(() =>
        {
          this.loading = false
        })
    },
    /**
     * 计算组件-标签的显示条件
     * @param {unknown} item - 模板作用域中的项目
     * @returns {unknown} 模板绑定结果
     */
    getItemVisible(item)
    {
      return item.listClass && item.listClass !== 'default'
    },
  },
}
</script>
