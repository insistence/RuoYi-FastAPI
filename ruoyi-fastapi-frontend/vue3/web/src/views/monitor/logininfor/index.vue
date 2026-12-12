<style lang="scss" scoped>
</style>

<template>
  <div class="app-container">
    <!-- 表单与查询条件 -->
    <el-form
      ref="queryRef"
      :model="queryParams"
      :inline="true"
      v-show="showSearch"
      label-width="68px">
      <!-- 登录地址 -->
      <el-form-item label="登录地址" prop="ipaddr">
        <el-input
          v-model="queryParams.ipaddr"
          style="width: 240px"
          placeholder="请输入登录地址"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 用户名称 -->
      <el-form-item label="用户名称" prop="userName">
        <el-input
          v-model="queryParams.userName"
          style="width: 240px"
          placeholder="请输入用户名称"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 状态 -->
      <el-form-item label="状态" prop="status">
        <el-select
          v-model="queryParams.status"
          style="width: 240px"
          placeholder="登录状态"
          clearable>
          <el-option
            :key="dict.value"
            v-for="dict in sysCommonStatus"
            :label="dict.label"
            :value="dict.value" />
        </el-select>
      </el-form-item>
      <!-- 登录时间 -->
      <el-form-item style="width: 308px" label="登录时间">
        <el-date-picker
          v-model="dateRange"
          value-format="YYYY-MM-DD"
          type="daterange"
          :aria-label="`日期范围（${getDisplayTimezone()}）`"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          icon="Search"
          @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 布局与操作区域 -->
    <el-row class="mb8" :gutter="10">
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          v-hasPermi="['monitor:logininfor:remove']"
          @click="handleDelete">删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          v-hasPermi="['monitor:logininfor:remove']"
          @click="handleClean">清空</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="Unlock"
          :disabled="single"
          v-hasPermi="['monitor:logininfor:unlock']"
          @click="handleUnlock">解锁</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          v-hasPermi="['monitor:logininfor:export']"
          @click="handleExport">导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
    </el-row>

    <!-- 列表与表格数据 -->
    <el-table
      ref="logininforRef"
      v-loading="loading"
      :data="logininforList"
      :default-sort="defaultSort"
      @selection-change="handleSelectionChange"
      @sort-change="handleSortChange">
      <el-table-column
        type="selection"
        width="55"
        align="center" />
      <!-- 访问编号 -->
      <el-table-column
        label="访问编号"
        align="center"
        prop="infoId" />
      <!-- 用户名称 -->
      <el-table-column
        label="用户名称"
        align="center"
        prop="userName"
        :show-overflow-tooltip="true"
        sortable="custom"
        :sort-orders="['descending', 'ascending']" />
      <!-- 地址 -->
      <el-table-column
        label="地址"
        align="center"
        prop="ipaddr"
        :show-overflow-tooltip="true" />
      <!-- 登录地点 -->
      <el-table-column
        label="登录地点"
        align="center"
        prop="loginLocation"
        :show-overflow-tooltip="true" />
      <!-- 操作系统 -->
      <el-table-column
        label="操作系统"
        align="center"
        prop="os"
        :show-overflow-tooltip="true" />
      <!-- 浏览器 -->
      <el-table-column
        label="浏览器"
        align="center"
        prop="browser"
        :show-overflow-tooltip="true" />
      <!-- 登录状态 -->
      <el-table-column
        label="登录状态"
        align="center"
        prop="status">
        <template #default="scope">
          <dict-tag :options="sysCommonStatus" :value="scope.row.status" />
        </template>
      </el-table-column>
      <!-- 描述 -->
      <el-table-column
        label="描述"
        align="center"
        prop="msg"
        :show-overflow-tooltip="true" />
      <!-- 访问时间 -->
      <el-table-column
        label="访问时间"
        align="center"
        prop="loginTime"
        sortable="custom"
        :sort-orders="['descending', 'ascending']"
        width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.loginTime) }}</span>
        </template>
      </el-table-column>
    </el-table>

    <!-- 列表分页 -->
    <pagination
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      v-show="total > 0"
      :total="total"
      @pagination="getList" />
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：页面 / 监控管理 / 登录日志 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Array}    sysCommonStatus    - 通用成功与失败状态字典
 * @data {Array}    logininforList     - 登录日志列表
 * @data {Boolean}  loading            - 加载状态
 * @data {Boolean}  showSearch         - 显示搜索
 * @data {Array}    ids                - 标识集合
 * @data {Boolean}  single             - 单选状态
 * @data {Boolean}  multiple           - 多选状态
 * @data {String}   selectName         - 选择名称
 * @data {Number}   total              - 总数
 * @data {Array}    dateRange          - 日期范围
 * @data {Object}   defaultSort        - 默认排序
 * @data {Object}   queryParams        - 查询参数
 * @data {Function} getDisplayTimezone - 读取当前用户的显示时区
 *
 * 事件说明：
 * @event getList               - 查询登录日志列表
 * @event handleQuery           - 搜索按钮操作
 * @event resetQuery            - 重置按钮操作
 * @event handleSelectionChange - 多选框选中数据
 * @event handleSortChange      - 排序触发事件
 * @event handleDelete          - 删除按钮操作
 * @event handleClean           - 清空按钮操作
 * @event handleUnlock          - 解锁按钮操作
 * @event handleExport          - 导出按钮操作
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { getDisplayTimezone } from '@/utils/time'
import { list, delLogininfor, cleanLogininfor, unlockLogininfor } from '@/api/monitor/logininfor'
export default
{
  name: 'Logininfor',
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    const { sys_common_status: sysCommonStatus } = this.useDict('sys_common_status')
    componentData.sysCommonStatus = sysCommonStatus
    componentData.logininforList = []
    componentData.loading = true
    componentData.showSearch = true
    componentData.ids = []
    componentData.single = true
    componentData.multiple = true
    componentData.selectName = ''
    componentData.total = 0
    componentData.dateRange = []
    componentData.defaultSort = {
      prop: 'loginTime',
      order: 'descending',
    }
    // 查询参数

    componentData.queryParams = {
      pageNum: 1,
      pageSize: 10,
      ipaddr: undefined,
      userName: undefined,
      status: undefined,
      orderByColumn: undefined,
      isAsc: undefined,
    }
    componentData.getDisplayTimezone = getDisplayTimezone
    return componentData
  },
  computed:
  {
    /**
     * 提供 getDisplayTimezone() 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource1()
    {
      return getDisplayTimezone()
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 getDisplayTimezone() 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return (() =>
        {
          if (this.dateRange?.length)
          {
            this.handleQuery()
          }
        })(newValue, oldValue, onCleanup)
      },
    },
  },
  /**
   * 初始化组件业务
   */
  created()
  {
    this.getList()
    // 时区变化后重新查询日期范围，保留正在编辑的表单。
  },
  methods:
  {
    /**
     * 查询登录日志列表
     */
    getList()
    {
      this.loading = true
      list(this.addDateRange(this.queryParams, this.dateRange)).then((response) =>
      {
        this.logininforList = response.rows
        this.total = response.total
        this.loading = false
      })
    },
    /**
     * 搜索按钮操作
     */
    handleQuery()
    {
      this.queryParams.pageNum = 1
      this.getList()
    },
    /**
     * 重置按钮操作
     */
    resetQuery()
    {
      this.dateRange = []
      this.resetForm('queryRef')
      this.queryParams.pageNum = 1
      this.$refs['logininforRef'].sort(this.defaultSort.prop, this.defaultSort.order)
    },
    /**
     * 多选框选中数据
     * @param {unknown} selection - 选择
     */
    handleSelectionChange(selection)
    {
      this.ids = selection.map((item) => item.infoId)
      this.multiple = !selection.length
      this.single = selection.length != 1
      this.selectName = selection.map((item) => item.userName)
    },
    /**
     * 排序触发事件
     * @param {unknown} column - Column
     * @param {unknown} prop - 属性
     * @param {unknown} order - 顺序
     */
    handleSortChange(column, prop, order)
    {
      this.queryParams.orderByColumn = column.prop
      this.queryParams.isAsc = column.order
      this.getList()
    },
    /**
     * 删除按钮操作
     * @param {Object} row - 行
     */
    handleDelete(row)
    {
      const infoIds = row.infoId || this.ids
      this.$modal
        .confirm(`是否确认删除访问编号为"${infoIds}"的数据项?`)
        .then(function ()
        {
          return delLogininfor(infoIds)
        })
        .then(() =>
        {
          this.getList()
          this.$modal.msgSuccess('删除成功')
        })
        .catch(() =>
        {
        })
    },
    /**
     * 清空按钮操作
     */
    handleClean()
    {
      this.$modal
        .confirm('是否确认清空所有登录日志数据项?')
        .then(function ()
        {
          return cleanLogininfor()
        })
        .then(() =>
        {
          this.getList()
          this.$modal.msgSuccess('清空成功')
        })
        .catch(() =>
        {
        })
    },
    /**
     * 解锁按钮操作
     */
    handleUnlock()
    {
      const username = this.selectName
      this.$modal
        .confirm(`是否确认解锁用户"${username}"数据项?`)
        .then(function ()
        {
          return unlockLogininfor(username)
        })
        .then(() =>
        {
          this.$modal.msgSuccess(`用户${username}解锁成功`)
        })
        .catch(() =>
        {
        })
    },
    /**
     * 导出按钮操作
     */
    handleExport()
    {
      this.download(
        'monitor/logininfor/export',
        {
          ...this.queryParams,
        },
        `logininfor_${new Date().getTime()}.xlsx`
      )
    },
  },
}
</script>
