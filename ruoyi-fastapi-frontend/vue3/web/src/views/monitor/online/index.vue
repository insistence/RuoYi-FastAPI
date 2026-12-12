<style lang="scss" scoped>
</style>

<template>
  <div class="app-container">
    <!-- 表单与查询条件 -->
    <el-form
      ref="queryRef"
      :model="queryParams"
      :inline="true">
      <!-- 登录地址 -->
      <el-form-item label="登录地址" prop="ipaddr">
        <el-input
          v-model="queryParams.ipaddr"
          style="width: 200px"
          placeholder="请输入登录地址"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 用户名称 -->
      <el-form-item label="用户名称" prop="userName">
        <el-input
          v-model="queryParams.userName"
          style="width: 200px"
          placeholder="请输入用户名称"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          icon="Search"
          @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    <!-- 列表与表格数据 -->
    <el-table
      style="width: 100%"
      v-loading="loading"
      :data="onlineList.slice((pageNum - 1) * pageSize, pageNum * pageSize)">
      <!-- 序号 -->
      <el-table-column
        label="序号"
        width="50"
        type="index"
        align="center">
        <template #default="scope">
          <span>{{ (pageNum - 1) * pageSize + scope.$index + 1 }}</span>
        </template>
      </el-table-column>
      <!-- 会话编号 -->
      <el-table-column
        label="会话编号"
        align="center"
        prop="tokenId"
        :show-overflow-tooltip="true" />
      <!-- 登录名称 -->
      <el-table-column
        label="登录名称"
        align="center"
        prop="userName"
        :show-overflow-tooltip="true" />
      <!-- 所属部门 -->
      <el-table-column
        label="所属部门"
        align="center"
        prop="deptName"
        :show-overflow-tooltip="true" />
      <!-- 主机 -->
      <el-table-column
        label="主机"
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
      <!-- 登录时间 -->
      <el-table-column
        label="登录时间"
        align="center"
        prop="loginTime"
        width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.loginTime) }}</span>
        </template>
      </el-table-column>
      <!-- 操作 -->
      <el-table-column
        label="操作"
        align="center"
        class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button
            link
            type="primary"
            icon="Delete"
            v-hasPermi="['monitor:online:forceLogout']"
            @click="handleForceLogout(scope.row)">强退</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 列表分页 -->
    <pagination
      v-model:page="pageNum"
      v-model:limit="pageSize"
      v-show="total > 0"
      :total="total" />
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：页面 / 监控管理 / 在线 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Array}    onlineList  - 在线列表
 * @data {Boolean}  loading     - 加载状态
 * @data {Number}   total       - 总数
 * @data {Number}   pageNum     - 分页数量
 * @data {Number}   pageSize    - 分页大小
 * @data {Object}   queryParams - 查询参数
 * @data {Function} forceLogout - 强制退出指定用户会话
 *
 * 事件说明：
 * @event getList           - 查询登录日志列表
 * @event handleQuery       - 搜索按钮操作
 * @event resetQuery        - 重置按钮操作
 * @event handleForceLogout - 强退按钮操作
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { forceLogout, list as initData } from '@/api/monitor/online'
export default
{
  name: 'Online',
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.onlineList = []
    componentData.loading = true
    componentData.total = 0
    componentData.pageNum = 1
    componentData.pageSize = 10
    componentData.queryParams = {
      ipaddr: undefined,
      userName: undefined,
    }
    componentData.forceLogout = forceLogout
    return componentData
  },
  /**
   * 初始化组件业务
   */
  created()
  {
    this.getList()
  },
  methods:
  {
    /**
     * 查询登录日志列表
     */
    getList()
    {
      this.loading = true
      initData(this.queryParams).then((response) =>
      {
        this.onlineList = response.rows
        this.total = response.total
        this.loading = false
      })
    },
    /**
     * 搜索按钮操作
     */
    handleQuery()
    {
      this.pageNum = 1
      this.getList()
    },
    /**
     * 重置按钮操作
     */
    resetQuery()
    {
      this.resetForm('queryRef')
      this.handleQuery()
    },
    /**
     * 强退按钮操作
     * @param {Object} row - 行
     */
    handleForceLogout(row)
    {
      this.$modal
        .confirm(`是否确认强退名称为"${row.userName}"的用户?`)
        .then(function ()
        {
          return forceLogout(row.tokenId)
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
  },
}
</script>
