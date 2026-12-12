<style lang="scss" scoped>
</style>

<template>
  <div class="app-container">
    <h4 class="form-header h4">基本信息</h4>
    <el-form :model="form" label-width="80px">
      <el-row>
        <el-col :span="8" :offset="2">
          <el-form-item label="用户昵称" prop="nickName">
            <el-input v-model="form.nickName" disabled />
          </el-form-item>
        </el-col>
        <el-col :span="8" :offset="2">
          <el-form-item label="登录账号" prop="userName">
            <el-input v-model="form.userName" disabled />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <h4 class="form-header h4">角色信息</h4>
    <el-table
      ref="roleRef"
      v-loading="loading"
      :row-key="getRowKey"
      :data="roles.slice((pageNum - 1) * pageSize, pageNum * pageSize)"
      @row-click="clickRow"
      @selection-change="handleSelectionChange">
      <el-table-column
        label="序号"
        width="55"
        type="index"
        align="center">
        <template #default="scope">
          <span>{{ (pageNum - 1) * pageSize + scope.$index + 1 }}</span>
        </template>
      </el-table-column>
      <el-table-column
        type="selection"
        :reserve-selection="true"
        :selectable="checkSelectable"
        width="55"></el-table-column>
      <el-table-column
        label="角色编号"
        align="center"
        prop="roleId" />
      <el-table-column
        label="角色名称"
        align="center"
        prop="roleName" />
      <el-table-column
        label="权限字符"
        align="center"
        prop="roleKey" />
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

    <pagination
      v-model:page="pageNum"
      v-model:limit="pageSize"
      v-show="total > 0"
      :total="total" />

    <el-form label-width="100px">
      <div style="text-align: center; margin-left: -120px; margin-top: 30px">
        <el-button type="primary" @click="submitForm()">提交</el-button>
        <el-button @click="close()">返回</el-button>
      </div>
    </el-form>
  </div>
</template>

<script>
/**
 * 组件名称：authRole
 * 功能说明：页面 / 系统管理 / 用户 / 认证角色组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Boolean} loading  - 加载状态
 * @data {Number}  total    - 总数
 * @data {Number}  pageNum  - 分页数量
 * @data {Number}  pageSize - 分页大小
 * @data {Array}   roleIds  - 角色标识集合
 * @data {Array}   roles    - 角色集合
 * @data {Object}  form     - 表单
 *
 * 事件说明：
 * @event clickRow              - 单击选中行数据
 * @event handleSelectionChange - 多选框选中数据
 * @event getRowKey             - 保存选中的数据编号
 * @event checkSelectable       - 检查角色状态 检查角色状态
 * @event close                 - 关闭按钮
 * @event submitForm            - 提交按钮
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { getAuthRole, updateAuthRole } from '@/api/system/user'
export default
{
  name: 'AuthRole',
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.loading = true
    componentData.total = 0
    componentData.pageNum = 1
    componentData.pageSize = 10
    componentData.roleIds = []
    componentData.roles = []
    componentData.form = {
      nickName: undefined,
      userName: undefined,
      userId: undefined,
    }
    return componentData
  },
  /**
   * 初始化组件业务
   */
  created()
  {
    ;(() =>
    {
      const userId = this.$route.params && this.$route.params.userId
      if (userId)
      {
        this.loading = true
        getAuthRole(userId).then((response) =>
        {
          this.form = response.user
          this.roles = response.roles
          this.total = this.roles.length
          nextTick(() =>
          {
            this.roles.forEach((row) =>
            {
              if (row.flag)
              {
                this.$refs['roleRef'].toggleRowSelection(row)
              }
            })
          })
          this.loading = false
        })
      }
    })()
  },
  methods:
  {
    /**
     * 单击选中行数据
     * @param {Object} row - 行
     */
    clickRow(row)
    {
      if (this.checkSelectable(row))
      {
        this.$refs['roleRef'].toggleRowSelection(row)
      }
    },
    /**
     * 多选框选中数据
     * @param {unknown} selection - 选择
     */
    handleSelectionChange(selection)
    {
      this.roleIds = selection.map((item) => item.roleId)
    },
    /**
     * 保存选中的数据编号
     * @param {Object} row - 行
     * @returns {unknown} 当前处理结果
     */
    getRowKey(row)
    {
      return row.roleId
    },
    /**
     * 检查角色状态
     * @param {Object} row - 行
     * @returns {Boolean} 是否满足对应条件
     */
    checkSelectable(row)
    {
      return row.status === '0' ? true : false
    },
    /**
     * 关闭按钮
     */
    close()
    {
      const obj = {
        path: '/system/user',
      }
      this.$tab.closeOpenPage(obj)
    },
    /**
     * 提交按钮
     */
    submitForm()
    {
      const userId = this.form.userId
      const rIds = this.roleIds.join(',')
      updateAuthRole({
        userId: userId,
        roleIds: rIds,
      }).then(() =>
      {
        this.$modal.msgSuccess('授权成功')
        this.close()
      })
    },
  },
}
</script>
