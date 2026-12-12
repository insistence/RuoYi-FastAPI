<style lang="scss" scoped>
</style>

<template>
  <div class="app-container">
    <!-- 表单与查询条件 -->
    <el-form
      ref="queryRef"
      :model="queryParams"
      v-show="showSearch"
      :inline="true"
      label-width="68px">
      <!-- 角色名称 -->
      <el-form-item label="角色名称" prop="roleName">
        <el-input
          v-model="queryParams.roleName"
          style="width: 240px"
          placeholder="请输入角色名称"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 权限字符 -->
      <el-form-item label="权限字符" prop="roleKey">
        <el-input
          v-model="queryParams.roleKey"
          style="width: 240px"
          placeholder="请输入权限字符"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 状态 -->
      <el-form-item label="状态" prop="status">
        <el-select
          v-model="queryParams.status"
          style="width: 240px"
          placeholder="角色状态"
          clearable>
          <el-option
            :key="dict.value"
            v-for="dict in sysNormalDisable"
            :label="dict.label"
            :value="dict.value" />
        </el-select>
      </el-form-item>
      <!-- 创建时间 -->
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
          v-hasPermi="['system:role:add']"
          @click="handleAdd">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="Edit"
          :disabled="single"
          v-hasPermi="['system:role:edit']"
          @click="handleUpdate">修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          v-hasPermi="['system:role:remove']"
          @click="handleDelete">删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          v-hasPermi="['system:role:export']"
          @click="handleExport">导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
    </el-row>

    <!-- 表格数据 -->
    <el-table
      v-loading="loading"
      :data="roleList"
      @selection-change="handleSelectionChange">
      <el-table-column
        type="selection"
        width="55"
        align="center" />
      <!-- 角色编号 -->
      <el-table-column
        label="角色编号"
        prop="roleId"
        width="120" />
      <!-- 角色名称 -->
      <el-table-column
        label="角色名称"
        prop="roleName"
        :show-overflow-tooltip="true"
        width="150" />
      <!-- 权限字符 -->
      <el-table-column
        label="权限字符"
        prop="roleKey"
        :show-overflow-tooltip="true"
        width="150" />
      <!-- 显示顺序 -->
      <el-table-column
        label="显示顺序"
        prop="roleSort"
        width="100" />
      <!-- 状态 -->
      <el-table-column
        label="状态"
        align="center"
        width="100">
        <template #default="scope">
          <el-switch
            v-model="scope.row.status"
            active-value="0"
            inactive-value="1"
            @change="handleStatusChange(scope.row)"></el-switch>
        </template>
      </el-table-column>
      <!-- 创建时间 -->
      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime">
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
          <el-tooltip
            v-if="scope.row.roleId !== 1"
            content="修改"
            placement="top"
            :disabled="!pageActive || open || openDataScope">
            <el-button
              link
              type="primary"
              icon="Edit"
              v-hasPermi="['system:role:edit']"
              @click="handleUpdate(scope.row)"></el-button>
          </el-tooltip>
          <el-tooltip
            v-if="scope.row.roleId !== 1"
            content="删除"
            placement="top"
            :disabled="!pageActive || open || openDataScope">
            <el-button
              link
              type="primary"
              icon="Delete"
              v-hasPermi="['system:role:remove']"
              @click="handleDelete(scope.row)"></el-button>
          </el-tooltip>
          <el-tooltip
            v-if="scope.row.roleId !== 1"
            content="数据权限"
            placement="top"
            :disabled="!pageActive || open || openDataScope">
            <el-button
              link
              type="primary"
              icon="CircleCheck"
              v-hasPermi="['system:role:edit']"
              @click="handleDataScope(scope.row)"></el-button>
          </el-tooltip>
          <el-tooltip
            v-if="scope.row.roleId !== 1"
            content="分配用户"
            placement="top"
            :disabled="!pageActive || open || openDataScope">
            <el-button
              link
              type="primary"
              icon="User"
              v-hasPermi="['system:role:edit']"
              @click="handleAuthUser(scope.row)"></el-button>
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

    <!-- 添加或修改角色配置对话框 -->
    <el-dialog
      v-model="open"
      :title="title"
      width="500px"
      append-to-body>
      <!-- 表单与查询条件 -->
      <el-form
        ref="roleRef"
        :model="form"
        :rules="rules"
        label-width="100px">
        <el-form-item label="角色名称" prop="roleName">
          <el-input v-model="form.roleName" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item prop="roleKey">
          <template #label>
            <span>
              <el-tooltip
                content="控制器中定义的权限字符，如：RoleInterfaceAuthDependency('admin')"
                placement="top">
                <el-icon><question-filled /></el-icon>
              </el-tooltip>
              权限字符
            </span>
          </template>
          <el-input v-model="form.roleKey" placeholder="请输入权限字符" />
        </el-form-item>
        <el-form-item label="角色顺序" prop="roleSort">
          <el-input-number
            v-model="form.roleSort"
            controls-position="right"
            :min="0" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio
              :key="dict.value"
              v-for="dict in sysNormalDisable"
              :value="dict.value">{{ dict.label }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="菜单权限">
          <el-checkbox v-model="menuExpand" @change="handleCheckedTreeExpand($event, 'menu')">展开/折叠</el-checkbox>
          <el-checkbox v-model="menuNodeAll" @change="handleCheckedTreeNodeAll($event, 'menu')">全选/全不选</el-checkbox>
          <el-checkbox
            v-model="form.menuCheckStrictly"
            @change="handleCheckedTreeConnect($event, 'menu')">父子联动</el-checkbox>
          <el-tree
            ref="menuRef"
            class="tree-border"
            :data="menuOptions"
            show-checkbox
            node-key="id"
            :check-strictly="!form.menuCheckStrictly"
            empty-text="加载中，请稍候"
            :props="{ label: 'label', children: 'children' }"></el-tree>
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="form.remark"
            type="textarea"
            placeholder="请输入内容"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 分配角色数据权限对话框 -->
    <el-dialog
      v-model="openDataScope"
      :title="title"
      width="500px"
      append-to-body>
      <!-- 表单与查询条件 -->
      <el-form :model="form" label-width="80px">
        <el-form-item label="角色名称">
          <el-input v-model="form.roleName" :disabled="true" />
        </el-form-item>
        <el-form-item label="权限字符">
          <el-input v-model="form.roleKey" :disabled="true" />
        </el-form-item>
        <el-form-item label="权限范围">
          <el-select v-model="form.dataScope" @change="dataScopeSelectChange">
            <el-option
              :key="item.value"
              v-for="item in dataScopeOptions"
              :label="item.label"
              :value="item.value"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="数据权限" v-show="form.dataScope == 2">
          <el-checkbox v-model="deptExpand" @change="handleCheckedTreeExpand($event, 'dept')">展开/折叠</el-checkbox>
          <el-checkbox v-model="deptNodeAll" @change="handleCheckedTreeNodeAll($event, 'dept')">全选/全不选</el-checkbox>
          <el-checkbox
            v-model="form.deptCheckStrictly"
            @change="handleCheckedTreeConnect($event, 'dept')">父子联动</el-checkbox>
          <el-tree
            ref="deptRef"
            class="tree-border"
            :data="deptOptions"
            show-checkbox
            default-expand-all
            node-key="id"
            :check-strictly="!form.deptCheckStrictly"
            empty-text="加载中，请稍候"
            :props="{ label: 'label', children: 'children' }"></el-tree>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitDataScope">确 定</el-button>
          <el-button @click="cancelDataScope">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：页面 / 系统管理 / 角色 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Array}    sysNormalDisable   - 正常与停用状态字典
 * @data {Array}    roleList           - 角色列表
 * @data {Boolean}  pageActive         - 分页激活
 * @data {Boolean}  open               - 打开状态
 * @data {Boolean}  loading            - 加载状态
 * @data {Boolean}  showSearch         - 显示搜索
 * @data {Array}    ids                - 标识集合
 * @data {Boolean}  single             - 单选状态
 * @data {Boolean}  multiple           - 多选状态
 * @data {Number}   total              - 总数
 * @data {String}   title              - 标题
 * @data {Array}    dateRange          - 日期范围
 * @data {Array}    menuOptions        - 菜单选项
 * @data {Boolean}  menuExpand         - 菜单展开
 * @data {Boolean}  menuNodeAll        - 菜单节点全部
 * @data {Boolean}  deptExpand         - 部门展开
 * @data {Boolean}  deptNodeAll        - 部门节点全部
 * @data {Array}    deptOptions        - 部门选项
 * @data {Boolean}  openDataScope      - 打开状态数据范围
 * @data {Array}    dataScopeOptions   - 数据范围选项
 * @data {Object}   data               - 数据
 * @data {Function} getDisplayTimezone - 读取当前用户的显示时区
 * @data {Function} dataScope          - 模板使用的数据范围
 *
 * 事件说明：
 * @event getList                  - 查询角色列表
 * @event handleQuery              - 搜索按钮操作
 * @event resetQuery               - 重置按钮操作
 * @event handleDelete             - 删除按钮操作
 * @event handleExport             - 导出按钮操作
 * @event handleSelectionChange    - 多选框选中数据
 * @event handleStatusChange       - 角色状态修改
 * @event handleCommand            - 更多操作
 * @event handleAuthUser           - 分配用户
 * @event getMenuTreeselect        - 查询菜单树结构
 * @event getDeptAllCheckedKeys    - 所有部门节点数据
 * @event reset                    - 重置新增的表单以及其他数据
 * @event handleAdd                - 添加角色
 * @event handleUpdate             - 修改角色
 * @event getRoleMenuTreeselect    - 根据角色ID查询菜单树结构
 * @event getDeptTree              - 根据角色ID查询部门树结构
 * @event handleCheckedTreeExpand  - 树权限（展开/折叠）
 * @event handleCheckedTreeNodeAll - 树权限（全选/全不选）
 * @event handleCheckedTreeConnect - 树权限（父子联动）
 * @event getMenuAllCheckedKeys    - 所有菜单节点数据
 * @event submitForm               - 提交按钮
 * @event cancel                   - 取消按钮
 * @event dataScopeSelectChange    - 选择角色权限范围触发
 * @event handleDataScope          - 分配数据权限操作
 * @event submitDataScope          - 提交按钮（数据权限）
 * @event cancelDataScope          - 取消按钮（数据权限）
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { getDisplayTimezone } from '@/utils/time'
import {
  addRole,
  changeRoleStatus,
  dataScope,
  delRole,
  getRole,
  listRole,
  updateRole,
  deptTreeSelect,
} from '@/api/system/role'
import { roleMenuTreeselect, treeselect as menuTreeselect } from '@/api/system/menu'
export default
{
  name: 'Role',
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    const { sys_normal_disable: sysNormalDisable } = this.useDict('sys_normal_disable')
    componentData.sysNormalDisable = sysNormalDisable
    componentData.roleList = []
    componentData.pageActive = true
    componentData.open = false
    componentData.loading = true
    componentData.showSearch = true
    componentData.ids = []
    componentData.single = true
    componentData.multiple = true
    componentData.total = 0
    componentData.title = ''
    componentData.dateRange = []
    componentData.menuOptions = []
    componentData.menuExpand = false
    componentData.menuNodeAll = false
    componentData.deptExpand = true
    componentData.deptNodeAll = false
    componentData.deptOptions = []
    componentData.openDataScope = false
    componentData.dataScopeOptions = [
      {
        value: '1',
        label: '全部数据权限',
      },
      {
        value: '2',
        label: '自定数据权限',
      },
      {
        value: '3',
        label: '本部门数据权限',
      },
      {
        value: '4',
        label: '本部门及以下数据权限',
      },
      {
        value: '5',
        label: '仅本人数据权限',
      },
    ]
    componentData.data = {
      form: {},
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        roleName: undefined,
        roleKey: undefined,
        status: undefined,
      },
      rules: {
        roleName: [
          {
            required: true,
            message: '角色名称不能为空',
            trigger: 'blur',
          },
        ],
        roleKey: [
          {
            required: true,
            message: '权限字符不能为空',
            trigger: 'blur',
          },
        ],
        roleSort: [
          {
            required: true,
            message: '角色顺序不能为空',
            trigger: 'blur',
          },
        ],
      },
    }
    componentData.getDisplayTimezone = getDisplayTimezone
    componentData.dataScope = dataScope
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
   * 初始化组件业务
   */
  created()
  {
    this.getList()
    // 时区变化后重新查询日期范围，保留正在编辑的表单。
  },
  /**
   * 恢复缓存页面
   */
  activated()
  {
    this.pageActive = true
  },
  /**
   * 暂停缓存页面
   */
  deactivated()
  {
    this.pageActive = false
  },
  methods:
  {
    /**
     * 查询角色列表
     */
    getList()
    {
      this.loading = true
      listRole(this.addDateRange(this.queryParams, this.dateRange)).then((response) =>
      {
        this.roleList = response.rows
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
      this.handleQuery()
    },
    /**
     * 删除按钮操作
     * @param {Object} row - 行
     */
    handleDelete(row)
    {
      const roleIds = row.roleId || this.ids
      this.$modal
        .confirm(`是否确认删除角色编号为"${roleIds}"的数据项?`)
        .then(function ()
        {
          return delRole(roleIds)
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
        'system/role/export',
        {
          ...this.queryParams,
        },
        `role_${new Date().getTime()}.xlsx`
      )
    },
    /**
     * 多选框选中数据
     * @param {unknown} selection - 选择
     */
    handleSelectionChange(selection)
    {
      this.ids = selection.map((item) => item.roleId)
      this.single = selection.length != 1
      this.multiple = !selection.length
    },
    /**
     * 角色状态修改
     * @param {Object} row - 行
     */
    handleStatusChange(row)
    {
      const text = row.status === '0' ? '启用' : '停用'
      this.$modal
        .confirm(`确认要"${text}""${row.roleName}"角色吗?`)
        .then(function ()
        {
          return changeRoleStatus(row.roleId, row.status)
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
        case 'handleDataScope':
          this.handleDataScope(row)
          break
        case 'handleAuthUser':
          this.handleAuthUser(row)
          break
        default:
          break
      }
    },
    /**
     * 分配用户
     * @param {Object} row - 行
     */
    handleAuthUser(row)
    {
      this.$router.push(`/system/role-auth/user/${row.roleId}`)
    },
    /**
     * 查询菜单树结构
     */
    getMenuTreeselect()
    {
      menuTreeselect().then((response) =>
      {
        this.menuOptions = response.data
      })
    },
    /**
     * 所有部门节点数据
     * @returns {unknown} 当前处理结果
     */
    getDeptAllCheckedKeys()
    {
      // 目前被选中的部门节点
      const checkedKeys = this.$refs.deptRef.getCheckedKeys()
      // 半选中的部门节点

      const halfCheckedKeys = this.$refs.deptRef.getHalfCheckedKeys()
      checkedKeys.unshift.apply(checkedKeys, halfCheckedKeys)
      return checkedKeys
    },
    /**
     * 重置新增的表单以及其他数据
     */
    reset()
    {
      if (this.$refs.menuRef != undefined)
      {
        this.$refs.menuRef.setCheckedKeys([])
      }
      this.menuExpand = false
      this.menuNodeAll = false
      this.deptExpand = true
      this.deptNodeAll = false
      this.form = {
        roleId: undefined,
        roleName: undefined,
        roleKey: undefined,
        roleSort: 0,
        status: '0',
        menuIds: [],
        deptIds: [],
        menuCheckStrictly: true,
        deptCheckStrictly: true,
        remark: undefined,
      }
      this.resetForm('roleRef')
    },
    /**
     * 添加角色
     */
    handleAdd()
    {
      this.reset()
      this.getMenuTreeselect()
      this.open = true
      this.title = '添加角色'
    },
    /**
     * 修改角色
     * @param {Object} row - 行
     */
    handleUpdate(row)
    {
      this.reset()
      const roleId = row.roleId || this.ids
      const roleMenu = this.getRoleMenuTreeselect(roleId)
      getRole(roleId).then((response) =>
      {
        this.form = response.data
        this.form.roleSort = Number(this.form.roleSort)
        this.open = true
        nextTick(() =>
        {
          roleMenu.then((res) =>
          {
            const checkedKeys = res.checkedKeys
            checkedKeys.forEach((v) =>
            {
              nextTick(() =>
              {
                this.$refs.menuRef.setChecked(v, true, false)
              })
            })
          })
        })
      })
      this.title = '修改角色'
    },
    /**
     * 根据角色ID查询菜单树结构
     * @param {String|Number} roleId - 角色标识
     * @returns {unknown} 当前处理结果
     */
    getRoleMenuTreeselect(roleId)
    {
      return roleMenuTreeselect(roleId).then((response) =>
      {
        this.menuOptions = response.menus
        return response
      })
    },
    /**
     * 根据角色ID查询部门树结构
     * @param {String|Number} roleId - 角色标识
     * @returns {unknown} 当前处理结果
     */
    getDeptTree(roleId)
    {
      return deptTreeSelect(roleId).then((response) =>
      {
        this.deptOptions = response.depts
        return response
      })
    },
    /**
     * 树权限（展开/折叠）
     * @param {unknown} value - 值
     * @param {String} type - 类型
     */
    handleCheckedTreeExpand(value, type)
    {
      if (type == 'menu')
      {
        const treeList = this.menuOptions
        for (let i = 0; i < treeList.length; i++)
        {
          this.$refs.menuRef.store.nodesMap[treeList[i].id].expanded = value
        }
      }
      else if (type == 'dept')
      {
        const treeList = this.deptOptions
        for (let i = 0; i < treeList.length; i++)
        {
          this.$refs.deptRef.store.nodesMap[treeList[i].id].expanded = value
        }
      }
    },
    /**
     * 树权限（全选/全不选）
     * @param {unknown} value - 值
     * @param {String} type - 类型
     */
    handleCheckedTreeNodeAll(value, type)
    {
      if (type == 'menu')
      {
        this.$refs.menuRef.setCheckedNodes(value ? this.menuOptions : [])
      }
      else if (type == 'dept')
      {
        this.$refs.deptRef.setCheckedNodes(value ? this.deptOptions : [])
      }
    },
    /**
     * 树权限（父子联动）
     * @param {unknown} value - 值
     * @param {String} type - 类型
     */
    handleCheckedTreeConnect(value, type)
    {
      if (type == 'menu')
      {
        this.form.menuCheckStrictly = value ? true : false
      }
      else if (type == 'dept')
      {
        this.form.deptCheckStrictly = value ? true : false
      }
    },
    /**
     * 所有菜单节点数据
     * @returns {unknown} 当前处理结果
     */
    getMenuAllCheckedKeys()
    {
      // 目前被选中的菜单节点
      const checkedKeys = this.$refs.menuRef.getCheckedKeys()
      // 半选中的菜单节点

      const halfCheckedKeys = this.$refs.menuRef.getHalfCheckedKeys()
      checkedKeys.unshift.apply(checkedKeys, halfCheckedKeys)
      return checkedKeys
    },
    /**
     * 提交按钮
     */
    submitForm()
    {
      this.$refs['roleRef'].validate((valid) =>
      {
        if (valid)
        {
          if (this.form.roleId != undefined)
          {
            this.form.menuIds = this.getMenuAllCheckedKeys()
            updateRole(this.form).then(() =>
            {
              this.$modal.msgSuccess('修改成功')
              this.open = false
              this.getList()
            })
          }
          else
          {
            this.form.menuIds = this.getMenuAllCheckedKeys()
            addRole(this.form).then(() =>
            {
              this.$modal.msgSuccess('新增成功')
              this.open = false
              this.getList()
            })
          }
        }
      })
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
     * 选择角色权限范围触发
     * @param {unknown} value - 值
     */
    dataScopeSelectChange(value)
    {
      if (value !== '2')
      {
        this.$refs.deptRef.setCheckedKeys([])
      }
    },
    /**
     * 分配数据权限操作
     * @param {Object} row - 行
     */
    handleDataScope(row)
    {
      this.reset()
      const deptTreeSelect = this.getDeptTree(row.roleId)
      getRole(row.roleId).then((response) =>
      {
        this.form = response.data
        this.openDataScope = true
        nextTick(() =>
        {
          deptTreeSelect.then((res) =>
          {
            nextTick(() =>
            {
              if (this.$refs.deptRef)
              {
                this.$refs.deptRef.setCheckedKeys(res.checkedKeys)
              }
            })
          })
        })
      })
      this.title = '分配数据权限'
    },
    /**
     * 提交按钮（数据权限）
     */
    submitDataScope()
    {
      if (this.form.roleId != undefined)
      {
        this.form.deptIds = this.getDeptAllCheckedKeys()
        dataScope(this.form).then(() =>
        {
          this.$modal.msgSuccess('修改成功')
          this.openDataScope = false
          this.getList()
        })
      }
    },
    /**
     * 取消按钮（数据权限）
     */
    cancelDataScope()
    {
      this.openDataScope = false
      this.reset()
    },
  },
}
</script>
