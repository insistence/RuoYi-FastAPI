<style lang="scss" scoped>
</style>

<template>
  <div class="app-container">
    <!-- 表单与查询条件 -->
    <el-form
      ref="queryRef"
      :model="queryParams"
      :inline="true"
      v-show="showSearch">
      <!-- 部门名称 -->
      <el-form-item label="部门名称" prop="deptName">
        <el-input
          v-model="queryParams.deptName"
          style="width: 200px"
          placeholder="请输入部门名称"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 状态 -->
      <el-form-item label="状态" prop="status">
        <el-select
          v-model="queryParams.status"
          style="width: 200px"
          placeholder="部门状态"
          clearable>
          <el-option
            :key="dict.value"
            v-for="dict in sysNormalDisable"
            :label="dict.label"
            :value="dict.value" />
        </el-select>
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
          v-hasPermi="['system:dept:add']"
          @click="handleAdd">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Check"
          v-hasPermi="['system:dept:edit']"
          @click="handleSaveSort">保存排序</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="info"
          plain
          icon="Sort"
          @click="toggleExpandAll">展开/折叠</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
    </el-row>

    <!-- 列表与表格数据 -->
    <el-table
      v-if="refreshTable"
      v-loading="loading"
      :data="deptList"
      row-key="deptId"
      :default-expand-all="isExpandAll"
      :tree-props="{ children: 'children', hasChildren: 'hasChildren' }">
      <!-- 部门名称 -->
      <el-table-column
        prop="deptName"
        label="部门名称"
        width="260"></el-table-column>
      <!-- 排序 -->
      <el-table-column
        prop="orderNum"
        label="排序"
        width="200">
        <template #default="scope">
          <el-input-number
            v-model="scope.row.orderNum"
            style="width: 88px"
            controls-position="right"
            :min="0" />
        </template>
      </el-table-column>
      <!-- 状态 -->
      <el-table-column
        prop="status"
        label="状态"
        width="100">
        <template #default="scope">
          <dict-tag :options="sysNormalDisable" :value="scope.row.status" />
        </template>
      </el-table-column>
      <!-- 创建时间 -->
      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        width="200">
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
            icon="Edit"
            v-hasPermi="['system:dept:edit']"
            @click="handleUpdate(scope.row)">修改</el-button>
          <el-button
            link
            type="primary"
            icon="Plus"
            v-hasPermi="['system:dept:add']"
            @click="handleAdd(scope.row)">新增</el-button>
          <el-button
            v-if="scope.row.parentId != 0"
            link
            type="primary"
            icon="Delete"
            v-hasPermi="['system:dept:remove']"
            @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 添加或修改部门对话框 -->
    <el-dialog
      v-model="open"
      :title="title"
      width="600px"
      append-to-body>
      <!-- 表单与查询条件 -->
      <el-form
        ref="deptRef"
        :model="form"
        :rules="rules"
        label-width="80px">
        <!-- 布局与操作区域 -->
        <el-row>
          <el-col v-if="form.parentId !== 0" :span="24">
            <el-form-item label="上级部门" prop="parentId">
              <el-tree-select
                v-model="form.parentId"
                :data="deptOptions"
                :props="{ value: 'deptId', label: 'deptName', children: 'children' }"
                value-key="deptId"
                placeholder="选择上级部门"
                check-strictly />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="部门名称" prop="deptName">
              <el-input v-model="form.deptName" placeholder="请输入部门名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="显示排序" prop="orderNum">
              <el-input-number
                v-model="form.orderNum"
                controls-position="right"
                :min="0" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="负责人" prop="leader">
              <el-input
                v-model="form.leader"
                placeholder="请输入负责人"
                maxlength="20" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话" prop="phone">
              <el-input
                v-model="form.phone"
                placeholder="请输入联系电话"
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
          <el-col :span="12">
            <el-form-item label="部门状态">
              <el-radio-group v-model="form.status">
                <el-radio
                  :key="dict.value"
                  v-for="dict in sysNormalDisable"
                  :value="dict.value">{{ dict.label }}</el-radio>
              </el-radio-group>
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
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：页面 / 系统管理 / 部门 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Array}   sysNormalDisable - 正常与停用状态字典
 * @data {Array}   deptList         - 部门列表
 * @data {Boolean} open             - 打开状态
 * @data {Boolean} loading          - 加载状态
 * @data {Boolean} showSearch       - 显示搜索
 * @data {String}  title            - 标题
 * @data {Array}   deptOptions      - 部门选项
 * @data {Boolean} isExpandAll      - 是否展开全部
 * @data {Boolean} refreshTable     - 刷新表格
 * @data {Object}  originalOrders   - OriginalOrders
 * @data {Object}  data             - 数据
 *
 * 事件说明：
 * @event getList              - 查询部门列表
 * @event cancel               - 取消按钮
 * @event reset                - 表单重置
 * @event handleQuery          - 搜索按钮操作
 * @event resetQuery           - 重置按钮操作
 * @event handleAdd            - 新增按钮操作
 * @event toggleExpandAll      - 展开/折叠操作
 * @event handleUpdate         - 修改按钮操作
 * @event submitForm           - 提交按钮
 * @event recordOriginalOrders - 递归记录原始排序
 * @event handleSaveSort       - 保存排序
 * @event handleDelete         - 删除按钮操作
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import {
  listDept,
  getDept,
  delDept,
  addDept,
  updateDept,
  updateDeptSort,
  listDeptExcludeChild,
} from '@/api/system/dept'
export default
{
  name: 'Dept',
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    const { sys_normal_disable: sysNormalDisable } = this.useDict('sys_normal_disable')
    componentData.sysNormalDisable = sysNormalDisable
    componentData.deptList = []
    componentData.open = false
    componentData.loading = true
    componentData.showSearch = true
    componentData.title = ''
    componentData.deptOptions = []
    componentData.isExpandAll = true
    componentData.refreshTable = true
    componentData.originalOrders = {}
    componentData.data = {
      form: {},
      queryParams: {
        deptName: undefined,
        status: undefined,
      },
      rules: {
        parentId: [
          {
            required: true,
            message: '上级部门不能为空',
            trigger: 'blur',
          },
        ],
        deptName: [
          {
            required: true,
            message: '部门名称不能为空',
            trigger: 'blur',
          },
        ],
        orderNum: [
          {
            required: true,
            message: '显示排序不能为空',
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
        phone: [
          {
            pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
            message: '请输入正确的手机号码',
            trigger: 'blur',
          },
        ],
      },
    }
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
     * 查询部门列表
     */
    getList()
    {
      this.loading = true
      listDept(this.queryParams).then((response) =>
      {
        this.deptList = this.handleTree(response.data, 'deptId')
        this.recordOriginalOrders(this.deptList)
        this.loading = false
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
     * 表单重置
     */
    reset()
    {
      this.form = {
        deptId: undefined,
        parentId: undefined,
        deptName: undefined,
        orderNum: 0,
        leader: undefined,
        phone: undefined,
        email: undefined,
        status: '0',
      }
      this.resetForm('deptRef')
    },
    /**
     * 搜索按钮操作
     */
    handleQuery()
    {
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
     * 新增按钮操作
     * @param {Object} row - 行
     */
    handleAdd(row)
    {
      this.reset()
      listDept().then((response) =>
      {
        this.deptOptions = this.handleTree(response.data, 'deptId')
      })
      if (row != undefined)
      {
        this.form.parentId = row.deptId
      }
      this.open = true
      this.title = '添加部门'
    },
    /**
     * 展开/折叠操作
     */
    toggleExpandAll()
    {
      this.refreshTable = false
      this.isExpandAll = !this.isExpandAll
      nextTick(() =>
      {
        this.refreshTable = true
      })
    },
    /**
     * 修改按钮操作
     * @param {Object} row - 行
     */
    handleUpdate(row)
    {
      this.reset()
      listDeptExcludeChild(row.deptId).then((response) =>
      {
        this.deptOptions = this.handleTree(response.data, 'deptId')
      })
      getDept(row.deptId).then((response) =>
      {
        this.form = response.data
        this.open = true
        this.title = '修改部门'
      })
    },
    /**
     * 提交按钮
     */
    submitForm()
    {
      this.$refs['deptRef'].validate((valid) =>
      {
        if (valid)
        {
          if (this.form.deptId != undefined)
          {
            updateDept(this.form).then((response) =>
            {
              this.$modal.msgSuccess('修改成功')
              this.open = false
              this.getList()
            })
          }
          else
          {
            addDept(this.form).then((response) =>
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
     * 递归记录原始排序
     * @param {Array} list - 列表
     */
    recordOriginalOrders(list)
    {
      list.forEach((item) =>
      {
        this.originalOrders[item.deptId] = item.orderNum
        if (item.children && item.children.length)
        {
          this.recordOriginalOrders(item.children)
        }
      })
    },
    /**
     * 保存排序
     */
    handleSaveSort()
    {
      const changedDeptIds = []
      const changedOrderNums = []
      /**
       * 收集Changed
       * @param {Array} list - 列表
       */
      const collectChanged = (list) =>
      {
        list.forEach((item) =>
        {
          if (String(this.originalOrders[item.deptId]) !== String(item.orderNum))
          {
            changedDeptIds.push(item.deptId)
            changedOrderNums.push(item.orderNum)
          }
          if (item.children && item.children.length)
          {
            collectChanged(item.children)
          }
        })
      }
      collectChanged(this.deptList)
      if (changedDeptIds.length === 0)
      {
        this.$modal.msgWarning('未检测到排序修改')
        return
      }
      updateDeptSort({
        deptIds: changedDeptIds.join(','),
        orderNums: changedOrderNums.join(','),
      }).then(() =>
      {
        this.$modal.msgSuccess('排序保存成功')
        this.recordOriginalOrders(this.deptList)
      })
    },
    /**
     * 删除按钮操作
     * @param {Object} row - 行
     */
    handleDelete(row)
    {
      this.$modal
        .confirm(`是否确认删除名称为"${row.deptName}"的数据项?`)
        .then(function ()
        {
          return delDept(row.deptId)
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
