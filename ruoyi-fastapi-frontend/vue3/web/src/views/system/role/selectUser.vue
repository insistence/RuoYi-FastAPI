<style lang="scss" scoped>
</style>

<template>
  <!-- 授权用户 -->
  <el-dialog
    v-model="visible"
    title="选择用户"
    width="800px"
    top="5vh"
    append-to-body>
    <!-- 表单与查询条件 -->
    <el-form
      ref="queryRef"
      :model="queryParams"
      :inline="true">
      <!-- 用户名称 -->
      <el-form-item label="用户名称" prop="userName">
        <el-input
          v-model="queryParams.userName"
          style="width: 180px"
          placeholder="请输入用户名称"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 手机号码 -->
      <el-form-item label="手机号码" prop="phonenumber">
        <el-input
          v-model="queryParams.phonenumber"
          style="width: 180px"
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
    <el-row>
      <!-- 列表与表格数据 -->
      <el-table
        ref="refTable"
        :data="userList"
        height="260px"
        @row-click="clickRow"
        @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55"></el-table-column>
        <el-table-column
          label="用户名称"
          prop="userName"
          :show-overflow-tooltip="true" />
        <el-table-column
          label="用户昵称"
          prop="nickName"
          :show-overflow-tooltip="true" />
        <el-table-column
          label="邮箱"
          prop="email"
          :show-overflow-tooltip="true" />
        <el-table-column
          label="手机"
          prop="phonenumber"
          :show-overflow-tooltip="true" />
        <el-table-column
          label="状态"
          align="center"
          prop="status">
          <template #default="scope">
            <dict-tag :options="sysNormalDisable" :value="scope.row.status" />
          </template>
        </el-table-column>
        <el-table-column
          label="创建时间"
          align="center"
          prop="createTime"
          width="180">
          <template #default="scope">
            <span>{{ parseTime(scope.row.createTime) }}</span>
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
    </el-row>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="handleSelectUser">确 定</el-button>
        <el-button @click="visible = false">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
/**
 * 组件名称：selectUser
 * 功能说明：页面 / 系统管理 / 角色 / 选择用户组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Number|String} roleId - 角色标识
 *
 * 变量说明：
 * @data {Array}   sysNormalDisable - 正常与停用状态字典
 * @data {Array}   userList         - 用户列表
 * @data {Boolean} visible          - 显示状态
 * @data {Number}  total            - 总数
 * @data {Array}   userIds          - 用户标识集合
 * @data {Object}  queryParams      - 查询参数
 *
 * 事件说明：
 * @event show                  - 显示弹框 显示弹框
 * @event clickRow              - 选择行
 * @event handleSelectionChange - 多选框选中数据 多选框选中数据
 * @event getList               - 查询表数据 查询表数据
 * @event handleQuery           - 搜索按钮操作
 * @event resetQuery            - 重置按钮操作
 * @event handleSelectUser      - 选择授权用户操作
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { authUserSelectAll, unallocatedUserList } from '@/api/system/role'
export default
{
  name: 'SelectUser',
  emits: ['ok'],
  expose: ['show'],
  props:
  {
    roleId: { type: [Number, String] },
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
    componentData.visible = false
    componentData.total = 0
    componentData.userIds = []
    componentData.queryParams = {
      pageNum: 1,
      pageSize: 10,
      roleId: undefined,
      userName: undefined,
      phonenumber: undefined,
    }
    return componentData
  },
  methods:
  {
    /**
     * 显示弹框
     */
    show()
    {
      this.queryParams.roleId = this.$props.roleId
      this.getList()
      this.visible = true
    },
    /**
     * 选择行
     * @param {Object} row - 行
     */
    clickRow(row)
    {
      this.$refs['refTable'].toggleRowSelection(row)
    },
    /**
     * 多选框选中数据
     * @param {unknown} selection - 选择
     */
    handleSelectionChange(selection)
    {
      this.userIds = selection.map((item) => item.userId)
    },
    /**
     * 查询表数据
     */
    getList()
    {
      unallocatedUserList(this.queryParams).then((res) =>
      {
        this.userList = res.rows
        this.total = res.total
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
      this.resetForm('queryRef')
      this.handleQuery()
    },
    /**
     * 选择授权用户操作
     */
    handleSelectUser()
    {
      const roleId = this.queryParams.roleId
      const uIds = this.userIds.join(',')
      if (uIds == '')
      {
        this.$modal.msgError('请选择要分配的用户')
        return
      }
      authUserSelectAll({
        roleId: roleId,
        userIds: uIds,
      }).then((res) =>
      {
        this.$modal.msgSuccess(res.msg)
        this.visible = false
        this.$emit('ok')
      })
    },
  },
}
</script>
