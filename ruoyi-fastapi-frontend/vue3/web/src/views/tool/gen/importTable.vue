<style lang="scss" scoped>
</style>

<template>
  <!-- 导入表 -->
  <el-dialog
    v-model="visible"
    title="导入表"
    width="800px"
    top="5vh"
    append-to-body>
    <!-- 表单与查询条件 -->
    <el-form
      ref="queryRef"
      :model="queryParams"
      :inline="true">
      <!-- 数据源 -->
      <el-form-item
        label="数据源"
        prop="dataSourceName"
        required>
        <el-select
          v-model="queryParams.dataSourceName"
          style="width: 220px"
          placeholder="请选择数据源"
          filterable
          @change="handleSourceChange">
          <el-option
            :key="source.name"
            v-for="source in $props.dataSources"
            :label="source.name + '（' + source.dbType + '）'"
            :value="source.name" />
        </el-select>
      </el-form-item>
      <!-- 表名称 -->
      <el-form-item label="表名称" prop="tableName">
        <el-input
          v-model="queryParams.tableName"
          style="width: 180px"
          placeholder="请输入表名称"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 表描述 -->
      <el-form-item label="表描述" prop="tableComment">
        <el-input
          v-model="queryParams.tableComment"
          style="width: 180px"
          placeholder="请输入表描述"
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
        ref="table"
        :data="dbTableList"
        height="260px"
        @row-click="clickRow"
        @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55"></el-table-column>
        <el-table-column
          prop="tableName"
          label="表名称"
          :show-overflow-tooltip="true"></el-table-column>
        <el-table-column
          prop="tableComment"
          label="表描述"
          :show-overflow-tooltip="true"></el-table-column>
        <el-table-column prop="createTime" label="创建时间">
          <template #default="scope">{{ parseTime(scope.row.createTime) || '-' }}</template>
        </el-table-column>
        <el-table-column prop="updateTime" label="更新时间"></el-table-column>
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
        <el-button type="primary" @click="handleImportTable">确 定</el-button>
        <el-button @click="visible = false">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
/**
 * 组件名称：importTable
 * 功能说明：页面 / 开发工具 / 代码生成 / 导入表格组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Array} dataSources - 数据数据源
 *
 * 变量说明：
 * @data {Number}  total       - 总数
 * @data {Boolean} visible     - 显示状态
 * @data {Array}   tables      - 表集合
 * @data {Array}   dbTableList - 数据库表格列表
 * @data {Object}  queryParams - 查询参数
 *
 * 事件说明：
 * @event show                  - 查询参数列表
 * @event handleSourceChange    - 切换数据源后重新查询可导入表
 * @event clickRow              - 单击选择行
 * @event handleSelectionChange - 多选框选中数据
 * @event getList               - 查询表数据
 * @event handleQuery           - 搜索按钮操作
 * @event resetQuery            - 重置按钮操作
 * @event handleImportTable     - 导入按钮操作
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { listDbTable, importTable } from '@/api/tool/gen'
export default
{
  emits: ['ok'],
  expose: ['show'],
  props:
  {
    /**
     * 默认
     * @returns {Array} 处理后得到的列表
     */
    dataSources: { type: Array, default: () => [] },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.total = 0
    componentData.visible = false
    componentData.tables = []
    componentData.dbTableList = []
    componentData.queryParams = {
      pageNum: 1,
      pageSize: 10,
      tableName: undefined,
      tableComment: undefined,
      dataSourceName: undefined,
    }
    return componentData
  },
  methods:
  {
    /**
     * 查询参数列表
     */
    show()
    {
      this.visible = true
      this.tables = []
      this.$refs.table?.clearSelection()
      const defaultSource =
        this.$props.dataSources.find((source) => source.isDefault) || this.$props.dataSources[0]
      this.queryParams.dataSourceName = defaultSource?.name
      this.getList()
    },
    /**
     * 切换数据源后重新查询可导入表
     */
    handleSourceChange()
    {
      this.tables = []
      this.$refs.table?.clearSelection()
      this.queryParams.pageNum = 1
      this.getList()
    },
    /**
     * 单击选择行
     * @param {Object} row - 行
     */
    clickRow(row)
    {
      this.$refs.table.toggleRowSelection(row)
    },
    /**
     * 多选框选中数据
     * @param {unknown} selection - 选择
     */
    handleSelectionChange(selection)
    {
      this.tables = selection.map((item) => item.tableName)
    },
    /**
     * 查询表数据
     */
    getList()
    {
      if (!this.queryParams.dataSourceName)
      {
        this.dbTableList = []
        this.total = 0
        return
      }
      listDbTable(this.queryParams).then((res) =>
      {
        this.dbTableList = res.rows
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
      const defaultSource =
        this.$props.dataSources.find((source) => source.isDefault) || this.$props.dataSources[0]
      this.queryParams.dataSourceName = defaultSource?.name
      this.handleQuery()
    },
    /**
     * 导入按钮操作
     */
    handleImportTable()
    {
      const tableNames = this.tables.join(',')
      if (tableNames == '')
      {
        this.$modal.msgError('请选择要导入的表')
        return
      }
      if (!this.queryParams.dataSourceName)
      {
        this.$modal.msgError('请选择数据源')
        return
      }
      importTable({
        tables: tableNames,
        dataSourceName: this.queryParams.dataSourceName,
      }).then((res) =>
      {
        this.$modal.msgSuccess(res.msg)
        if (res.code === 200)
        {
          this.visible = false
          this.$emit('ok')
        }
      })
    },
  },
}
</script>
