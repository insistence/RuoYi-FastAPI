<style lang="scss" scoped>
</style>

<template>
  <div class="app-container">
    <!-- 布局与操作区域 -->
    <el-row :gutter="10">
      <el-col :span="8">
        <el-card style="height: calc(100vh - 125px)">
          <template #header>
            <collection style="width: 1em; height: 1em; vertical-align: middle" />
            <span style="vertical-align: middle">缓存列表</span>
            <el-button
              style="float: right; padding: 3px 0"
              link
              type="primary"
              icon="Refresh"
              @click="refreshCacheNames()"></el-button>
          </template>
          <!-- 列表与表格数据 -->
          <el-table
            style="width: 100%"
            v-loading="loading"
            :data="cacheNames"
            :height="tableHeight"
            highlight-current-row
            @row-click="getCacheKeys">
            <el-table-column
              label="序号"
              width="60"
              type="index"></el-table-column>

            <el-table-column
              label="缓存名称"
              align="center"
              prop="cacheName"
              :show-overflow-tooltip="true"
              :formatter="nameFormatter"></el-table-column>

            <el-table-column
              label="备注"
              align="center"
              prop="remark"
              :show-overflow-tooltip="true" />
            <el-table-column
              label="操作"
              width="60"
              align="center"
              class-name="small-padding fixed-width">
              <template #default="scope">
                <el-button
                  link
                  type="primary"
                  icon="Delete"
                  @click="handleClearCacheName(scope.row)"></el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card style="height: calc(100vh - 125px)">
          <template #header>
            <key style="width: 1em; height: 1em; vertical-align: middle" />
            <span style="vertical-align: middle">键名列表</span>
            <el-button
              style="float: right; padding: 3px 0"
              link
              type="primary"
              icon="Refresh"
              @click="refreshCacheKeys()"></el-button>
          </template>
          <!-- 列表与表格数据 -->
          <el-table
            style="width: 100%"
            v-loading="subLoading"
            :data="cacheKeys"
            :height="tableHeight"
            highlight-current-row
            @row-click="handleCacheValue">
            <el-table-column
              label="序号"
              width="60"
              type="index"></el-table-column>
            <el-table-column
              label="缓存键名"
              align="center"
              :show-overflow-tooltip="true"
              :formatter="keyFormatter">
            </el-table-column>
            <el-table-column
              label="操作"
              width="60"
              align="center"
              class-name="small-padding fixed-width">
              <template #default="scope">
                <el-button
                  link
                  type="primary"
                  icon="Delete"
                  @click="handleClearCacheKey(scope.row)"></el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card style="height: calc(100vh - 125px)" :bordered="false">
          <template #header>
            <document style="width: 1em; height: 1em; vertical-align: middle" />
            <span style="vertical-align: middle">缓存内容</span>
            <el-button
              style="float: right; padding: 3px 0"
              link
              type="primary"
              icon="Refresh"
              @click="handleClearCacheAll()">清理全部</el-button>
          </template>
          <!-- 表单与查询条件 -->
          <el-form :model="cacheForm">
            <el-row :gutter="32">
              <el-col :offset="1" :span="22">
                <el-form-item label="缓存名称:" prop="cacheName">
                  <el-input v-model="cacheForm.cacheName" :readOnly="true" />
                </el-form-item>
              </el-col>
              <el-col :offset="1" :span="22">
                <el-form-item label="缓存键名:" prop="cacheKey">
                  <el-input v-model="cacheForm.cacheKey" :readOnly="true" />
                </el-form-item>
              </el-col>
              <el-col :offset="1" :span="22">
                <el-form-item label="缓存内容:" prop="cacheValue">
                  <el-input
                    v-model="cacheForm.cacheValue"
                    type="textarea"
                    :rows="8"
                    :readOnly="true" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
