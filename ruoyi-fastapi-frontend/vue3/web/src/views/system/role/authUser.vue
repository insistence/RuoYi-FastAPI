<style lang="scss" scoped>
</style>

<template>
  <div class="app-container">
    <!-- 表单与查询条件 -->
    <el-form
      ref="queryRef"
      :model="queryParams"
      v-show="showSearch"
      :inline="true">
      <!-- 用户名称 -->
      <el-form-item label="用户名称" prop="userName">
        <el-input
          v-model="queryParams.userName"
          style="width: 240px"
          placeholder="请输入用户名称"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 手机号码 -->
      <el-form-item label="手机号码" prop="phonenumber">
        <el-input
          v-model="queryParams.phonenumber"
          style="width: 240px"
          placeholder="请输入手机号码"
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

    <!-- 布局与操作区域 -->
    <el-row class="mb8" :gutter="10">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="Plus"
          v-hasPermi="['system:role:add']"
          @click="openSelectUser">添加用户</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="CircleClose"
          :disabled="multiple"
          v-hasPermi="['system:role:remove']"
          @click="cancelAuthUserAll">批量取消授权</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Close"
          @click="handleClose">关闭</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
    </el-row>

    <!-- 列表与表格数据 -->
    <el-table
      v-loading="loading"
      :data="userList"
      @selection-change="handleSelectionChange">
      <el-table-column
        type="selection"
        width="55"
        align="center" />
      <!-- 用户名称 -->
      <el-table-column
        label="用户名称"
        prop="userName"
        :show-overflow-tooltip="true" />
      <!-- 用户昵称 -->
      <el-table-column
        label="用户昵称"
        prop="nickName"
        :show-overflow-tooltip="true" />
      <!-- 邮箱 -->
      <el-table-column
        label="邮箱"
        prop="email"
        :show-overflow-tooltip="true" />
      <!-- 手机 -->
      <el-table-column
        label="手机"
        prop="phonenumber"
        :show-overflow-tooltip="true" />
      <!-- 状态 -->
      <el-table-column
        label="状态"
        align="center"
        prop="status">
        <template #default="scope">
          <dict-tag :options="sysNormalDisable" :value="scope.row.status" />
        </template>
      </el-table-column>
      <!-- 创建时间 -->
      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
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
            icon="CircleClose"
            v-hasPermi="['system:role:remove']"
            @click="cancelAuthUser(scope.row)">取消授权</el-button>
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
    <select-user
      ref="selectRef"
      :roleId="queryParams.roleId"
      @ok="handleQuery" />
  </div>
</template>

<script>
/**
 * 组件名称：authUser
 * 功能说明：页面 / 系统管理 / 角色 / 认证用户组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Array}   sysNormalDisable - 正常与停用状态字典
 * @data {Array}   userList         - 用户列表
 * @data {Boolean} loading          - 加载状态
 * @data {Boolean} showSearch       - 显示搜索
 * @data {Boolean} multiple         - 多选状态
 * @data {Number}  total            - 总数
 * @data {Array}   userIds          - 用户标识集合
 * @data {Object}  queryParams      - 查询参数
 *
 * 事件说明：
 * @event getList               - 查询授权用户列表
 * @event handleClose           - 返回按钮 返回按钮
 * @event handleQuery           - 搜索按钮操作
 * @event resetQuery            - 重置按钮操作
 * @event handleSelectionChange - 多选框选中数据 多选框选中数据
 * @event openSelectUser        - 打开授权用户表弹窗
 * @event cancelAuthUser        - 取消授权按钮操作
 * @event cancelAuthUserAll     - 批量取消授权按钮操作
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import selectUser from './selectUser'
import { allocatedUserList, authUserCancel, authUserCancelAll } from '@/api/system/role'
export default
{
  name: 'AuthUser',
  components:
  {
    selectUser,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    const { sys_normal_disable: sysNormalDisable } = this.useDict('sys_normal_disable')
    componentData.sysNormalDisable = sysNormalDisable
    componentData.userList = []
    componentData.loading = true
    componentData.showSearch = true
    componentData.multiple = true
    componentData.total = 0
    componentData.userIds = []
    componentData.queryParams = {
      pageNum: 1,
      pageSize: 10,
      roleId: this.$route.params.roleId,
      userName: undefined,
      phonenumber: undefined,
    }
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
     * 查询授权用户列表
     */
    getList()
    {
      this.loading = true
      allocatedUserList(this.queryParams).then((response) =>
      {
        this.userList = response.rows
        this.total = response.total
        this.loading = false
      })
    },
    /**
     * 返回按钮
     */
    handleClose()
    {
      const obj = {
        path: '/system/role',
      }
      this.$tab.closeOpenPage(obj)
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
      this.resetForm('queryRef')
      this.handleQuery()
    },
    /**
     * 多选框选中数据
     * @param {unknown} selection - 选择
     */
    handleSelectionChange(selection)
    {
      this.userIds = selection.map((item) => item.userId)
      this.multiple = !selection.length
    },
    /**
     * 打开授权用户表弹窗
     */
    openSelectUser()
    {
      this.$refs['selectRef'].show()
    },
    /**
     * 取消授权按钮操作
     * @param {Object} row - 行
     */
    cancelAuthUser(row)
    {
      this.$modal
        .confirm(`确认要取消该用户"${row.userName}"角色吗？`)
        .then(
          function ()
          {
            return authUserCancel({
              userId: row.userId,
              roleId: this.queryParams.roleId,
            })
          }.bind(this)
        )
        .then(() =>
        {
          this.getList()
          this.$modal.msgSuccess('取消授权成功')
        })
        .catch(() =>
        {
        })
    },
    /**
     * 批量取消授权按钮操作
     */
    cancelAuthUserAll()
    {
      const roleId = this.queryParams.roleId
      const uIds = this.userIds.join(',')
      this.$modal
        .confirm('是否取消选中用户授权数据项?')
        .then(function ()
        {
          return authUserCancelAll({
            roleId: roleId,
            userIds: uIds,
          })
        })
        .then(() =>
        {
          this.getList()
          this.$modal.msgSuccess('取消授权成功')
        })
        .catch(() =>
        {
        })
    },
  },
}
</script>
