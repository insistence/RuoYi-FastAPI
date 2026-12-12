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
      <!-- 字典名称 -->
      <el-form-item label="字典名称" prop="dictName">
        <el-input
          v-model="queryParams.dictName"
          style="width: 240px"
          placeholder="请输入字典名称"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 字典类型 -->
      <el-form-item label="字典类型" prop="dictType">
        <el-input
          v-model="queryParams.dictType"
          style="width: 240px"
          placeholder="请输入字典类型"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 状态 -->
      <el-form-item label="状态" prop="status">
        <el-select
          v-model="queryParams.status"
          style="width: 240px"
          placeholder="字典状态"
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
          v-hasPermi="['system:dict:add']"
          @click="handleAdd">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="Edit"
          :disabled="single"
          v-hasPermi="['system:dict:edit']"
          @click="handleUpdate">修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          v-hasPermi="['system:dict:remove']"
          @click="handleDelete">删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          v-hasPermi="['system:dict:export']"
          @click="handleExport">导出</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Refresh"
          v-hasPermi="['system:dict:remove']"
          @click="handleRefreshCache">刷新缓存</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
    </el-row>

    <!-- 列表与表格数据 -->
    <el-table
      v-loading="loading"
      :data="typeList"
      @selection-change="handleSelectionChange">
      <el-table-column
        type="selection"
        width="55"
        align="center" />
      <!-- 字典编号 -->
      <el-table-column
        label="字典编号"
        align="center"
        prop="dictId" />
      <!-- 字典名称 -->
      <el-table-column
        label="字典名称"
        align="center"
        prop="dictName"
        :show-overflow-tooltip="true" />
      <!-- 字典类型 -->
      <el-table-column
        label="字典类型"
        align="center"
        :show-overflow-tooltip="true">
        <template #default="scope">
          <a
            class="link-type"
            style="cursor: pointer"
            @click="handleViewData(scope.row)">{{ scope.row.dictType }}</a>
        </template>
      </el-table-column>
      <!-- 状态 -->
      <el-table-column
        label="状态"
        align="center"
        prop="status">
        <template #default="scope">
          <dict-tag :options="sysNormalDisable" :value="scope.row.status" />
        </template>
      </el-table-column>
      <!-- 备注 -->
      <el-table-column
        label="备注"
        align="center"
        prop="remark"
        :show-overflow-tooltip="true" />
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
        width="280"
        class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button
            link
            type="primary"
            icon="Edit"
            v-hasPermi="['system:dict:edit']"
            @click="handleUpdate(scope.row)">修改</el-button>
          <el-button
            link
            type="primary"
            icon="Operation"
            v-hasPermi="['system:dict:edit']"
            @click="handleDataList(scope.row)">列表</el-button>
          <el-button
            link
            type="primary"
            icon="Delete"
            v-hasPermi="['system:dict:remove']"
            @click="handleDelete(scope.row)">删除</el-button>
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

    <!-- 添加或修改参数配置对话框 -->
    <el-dialog
      v-model="open"
      :title="title"
      width="500px"
      append-to-body>
      <!-- 表单与查询条件 -->
      <el-form
        ref="dictRef"
        :model="form"
        :rules="rules"
        label-width="100px">
        <el-form-item label="字典名称" prop="dictName">
          <el-input v-model="form.dictName" placeholder="请输入字典名称" />
        </el-form-item>
        <el-form-item prop="dictType">
          <el-input v-model="form.dictType" placeholder="请输入字典类型" />
          <template #label>
            <span>
              <el-tooltip content="数据存储中的Key值，如：sys_user_sex" placement="top">
                <el-icon><question-filled /></el-icon>
              </el-tooltip>
              字典类型
            </span>
          </template>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio
              :key="dict.value"
              v-for="dict in sysNormalDisable"
              :value="dict.value">{{ dict.label }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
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

    <dict-data-drawer v-model:visible="drawerVisible" :row="drawerRow" />
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：页面 / 系统管理 / 字典 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Array}    sysNormalDisable   - 正常与停用状态字典
 * @data {Array}    typeList           - 类型列表
 * @data {Boolean}  open               - 打开状态
 * @data {Boolean}  loading            - 加载状态
 * @data {Boolean}  showSearch         - 显示搜索
 * @data {Array}    ids                - 标识集合
 * @data {Boolean}  single             - 单选状态
 * @data {Boolean}  multiple           - 多选状态
 * @data {Number}   total              - 总数
 * @data {String}   title              - 标题
 * @data {Array}    dateRange          - 日期范围
 * @data {Boolean}  drawerVisible      - 抽屉显示状态
 * @data {Object}   drawerRow          - 抽屉行
 * @data {Object}   data               - 数据
 * @data {Function} getDisplayTimezone - 读取当前用户的显示时区
 *
 * 事件说明：
 * @event getList               - 查询字典类型列表
 * @event cancel                - 取消按钮
 * @event reset                 - 表单重置
 * @event handleQuery           - 搜索按钮操作
 * @event resetQuery            - 重置按钮操作
 * @event handleAdd             - 新增按钮操作
 * @event handleSelectionChange - 多选框选中数据
 * @event handleViewData        - 字典数据抽屉
 * @event handleDataList        - 字典数据列表页面
 * @event handleUpdate          - 修改按钮操作
 * @event submitForm            - 提交按钮
 * @event handleDelete          - 删除按钮操作
 * @event handleExport          - 导出按钮操作
 * @event handleRefreshCache    - 刷新缓存按钮操作
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { getDisplayTimezone } from '@/utils/time'
import DictDataDrawer from './detail'
import useDictStore from '@/store/modules/dict'
import {
  listType,
  getType,
  delType,
  addType,
  updateType,
  refreshCache,
} from '@/api/system/dict/type'
export default
{
  name: 'Dict',
  components:
  {
    DictDataDrawer,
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
    componentData.typeList = []
    componentData.open = false
    componentData.loading = true
    componentData.showSearch = true
    componentData.ids = []
    componentData.single = true
    componentData.multiple = true
    componentData.total = 0
    componentData.title = ''
    componentData.dateRange = []
    componentData.drawerVisible = false
    componentData.drawerRow = {}
    componentData.data = {
      form: {},
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        dictName: undefined,
        dictType: undefined,
        status: undefined,
      },
      rules: {
        dictName: [
          {
            required: true,
            message: '字典名称不能为空',
            trigger: 'blur',
          },
        ],
        dictType: [
          {
            required: true,
            message: '字典类型不能为空',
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
     * 查询字典类型列表
     */
    getList()
    {
      this.loading = true
      listType(this.addDateRange(this.queryParams, this.dateRange)).then((response) =>
      {
        this.typeList = response.rows
        this.total = response.total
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
        dictId: undefined,
        dictName: undefined,
        dictType: undefined,
        status: '0',
        remark: undefined,
      }
      this.resetForm('dictRef')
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
     * 新增按钮操作
     */
    handleAdd()
    {
      this.reset()
      this.open = true
      this.title = '添加字典类型'
    },
    /**
     * 多选框选中数据
     * @param {unknown} selection - 选择
     */
    handleSelectionChange(selection)
    {
      this.ids = selection.map((item) => item.dictId)
      this.single = selection.length != 1
      this.multiple = !selection.length
    },
    /**
     * 字典数据抽屉
     * @param {Object} row - 行
     */
    handleViewData(row)
    {
      this.drawerRow = row
      this.drawerVisible = true
    },
    /**
     * 字典数据列表页面
     * @param {Object} row - 行
     */
    handleDataList(row)
    {
      this.$tab.openPage('字典数据', `/system/dict-data/index/${row.dictId}`)
    },
    /**
     * 修改按钮操作
     * @param {Object} row - 行
     */
    handleUpdate(row)
    {
      this.reset()
      const dictId = row.dictId || this.ids
      getType(dictId).then((response) =>
      {
        this.form = response.data
        this.open = true
        this.title = '修改字典类型'
      })
    },
    /**
     * 提交按钮
     */
    submitForm()
    {
      this.$refs['dictRef'].validate((valid) =>
      {
        if (valid)
        {
          if (this.form.dictId != undefined)
          {
            updateType(this.form).then((response) =>
            {
              this.$modal.msgSuccess('修改成功')
              this.open = false
              this.getList()
            })
          }
          else
          {
            addType(this.form).then((response) =>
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
     * 删除按钮操作
     * @param {Object} row - 行
     */
    handleDelete(row)
    {
      const dictIds = row.dictId || this.ids
      this.$modal
        .confirm(`是否确认删除字典编号为"${dictIds}"的数据项？`)
        .then(function ()
        {
          return delType(dictIds)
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
        'system/dict/type/export',
        {
          ...this.queryParams,
        },
        `dict_${new Date().getTime()}.xlsx`
      )
    },
    /**
     * 刷新缓存按钮操作
     */
    handleRefreshCache()
    {
      refreshCache().then(() =>
      {
        this.$modal.msgSuccess('刷新成功')
        useDictStore().cleanDict()
      })
    },
  },
}
</script>
