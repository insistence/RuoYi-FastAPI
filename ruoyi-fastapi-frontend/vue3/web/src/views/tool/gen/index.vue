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
      <!-- 表名称 -->
      <el-form-item label="表名称" prop="tableName">
        <el-input
          v-model="queryParams.tableName"
          style="width: 200px"
          placeholder="请输入表名称"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 表描述 -->
      <el-form-item label="表描述" prop="tableComment">
        <el-input
          v-model="queryParams.tableComment"
          style="width: 200px"
          placeholder="请输入表描述"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 数据源 -->
      <el-form-item label="数据源" prop="dataSourceName">
        <el-select
          v-model="queryParams.dataSourceName"
          style="width: 220px"
          placeholder="请选择数据源"
          clearable
          filterable>
          <el-option
            :key="source.name"
            v-for="source in dataSources"
            :label="source.name + '（' + source.dbType + '）'"
            :value="source.name" />
        </el-select>
      </el-form-item>
      <!-- 创建时间 -->
      <el-form-item style="width: 308px" label="创建时间">
        <el-date-picker
          v-model="dateRange"
          value-format="YYYY-MM-DD"
          type="daterange"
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
          icon="Download"
          :disabled="multiple"
          v-hasPermi="['tool:gen:code']"
          @click="handleGenTable">生成</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="Plus"
          v-hasRole="['admin']"
          @click="openCreateTable">创建</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="info"
          plain
          icon="Upload"
          v-hasPermi="['tool:gen:import']"
          @click="openImportTable">导入</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="Edit"
          :disabled="single"
          v-hasPermi="['tool:gen:edit']"
          @click="handleEditTable">修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          v-hasPermi="['tool:gen:remove']"
          @click="handleDelete">删除</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
    </el-row>

    <!-- 列表与表格数据 -->
    <el-table
      v-loading="loading"
      :data="tableList"
      @selection-change="handleSelectionChange">
      <el-table-column
        type="selection"
        align="center"
        width="55"></el-table-column>
      <!-- 序号 -->
      <el-table-column
        label="序号"
        type="index"
        width="50"
        align="center">
        <template #default="scope">
          <span>{{ (queryParams.pageNum - 1) * queryParams.pageSize + scope.$index + 1 }}</span>
        </template>
      </el-table-column>
      <!-- 表名称 -->
      <el-table-column
        label="表名称"
        align="center"
        prop="tableName"
        :show-overflow-tooltip="true" />
      <!-- 表描述 -->
      <el-table-column
        label="表描述"
        align="center"
        prop="tableComment"
        :show-overflow-tooltip="true" />
      <!-- 实体 -->
      <el-table-column
        label="实体"
        align="center"
        prop="className"
        :show-overflow-tooltip="true" />
      <!-- 数据源 -->
      <el-table-column
        label="数据源"
        align="center"
        prop="dataSourceName"
        width="160" />
      <!-- 创建时间 -->
      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        width="160" />
      <!-- 更新时间 -->
      <el-table-column
        label="更新时间"
        align="center"
        prop="updateTime"
        width="160" />
      <!-- 操作 -->
      <el-table-column
        label="操作"
        align="center"
        width="330"
        class-name="small-padding fixed-width">
        <template #default="scope">
          <el-tooltip content="预览" placement="top">
            <el-button
              link
              type="primary"
              icon="View"
              v-hasPermi="['tool:gen:preview']"
              @click="handlePreview(scope.row)"></el-button>
          </el-tooltip>
          <el-tooltip content="编辑" placement="top">
            <el-button
              link
              type="primary"
              icon="Edit"
              v-hasPermi="['tool:gen:edit']"
              @click="handleEditTable(scope.row)"></el-button>
          </el-tooltip>
          <el-tooltip content="删除" placement="top">
            <el-button
              link
              type="primary"
              icon="Delete"
              v-hasPermi="['tool:gen:remove']"
              @click="handleDelete(scope.row)"></el-button>
          </el-tooltip>
          <el-tooltip content="同步" placement="top">
            <el-button
              link
              type="primary"
              icon="Refresh"
              v-hasPermi="['tool:gen:edit']"
              @click="handleSynchDb(scope.row)"></el-button>
          </el-tooltip>
          <el-tooltip content="生成代码" placement="top">
            <el-button
              link
              type="primary"
              icon="Download"
              v-hasPermi="['tool:gen:code']"
              @click="handleGenTable(scope.row)"></el-button>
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
    <!-- 预览界面 -->
    <el-dialog
      class="scrollbar"
      v-model="preview.open"
      :title="preview.title"
      width="80%"
      top="5vh"
      append-to-body>
      <!-- 分页签内容 -->
      <el-tabs v-model="preview.activeName">
        <el-tab-pane
          :key="value"
          v-for="(value, key) in preview.data"
          :label="key.substring(key.lastIndexOf('/') + 1, key.indexOf('.jinja2'))"
          :name="key.substring(key.lastIndexOf('/') + 1, key.indexOf('.jinja2'))">
          <el-link
            style="float: right"
            underline="never"
            icon="DocumentCopy"
            v-copyText="value"
            v-copyText:callback="copyTextSuccess">&nbsp;复制</el-link>
          <pre>{{ value }}</pre>
        </el-tab-pane>
      </el-tabs>
    </el-dialog>
    <import-table
      ref="importRef"
      :data-sources="dataSources"
      @ok="handleQuery" />
    <create-table
      ref="createRef"
      :data-sources="dataSources"
      @ok="handleQuery" />
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：页面 / 开发工具 / 代码生成 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Array}   tableList           - 表格列表
 * @data {Boolean} loading             - 加载状态
 * @data {Boolean} showSearch          - 显示搜索
 * @data {Array}   ids                 - 标识集合
 * @data {Boolean} single              - 单选状态
 * @data {Boolean} multiple            - 多选状态
 * @data {Number}  total               - 总数
 * @data {Array}   tableNames          - 表格名称集合
 * @data {Array}   selectedSourceNames - 选中来源名称集合
 * @data {Array}   dateRange           - 日期范围
 * @data {String}  uniqueId            - Unique标识
 * @data {Array}   dataSources         - 数据数据源
 * @data {Object}  data                - 数据
 *
 * 事件说明：
 * @event getList               - 查询表集合
 * @event getDataSources        - 查询代码生成数据源选项
 * @event handleQuery           - 搜索按钮操作
 * @event handleGenTable        - 生成代码操作
 * @event handleSynchDb         - 同步数据库操作
 * @event openImportTable       - 打开导入表弹窗
 * @event openCreateTable       - 打开创建表弹窗
 * @event resetQuery            - 重置按钮操作
 * @event handlePreview         - 预览按钮
 * @event copyTextSuccess       - 复制代码成功
 * @event handleSelectionChange - 多选框选中数据 多选框选中数据
 * @event handleEditTable       - 修改按钮操作
 * @event handleDelete          - 删除按钮操作
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import {
  listDataSources,
  listTable,
  previewTable,
  delTable,
  genCode,
  synchDb,
} from '@/api/tool/gen'
import router from '@/router'
import importTable from './importTable'
import createTable from './createTable'
export default
{
  name: 'Gen',
  components:
  {
    importTable,
    createTable,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.tableList = []
    componentData.loading = true
    componentData.showSearch = true
    componentData.ids = []
    componentData.single = true
    componentData.multiple = true
    componentData.total = 0
    componentData.tableNames = []
    componentData.selectedSourceNames = []
    componentData.dateRange = []
    componentData.uniqueId = ''
    componentData.dataSources = []
    componentData.data = {
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        tableName: undefined,
        tableComment: undefined,
        dataSourceName: undefined,
      },
      preview: {
        open: false,
        title: '代码预览',
        data: {},
        activeName: 'do.py',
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
    preview:
    {
      /**
       * 读取 preview 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.data.preview
      },
      /**
       * 更新 preview 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.data.preview = value
      },
    },
  },
  /**
   * 初始化组件业务
   */
  created()
  {
    this.getList()
    this.getDataSources()
  },
  /**
   * 恢复缓存页面
   */
  activated()
  {
    const time = this.$route.query.t
    if (time != null && time != this.uniqueId)
    {
      this.uniqueId = time
      this.queryParams.pageNum = Number(this.$route.query.pageNum)
      this.dateRange = []
      this.resetForm('queryForm')
      this.getList()
    }
  },
  methods:
  {
    /**
     * 查询表集合
     */
    getList()
    {
      this.loading = true
      listTable(this.addDateRange(this.queryParams, this.dateRange)).then((response) =>
      {
        this.tableList = response.rows
        this.total = response.total
        this.loading = false
      })
    },
    /**
     * 查询代码生成数据源选项
     */
    getDataSources()
    {
      listDataSources().then((response) =>
      {
        this.dataSources = response.data || []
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
     * 生成代码操作
     * @param {Object} row - 行
     */
    handleGenTable(row)
    {
      const tbNames = row.tableName || this.tableNames
      if (tbNames == '')
      {
        this.$modal.msgError('请选择要生成的数据')
        return
      }
      const sourceNames = row.tableName ? [row.dataSourceName] : this.selectedSourceNames
      const uniqueSourceNames = [...new Set(sourceNames.filter(Boolean))]
      if (uniqueSourceNames.length !== 1)
      {
        this.$modal.msgError('请选择同一数据源下的生成配置')
        return
      }
      const dataSourceName = uniqueSourceNames[0]
      if (row.genType === '1')
      {
        genCode(row.tableName, dataSourceName).then((response) =>
        {
          this.$modal.msgSuccess(`成功生成到自定义路径：${row.genPath}`)
        })
      }
      else
      {
        const zipName = Array.isArray(tbNames) ? 'vfadmin.zip' : `${tbNames}.zip`
        const tables = encodeURIComponent(Array.isArray(tbNames) ? tbNames.join(',') : tbNames)
        this.$download.zip(
          `/tool/gen/batchGenCode?tables=${tables}&dataSourceName=${encodeURIComponent(dataSourceName)}`,
          zipName
        )
      }
    },
    /**
     * 同步数据库操作
     * @param {Object} row - 行
     */
    handleSynchDb(row)
    {
      const tableName = row.tableName
      this.$modal
        .confirm(`确认要强制同步"${tableName}"表结构吗？`)
        .then(function ()
        {
          return synchDb(tableName, row.dataSourceName)
        })
        .then(() =>
        {
          this.$modal.msgSuccess('同步成功')
        })
        .catch(() =>
        {
        })
    },
    /**
     * 打开导入表弹窗
     */
    openImportTable()
    {
      this.$refs['importRef'].show()
    },
    /**
     * 打开创建表弹窗
     */
    openCreateTable()
    {
      this.$refs['createRef'].show()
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
     * 预览按钮
     * @param {Object} row - 行
     */
    handlePreview(row)
    {
      previewTable(row.tableId).then((response) =>
      {
        this.preview.data = response.data
        this.preview.open = true
        this.preview.activeName = 'do.py'
      })
    },
    /**
     * 复制代码成功
     */
    copyTextSuccess()
    {
      this.$modal.msgSuccess('复制成功')
    },
    /**
     * 多选框选中数据
     * @param {unknown} selection - 选择
     */
    handleSelectionChange(selection)
    {
      this.ids = selection.map((item) => item.tableId)
      this.tableNames = selection.map((item) => item.tableName)
      this.selectedSourceNames = selection.map((item) => item.dataSourceName)
      this.single = selection.length != 1
      this.multiple = !selection.length
    },
    /**
     * 修改按钮操作
     * @param {Object} row - 行
     */
    handleEditTable(row)
    {
      const tableId = row.tableId || this.ids[0]
      const tableName = row.tableName || this.tableNames[0]
      const params = {
        pageNum: this.queryParams.pageNum,
      }
      this.$tab.openPage(`修改[${tableName}]生成配置`, `/tool/gen-edit/index/${tableId}`, params)
    },
    /**
     * 删除按钮操作
     * @param {Object} row - 行
     */
    handleDelete(row)
    {
      const tableIds = row.tableId || this.ids
      this.$modal
        .confirm(`是否确认删除表编号为"${tableIds}"的数据项？`)
        .then(function ()
        {
          return delTable(tableIds)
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
