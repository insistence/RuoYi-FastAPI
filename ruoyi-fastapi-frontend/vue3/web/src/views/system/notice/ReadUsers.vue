<style lang="scss" scoped>
.read-stat { font-size: 13px; color: #606266; line-height: 28px; }
.read-stat strong { margin: 0 2px; font-size: 15px; color: #409eff; }
</style>

<template>
  <!-- 弹窗与表单操作 -->
  <el-dialog
    v-model="visible"
    :title="`「${noticeTitle}」已读用户`"
    width="760px"
    top="6vh"
    append-to-body
    @close="handleClose">
    <!-- 表单与查询条件 -->
    <el-form
      ref="queryRef"
      :model="queryParams"
      style="margin-bottom: 4px"
      size="small"
      :inline="true">
      <el-form-item prop="searchValue">
        <el-input
          v-model="queryParams.searchValue"
          style="width: 220px"
          placeholder="登录名称 / 用户名称"
          clearable
          :prefix-icon="Search"
          @keyup.enter="handleQuery"
          @clear="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          icon="Search"
          size="small"
          @click="handleQuery">搜索</el-button>
        <el-button
          icon="Refresh"
          size="small"
          @click="resetQuery">重置</el-button>
      </el-form-item>
      <el-form-item style="float: right; margin-right: 0">
        <span class="read-stat"> 共 <strong>{{ total }}</strong> 人已读 </span>
      </el-form-item>
    </el-form>
    <!-- 列表与表格数据 -->
    <el-table
      v-loading="loading"
      :data="userList"
      size="small"
      stripe
      height="340px">
      <!-- 序号 -->
      <el-table-column
        type="index"
        label="序号"
        width="55"
        align="center" />
      <!-- 登录名称 -->
      <el-table-column
        label="登录名称"
        prop="userName"
        align="center"
        :show-overflow-tooltip="true" />
      <!-- 用户名称 -->
      <el-table-column
        label="用户名称"
        prop="nickName"
        align="center"
        :show-overflow-tooltip="true" />
      <!-- 所属部门 -->
      <el-table-column
        label="所属部门"
        prop="deptName"
        align="center"
        :show-overflow-tooltip="true" />
      <!-- 手机号码 -->
      <el-table-column
        label="手机号码"
        prop="phonenumber"
        align="center"
        width="120" />
      <!-- 阅读时间 -->
      <el-table-column
        label="阅读时间"
        prop="readTime"
        align="center"
        width="160">
        <template #default="scope">
          <span>{{ parseTime(scope.row.readTime) }}</span>
        </template>
      </el-table-column>
    </el-table>
    <!-- 列表分页 -->
    <pagination
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      style="padding: 6px 0px"
      v-show="total > 0"
      :total="total"
      @pagination="getList" />
  </el-dialog>
</template>

<script>
/**
 * 组件名称：ReadUsers
 * 功能说明：页面 / 系统管理 / 通知 / 读取用户集合组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Boolean} visible     - 显示状态
 * @data {Boolean} loading     - 加载状态
 * @data {String}  noticeTitle - 通知标题
 * @data {Number}  total       - 总数
 * @data {Array}   userList    - 用户列表
 * @data {Object}  queryParams - 查询参数
 * @data {Object}  Search      - 模板使用的搜索
 *
 * 事件说明：
 * @event open        - 打开
 * @event getList     - 查询列表数据
 * @event handleQuery - 处理查询
 * @event resetQuery  - 重置查询
 * @event handleClose - 处理关闭
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { Search } from '@element-plus/icons-vue'
import { listNoticeReadUsers } from '@/api/system/notice'
export default
{
  name: 'ReadUsers',
  expose: ['open'],
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.visible = false
    componentData.loading = false
    componentData.noticeTitle = ''
    componentData.total = 0
    componentData.userList = []
    componentData.queryParams = {
      pageNum: 1,
      pageSize: 10,
      noticeId: undefined,
      searchValue: undefined,
    }
    componentData.Search = Search
    return componentData
  },
  methods:
  {
    /**
     * 打开
     * @param {Object} row - 行
     */
    open(row)
    {
      this.queryParams.noticeId = row.noticeId
      this.noticeTitle = row.noticeTitle
      this.queryParams.searchValue = undefined
      this.queryParams.pageNum = 1
      this.visible = true
      this.getList()
    },
    /**
     * 查询列表数据
     */
    getList()
    {
      this.loading = true
      listNoticeReadUsers(this.queryParams)
        .then((res) =>
        {
          this.userList = res.rows
          this.total = res.total
        })
        .finally(() =>
        {
          this.loading = false
        })
    },
    /**
     * 处理查询
     */
    handleQuery()
    {
      this.queryParams.pageNum = 1
      this.getList()
    },
    /**
     * 重置查询
     */
    resetQuery()
    {
      this.resetForm('queryRef')
      this.handleQuery()
    },
    /**
     * 处理关闭
     */
    handleClose()
    {
      this.userList = []
      this.total = 0
      this.queryParams.searchValue = undefined
    },
  },
}
</script>