/**
 * 组件名称：list
 * 功能说明：页面 / 监控管理 / 缓存 / 列表组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Array}   cacheNames   - 缓存名称集合
 * @data {Array}   cacheKeys    - 缓存键集合
 * @data {Object}  cacheForm    - 缓存表单
 * @data {Boolean} loading      - 加载状态
 * @data {Boolean} subLoading   - 子项加载状态
 * @data {String}  nowCacheName - 当前时间缓存名称
 * @data {unknown} tableHeight  - 表格高度
 *
 * 事件说明：
 * @event getCacheNames        - 查询缓存名称列表
 * @event refreshCacheNames    - 刷新缓存名称列表
 * @event handleClearCacheName - 清理指定名称缓存
 * @event getCacheKeys         - 查询缓存键名列表
 * @event refreshCacheKeys     - 刷新缓存键名列表
 * @event handleClearCacheKey  - 清理指定键名缓存
 * @event nameFormatter        - 列表前缀去除
 * @event keyFormatter         - 键名前缀去除
 * @event handleCacheValue     - 查询缓存内容详细
 * @event handleClearCacheAll  - 清理全部缓存
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import {
  listCacheName,
  listCacheKey,
  getCacheValue,
  clearCacheName,
  clearCacheKey,
  clearCacheAll,
} from '@/api/monitor/cache'
export default
{
  name: 'CacheList',
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.cacheNames = []
    componentData.cacheKeys = []
    componentData.cacheForm = {}
    componentData.loading = true
    componentData.subLoading = false
    componentData.nowCacheName = ''
    componentData.tableHeight = window.innerHeight - 200
    return componentData
  },
  /**
   * 初始化组件业务
   */
  created()
  {
    this.getCacheNames()
  },
  methods:
  {
    /**
     * 查询缓存名称列表
     */
    getCacheNames()
    {
      this.loading = true
      listCacheName().then((response) =>
      {
        this.cacheNames = response.data
        this.loading = false
      })
    },
    /**
     * 刷新缓存名称列表
     */
    refreshCacheNames()
    {
      this.getCacheNames()
      this.$modal.msgSuccess('刷新缓存列表成功')
    },
    /**
     * 清理指定名称缓存
     * @param {Object} row - 行
     */
    handleClearCacheName(row)
    {
      clearCacheName(row.cacheName).then((response) =>
      {
        this.$modal.msgSuccess(`清理缓存名称[${row.cacheName}]成功`)
        this.getCacheKeys()
      })
    },
    /**
     * 查询缓存键名列表
     * @param {Object} row - 行
     */
    getCacheKeys(row)
    {
      const cacheName = row !== undefined ? row.cacheName : this.nowCacheName
      if (cacheName === '')
      {
        return
      }
      this.subLoading = true
      listCacheKey(cacheName).then((response) =>
      {
        this.cacheKeys = response.data
        this.subLoading = false
        this.nowCacheName = cacheName
      })
    },
    /**
     * 刷新缓存键名列表
     */
    refreshCacheKeys()
    {
      this.getCacheKeys()
      this.$modal.msgSuccess('刷新键名列表成功')
    },
    /**
     * 清理指定键名缓存
     * @param {unknown} cacheKey - 缓存键
     */
    handleClearCacheKey(cacheKey)
    {
      clearCacheKey(cacheKey).then((response) =>
      {
        this.$modal.msgSuccess(`清理缓存键名[${cacheKey}]成功`)
        this.getCacheKeys()
      })
    },
    /**
     * 列表前缀去除
     * @param {Object} row - 行
     * @returns {String} 处理后得到的文本
     */
    nameFormatter(row)
    {
      return row.cacheName.replace(':', '')
    },
    /**
     * 键名前缀去除
     * @param {unknown} cacheKey - 缓存键
     * @returns {String} 处理后得到的文本
     */
    keyFormatter(cacheKey)
    {
      return cacheKey.replace(this.nowCacheName, '')
    },
    /**
     * 查询缓存内容详细
     * @param {unknown} cacheKey - 缓存键
     */
    handleCacheValue(cacheKey)
    {
      getCacheValue(this.nowCacheName, cacheKey).then((response) =>
      {
        this.cacheForm = response.data
      })
    },
    /**
     * 清理全部缓存
     */
    handleClearCacheAll()
    {
      clearCacheAll().then((response) =>
      {
        this.$modal.msgSuccess('清理全部缓存成功')
      })
    },
  },
}
</script>
