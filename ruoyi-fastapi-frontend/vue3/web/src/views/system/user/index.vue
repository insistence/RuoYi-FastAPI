<style lang="scss" scoped>
</style>

<template>
  <div class="app-container tree-sidebar-manage-wrap">
    <!-- 组织机构 -->
    <tree-panel
      ref="deptTreeRef"
      title="组织机构"
      :tree-data="deptOptions"
      search-placeholder="请输入部门名称"
      storage-key="dept-sidebar-width"
      :defaultExpandAll="true"
      @node-click="handleNodeClick"
      @refresh="getDeptTree" />
    <div class="tree-sidebar-content">
      <div class="content-inner">
        <!-- 表单与查询条件 -->
        <el-form
          ref="queryRef"
          :model="queryParams"
          :inline="true"
          v-show="showSearch"
          label-width="68px">
          <el-form-item label="用户名称" prop="userName">
            <el-input
              v-model="queryParams.userName"
              style="width: 240px"
              placeholder="请输入用户名称"
              clearable
              @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item label="手机号码" prop="phonenumber">
            <el-input
              v-model="queryParams.phonenumber"
              style="width: 240px"
              placeholder="请输入手机号码"
              clearable
              @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item label="状态" prop="status">
            <el-select
              v-model="queryParams.status"
              style="width: 240px"
              placeholder="用户状态"
              clearable>
              <el-option
                :key="dict.value"
                v-for="dict in sysNormalDisable"
                :label="dict.label"
                :value="dict.value" />
            </el-select>
          </el-form-item>
          <el-form-item style="width: 308px" label="创建时间">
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
              type="primary"
              plain
              icon="Plus"
              v-hasPermi="['system:user:add']"
              @click="handleAdd">新增</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button
              type="success"
              plain
              icon="Edit"
              :disabled="single"
              v-hasPermi="['system:user:edit']"
              @click="handleUpdate">修改</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button
              type="danger"
              plain
              icon="Delete"
              :disabled="multiple"
              v-hasPermi="['system:user:remove']"
              @click="handleDelete">删除</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button
              type="info"
              plain
              icon="Upload"
              v-hasPermi="['system:user:import']"
              @click="handleImport">导入</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button
              type="warning"
              plain
              icon="Download"
              v-hasPermi="['system:user:export']"
              @click="handleExport">导出</el-button>
          </el-col>
          <right-toolbar
            v-model:showSearch="showSearch"
            :columns="columns"
            storageKey="xxxxxxxx"
            @query-table="getList"></right-toolbar>
        </el-row>

        <!-- 列表与表格数据 -->
        <el-table
          v-loading="loading"
          :data="userList"
          @selection-change="handleSelectionChange">
          <el-table-column
            type="selection"
            width="50"
            align="center" />
          <el-table-column
            key="userId"
            v-if="columns.userId.visible"
            label="用户编号"
            align="center"
            prop="userId" />
          <el-table-column
            key="userName"
            v-if="columns.userName.visible"
            label="用户名称"
            align="center"
            :show-overflow-tooltip="true">
            <template #default="scope">
              <a
                class="link-type"
                style="cursor: pointer"
                @click="handleViewData(scope.row)">{{ scope.row.userName }}</a>
            </template>
          </el-table-column>
          <el-table-column
            key="nickName"
            v-if="columns.nickName.visible"
            label="用户昵称"
            align="center"
            prop="nickName"
            :show-overflow-tooltip="true" />
          <el-table-column
            key="deptName"
            v-if="columns.deptName.visible"
            label="部门"
            align="center"
            prop="dept.deptName"
            :show-overflow-tooltip="true" />
          <el-table-column
            key="phonenumber"
            v-if="columns.phonenumber.visible"
            label="手机号码"
            align="center"
            prop="phonenumber"
            width="120" />
          <el-table-column
            key="status"
            v-if="columns.status.visible"
            label="状态"
            align="center">
            <template #default="scope">
              <el-switch
                v-model="scope.row.status"
                active-value="0"
                inactive-value="1"
                @change="handleStatusChange(scope.row)"></el-switch>
            </template>
          </el-table-column>
          <el-table-column
            v-if="columns.createTime.visible"
            label="创建时间"
            align="center"
            prop="createTime"
            width="160">
            <template #default="scope">
              <span>{{ parseTime(scope.row.createTime) }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="操作"
            align="center"
            width="150"
            class-name="small-padding fixed-width">
            <template #default="scope">
              <el-tooltip
                v-if="scope.row.userId !== 1"
                content="修改"
                placement="top">
                <el-button
                  link
                  type="primary"
                  icon="Edit"
                  v-hasPermi="['system:user:edit']"
                  @click="handleUpdate(scope.row)"></el-button>
              </el-tooltip>
              <el-tooltip
                v-if="scope.row.userId !== 1"
                content="删除"
                placement="top">
                <el-button
                  link
                  type="primary"
                  icon="Delete"
                  v-hasPermi="['system:user:remove']"
                  @click="handleDelete(scope.row)"></el-button>
              </el-tooltip>
              <el-tooltip
                v-if="scope.row.userId !== 1"
                content="重置密码"
                placement="top">
                <el-button
                  link
                  type="primary"
                  icon="Key"
                  v-hasPermi="['system:user:resetPwd']"
                  @click="handleResetPwd(scope.row)"></el-button>
              </el-tooltip>
              <el-tooltip
                v-if="scope.row.userId !== 1"
                content="分配角色"
                placement="top">
                <el-button
                  link
                  type="primary"
                  icon="CircleCheck"
                  v-hasPermi="['system:user:edit']"
                  @click="handleAuthRole(scope.row)"></el-button>
              </el-tooltip>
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
    </div>

    <!-- 添加或修改用户配置对话框 -->
    <el-dialog
      v-model="open"
      :title="title"
      width="600px"
      append-to-body>
      <!-- 表单与查询条件 -->
      <el-form
        ref="userRef"
        :model="form"
        :rules="rules"
        label-width="80px">
        <!-- 布局与操作区域 -->
        <el-row>
          <el-col :span="12">
            <el-form-item label="用户昵称" prop="nickName">
              <el-input
                v-model="form.nickName"
                placeholder="请输入用户昵称"
                maxlength="30" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="归属部门" prop="deptId">
              <el-tree-select
                v-model="form.deptId"
                :data="enabledDeptOptions"
                :props="{ value: 'id', label: 'label', children: 'children' }"
                value-key="id"
                placeholder="请选择归属部门"
                clearable
                check-strictly />
            </el-form-item>
          </el-col>
        </el-row>
        <!-- 布局与操作区域 -->
        <el-row>
          <el-col :span="12">
            <el-form-item label="手机号码" prop="phonenumber">
              <el-input
                v-model="form.phonenumber"
                placeholder="请输入手机号码"
                maxlength="11" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮箱" prop="email">
              <el-input
                v-model="form.email"
                placeholder="请输入邮箱"
                maxlength="50" />
            </el-form-item>
          </el-col>
        </el-row>
        <!-- 布局与操作区域 -->
        <el-row>
          <el-col :span="12">
            <el-form-item
              v-if="form.userId == undefined"
              label="用户名称"
              prop="userName">
              <el-input
                v-model="form.userName"
                placeholder="请输入用户名称"
                maxlength="30" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              v-if="form.userId == undefined"
              label="用户密码"
              prop="password"
              :rules="pwdValidator">
              <el-input
                v-model="form.password"
                placeholder="请输入用户密码"
                type="password"
                maxlength="20"
                show-password />
            </el-form-item>
          </el-col>
        </el-row>
        <!-- 布局与操作区域 -->
        <el-row>
          <el-col :span="12">
            <el-form-item label="用户性别">
              <el-select v-model="form.sex" placeholder="请选择">
                <el-option
                  :key="dict.value"
                  v-for="dict in sysUserSex"
                  :label="dict.label"
                  :value="dict.value"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-radio-group v-model="form.status">
                <el-radio
                  :key="dict.value"
                  v-for="dict in sysNormalDisable"
                  :value="dict.value">{{ dict.label }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- 布局与操作区域 -->
        <el-row>
          <el-col :span="12">
            <el-form-item label="岗位">
              <el-select
                v-model="form.postIds"
                multiple
                placeholder="请选择">
                <el-option
                  :key="item.postId"
                  v-for="item in postOptions"
                  :label="item.postName"
                  :value="item.postId"
                  :disabled="item.status == 1"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="角色">
              <el-select
                v-model="form.roleIds"
                multiple
                placeholder="请选择">
                <el-option
                  :key="item.roleId"
                  v-for="item in roleOptions"
                  :label="item.roleName"
                  :value="item.roleId"
                  :disabled="item.status == 1"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- 布局与操作区域 -->
        <el-row>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input
                v-model="form.remark"
                type="textarea"
                placeholder="请输入内容"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 用户详情抽屉 -->
    <user-view-drawer ref="userViewRef" />
    <!-- 用户导入对话框 -->
    <excel-import-dialog
      ref="importUserRef"
      title="用户导入"
      action="/system/user/importData"
      template-action="/system/user/importTemplate"
      template-file-name="user_template"
      update-support-label="是否更新已经存在的用户数据"
      @success="getList" />
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：页面 / 系统管理 / 用户 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Array}    pwdValidator       - 密码输入校验规则
 * @data {Function} pwdPromptValidator - 密码弹窗校验函数
 * @data {Array}    sysNormalDisable   - 正常与停用状态字典
 * @data {Array}    sysUserSex         - 用户性别字典
 * @data {Array}    userList           - 用户列表
 * @data {Boolean}  open               - 打开状态
 * @data {Boolean}  loading            - 加载状态
 * @data {Boolean}  showSearch         - 显示搜索
 * @data {Array}    ids                - 标识集合
 * @data {Boolean}  single             - 单选状态
 * @data {Boolean}  multiple           - 多选状态
 * @data {Number}   total              - 总数
 * @data {String}   title              - 标题
 * @data {Array}    dateRange          - 日期范围
 * @data {unknown}  deptOptions        - 部门选项
 * @data {unknown}  enabledDeptOptions - 启用部门选项
 * @data {unknown}  initPassword       - 创建用户时使用的初始密码
 * @data {Array}    postOptions        - 岗位选项
 * @data {Array}    roleOptions        - 角色选项
 * @data {Object}   columns            - 列显隐信息
 * @data {Object}   data               - 数据
 * @data {Function} getDisplayTimezone - 读取当前用户的显示时区
 *
 * 事件说明：
 * @event getList               - 查询用户列表
 * @event getDeptTree           - 查询部门下拉树结构
 * @event filterDisabledDept    - 过滤禁用的部门
 * @event handleNodeClick       - 节点单击事件
 * @event handleQuery           - 搜索按钮操作
 * @event resetQuery            - 重置按钮操作
 * @event handleDelete          - 删除按钮操作
 * @event handleExport          - 导出按钮操作
 * @event handleStatusChange    - 用户状态修改
 * @event handleCommand         - 更多操作
 * @event handleAuthRole        - 跳转角色分配
 * @event handleResetPwd        - 重置密码按钮操作
 * @event handleSelectionChange - 选择条数
 * @event handleViewData        - 详情按钮操作
 * @event handleImport          - 导入按钮操作
 * @event reset                 - 重置操作表单
 * @event cancel                - 取消按钮
 * @event handleAdd             - 新增按钮操作
 * @event handleUpdate          - 修改按钮操作
 * @event submitForm            - 提交按钮
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { getDisplayTimezone } from '@/utils/time'
import TreePanel from '@/components/TreePanel'
import ExcelImportDialog from '@/components/ExcelImportDialog'
import UserViewDrawer from './view'
import { usePasswordRule } from '@/utils/passwordRule'
import {
  changeUserStatus,
  listUser,
  resetUserPwd,
  delUser,
  getUser,
  updateUser,
  addUser,
  deptTreeSelect,
} from '@/api/system/user'
export default
{
  name: 'User',
  components:
  {
    TreePanel,
    ExcelImportDialog,
    UserViewDrawer,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    const { pwdValidator, pwdPromptValidator } = usePasswordRule()
    componentData.pwdValidator = pwdValidator
    componentData.pwdPromptValidator = pwdPromptValidator
    const { sys_normal_disable: sysNormalDisable, sys_user_sex: sysUserSex } = this.useDict(
      'sys_normal_disable',
      'sys_user_sex'
    )
    componentData.sysNormalDisable = sysNormalDisable
    componentData.sysUserSex = sysUserSex
    componentData.userList = []
    componentData.open = false
    componentData.loading = true
    componentData.showSearch = true
    componentData.ids = []
    componentData.single = true
    componentData.multiple = true
    componentData.total = 0
    componentData.title = ''
    componentData.dateRange = []
    componentData.deptOptions = undefined
    componentData.enabledDeptOptions = undefined
    componentData.initPassword = undefined
    componentData.postOptions = []
    componentData.roleOptions = []
    // 列显隐信息

    componentData.columns = {
      userId: {
        label: '用户编号',
        visible: true,
      },
      userName: {
        label: '用户名称',
        visible: true,
      },
      nickName: {
        label: '用户昵称',
        visible: true,
      },
      deptName: {
        label: '部门',
        visible: true,
      },
      phonenumber: {
        label: '手机号码',
        visible: true,
      },
      status: {
        label: '状态',
        visible: true,
      },
      createTime: {
        label: '创建时间',
        visible: true,
      },
    }
    componentData.data = {
      form: {},
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        userName: undefined,
        phonenumber: undefined,
        status: undefined,
        deptId: undefined,
      },
      rules: {
        userName: [
          {
            required: true,
            message: '用户名称不能为空',
            trigger: 'blur',
          },
          {
            min: 2,
            max: 20,
            message: '用户名称长度必须介于 2 和 20 之间',
            trigger: 'blur',
          },
        ],
        nickName: [
          {
            required: true,
            message: '用户昵称不能为空',
            trigger: 'blur',
          },
        ],
        email: [
          {
            type: 'email',
            message: '请输入正确的邮箱地址',
            trigger: ['blur', 'change'],
          },
        ],
        phonenumber: [
          {
            pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
            message: '请输入正确的手机号码',
            trigger: 'blur',
          },
        ],
      },
    }
    componentData.getDisplayTimezone = getDisplayTimezone
    return componentData
  },
  computed:
  {
    queryParams:
    {
      /**
       * 读取 queryParams 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.data.queryParams
      },
      /**
       * 更新 queryParams 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.data.queryParams = value
      },
    },
    form:
    {
      /**
       * 读取 form 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.data.form
      },
      /**
       * 更新 form 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.data.form = value
      },
    },
    rules:
    {
      /**
       * 读取 rules 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.data.rules
      },
      /**
       * 更新 rules 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.data.rules = value
      },
    },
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
   * 处理组件挂载
   */
  mounted()
  {
    this.getDeptTree()
    this.getList()
    this.getConfigKey('sys.user.initPassword').then((response) =>
    {
      this.initPassword = response.msg
    })
  },
  methods:
  {
    /**
     * 查询用户列表
     */
    getList()
    {
      this.loading = true
      listUser(this.addDateRange(this.queryParams, this.dateRange)).then((res) =>
      {
        this.loading = false
        this.userList = res.rows
        this.total = res.total
      })
    },
    /**
     * 查询部门下拉树结构
     */
    getDeptTree()
    {
      deptTreeSelect().then((response) =>
      {
        this.deptOptions = response.data
        this.enabledDeptOptions = this.filterDisabledDept(JSON.parse(JSON.stringify(response.data)))
      })
    },
    /**
     * 过滤禁用的部门
     * @param {Array} deptList - 部门列表
     * @returns {Array} 处理后得到的列表
     */
    filterDisabledDept(deptList)
    {
      return deptList.filter((dept) =>
      {
        if (dept.disabled)
        {
          return false
        }
        if (dept.children && dept.children.length)
        {
          dept.children = this.filterDisabledDept(dept.children)
        }
        return true
      })
    },
    /**
     * 节点单击事件
     * @param {unknown} data - 数据
     */
    handleNodeClick(data)
    {
      this.queryParams.deptId = data.id
      this.handleQuery()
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
      this.queryParams.deptId = undefined
      this.$refs.deptTreeRef.setCurrentKey(null)
      this.handleQuery()
    },
    /**
     * 删除按钮操作
     * @param {Object} row - 行
     */
    handleDelete(row)
    {
      const userIds = row.userId || this.ids
      this.$modal
        .confirm(`是否确认删除用户编号为"${userIds}"的数据项？`)
        .then(function ()
        {
          return delUser(userIds)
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
     * 导出按钮操作
     */
    handleExport()
    {
      this.download(
        'system/user/export',
        {
          ...this.queryParams,
        },
        `user_${new Date().getTime()}.xlsx`
      )
    },
    /**
     * 用户状态修改
     * @param {Object} row - 行
     */
    handleStatusChange(row)
    {
      const text = row.status === '0' ? '启用' : '停用'
      this.$modal
        .confirm(`确认要"${text}""${row.userName}"用户吗?`)
        .then(function ()
        {
          return changeUserStatus(row.userId, row.status)
        })
        .then(() =>
        {
          this.$modal.msgSuccess(`${text}成功`)
        })
        .catch(function ()
        {
          row.status = row.status === '0' ? '1' : '0'
        })
    },
    /**
     * 更多操作
     * @param {unknown} command - 命令
     * @param {Object} row - 行
     */
    handleCommand(command, row)
    {
      switch (command)
      {
        case 'handleResetPwd':
          this.handleResetPwd(row)
          break
        case 'handleAuthRole':
          this.handleAuthRole(row)
          break
        default:
          break
      }
    },
    /**
     * 跳转角色分配
     * @param {Object} row - 行
     */
    handleAuthRole(row)
    {
      const userId = row.userId
      this.$router.push(`/system/user-auth/role/${userId}`)
    },
    /**
     * 重置密码按钮操作
     * @param {Object} row - 行
     */
    handleResetPwd(row)
    {
      this.$prompt(`请输入「${row.userName}」的新密码`, '重置密码', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        closeOnClickModal: false,
        inputValidator: this.pwdPromptValidator,
      })
        .then(({ value }) =>
        {
          resetUserPwd(row.userId, value).then(() =>
          {
            this.$modal.msgSuccess(`修改成功，新密码是：${value}`)
          })
        })
        .catch(() =>
        {
        })
    },
    /**
     * 选择条数
     * @param {unknown} selection - 选择
     */
    handleSelectionChange(selection)
    {
      this.ids = selection.map((item) => item.userId)
      this.single = selection.length != 1
      this.multiple = !selection.length
    },
    /**
     * 详情按钮操作
     * @param {Object} row - 行
     */
    handleViewData(row)
    {
      this.$refs['userViewRef'].open(row.userId)
    },
    /**
     * 导入按钮操作
     */
    handleImport()
    {
      this.$refs['importUserRef'].open()
    },
    /**
     * 重置操作表单
     */
    reset()
    {
      this.form = {
        userId: undefined,
        deptId: undefined,
        userName: undefined,
        nickName: undefined,
        password: undefined,
        phonenumber: undefined,
        email: undefined,
        sex: undefined,
        status: '0',
        remark: undefined,
        postIds: [],
        roleIds: [],
      }
      this.resetForm('userRef')
    },
    /**
     * 取消按钮
     */
    cancel()
    {
      this.open = false
      this.reset()
    },
    /**
     * 新增按钮操作
     */
    handleAdd()
    {
      this.reset()
      getUser().then((response) =>
      {
        this.postOptions = response.posts
        this.roleOptions = response.roles
        this.open = true
        this.title = '添加用户'
        this.form.password = this.initPassword
      })
    },
    /**
     * 修改按钮操作
     * @param {Object} row - 行
     */
    handleUpdate(row)
    {
      this.reset()
      const userId = row.userId || this.ids
      getUser(userId).then((response) =>
      {
        this.form = response.data
        this.postOptions = response.posts
        this.roleOptions = response.roles
        this.form.postIds = response.postIds
        this.form.roleIds = response.roleIds
        this.open = true
        this.title = '修改用户'
        this.form.password = undefined
      })
    },
    /**
     * 提交按钮
     */
    submitForm()
    {
      this.$refs['userRef'].validate((valid) =>
      {
        if (valid)
        {
          if (this.form.userId != undefined)
          {
            updateUser(this.form).then(() =>
            {
              this.$modal.msgSuccess('修改成功')
              this.open = false
              this.getList()
            })
          }
          else
          {
            addUser(this.form).then(() =>
            {
              this.$modal.msgSuccess('新增成功')
              this.open = false
              this.getList()
            })
          }
        }
      })
    },
  },
}
</script>
