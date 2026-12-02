<template>
  <management-list>
    <template #filters>
      <el-form
        :validate-on-rule-change="false"
        :model="queryParams"
        ref="queryForm"
        size="small"
        :inline="true"
        v-show="showSearch"
        label-width="68px"
      >
        <el-form-item
          :label="$t('tool:gen.tableName')"
          prop="tableName"
        >
          <el-input
            v-model="queryParams.tableName"
            :placeholder="$t('tool:messages.enterTableName')"
            clearable
            @keyup.enter.native="handleQuery"
          />
        </el-form-item>
        <el-form-item
          :label="$t('tool:gen.tableComment')"
          prop="tableComment"
        >
          <el-input
            v-model="queryParams.tableComment"
            :placeholder="$t('tool:messages.enterTableDescription')"
            clearable
            @keyup.enter.native="handleQuery"
          />
        </el-form-item>
        <el-form-item
          :label="$t('tool:datasource.title')"
          prop="dataSourceName"
        >
          <el-select
            v-model="queryParams.dataSourceName"
            :placeholder="$t('tool:datasource.select')"
            clearable
            filterable
            style="width: 220px"
          >
            <el-option
              v-for="source in dataSources"
              :key="source.name"
              :label="source.name + '（' + source.dbType + '）'"
              :value="source.name"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('common:createdTime')">
          <el-date-picker
            v-model="dateRange"
            style="width: 240px"
            value-format="yyyy-MM-dd"
            type="daterange"
            range-separator="-"
            :start-placeholder="$t('common:startDate')"
            :end-placeholder="$t('common:endDate')"
          ></el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            icon="el-icon-search"
            size="mini"
            @click="handleQuery"
            >{{ $t('common:search') }}</el-button
          >
          <el-button
            icon="el-icon-refresh"
            size="mini"
            @click="resetQuery"
            >{{ $t('common:reset') }}</el-button
          >
        </el-form-item>
      </el-form>
    </template>
    <template #actions>
      <el-row
        :gutter="10"
        class="mb8"
      >
        <el-col :span="1.5">
          <el-button
            type="primary"
            plain
            icon="el-icon-download"
            size="mini"
            :disabled="multiple"
            @click="handleGenTable"
            v-hasPermi="['tool:gen:code']"
            >{{ $t('tool:messages.generate') }}</el-button
          >
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="primary"
            plain
            icon="el-icon-plus"
            size="mini"
            @click="openCreateTable"
            v-hasRole="['admin']"
            >{{ $t('tool:messages.create') }}</el-button
          >
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="info"
            plain
            icon="el-icon-upload"
            size="mini"
            @click="openImportTable"
            v-hasPermi="['tool:gen:import']"
            >{{ $t('system:user.import') }}</el-button
          >
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="success"
            plain
            icon="el-icon-edit"
            size="mini"
            :disabled="single"
            @click="handleEditTable"
            v-hasPermi="['tool:gen:edit']"
            >{{ $t('common:edit') }}</el-button
          >
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="danger"
            plain
            icon="el-icon-delete"
            size="mini"
            :disabled="multiple"
            @click="handleDelete"
            v-hasPermi="['tool:gen:remove']"
            >{{ $t('common:delete') }}</el-button
          >
        </el-col>
        <right-toolbar
          :showSearch.sync="showSearch"
          @queryTable="getList"
        ></right-toolbar>
      </el-row>
    </template>
    <el-table
      v-loading="loading"
      :data="tableList"
      @selection-change="handleSelectionChange"
    >
      <el-table-column
        type="selection"
        align="center"
        width="55"
      ></el-table-column>
      <el-table-column
        :label="$t('common:index')"
        type="index"
        width="50"
        align="center"
      >
        <template #default="scope">
          <span>{{ (queryParams.pageNum - 1) * queryParams.pageSize + scope.$index + 1 }}</span>
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('tool:gen.tableName')"
        align="center"
        prop="tableName"
        :show-overflow-tooltip="true"
        width="140"
      />
      <el-table-column
        :label="$t('tool:gen.tableComment')"
        align="center"
        prop="tableComment"
        :show-overflow-tooltip="true"
        width="140"
      />
      <el-table-column
        :label="$t('tool:messages.entity')"
        align="center"
        prop="className"
        :show-overflow-tooltip="true"
        width="140"
      />
      <el-table-column
        :label="$t('tool:datasource.title')"
        align="center"
        prop="dataSourceName"
        width="160"
      />
      <el-table-column
        :label="$t('common:createdTime')"
        align="center"
        prop="createTime"
        width="160"
      />
      <el-table-column
        :label="$t('common:updatedTime')"
        align="center"
        prop="updateTime"
        width="160"
      />
      <el-table-column
        :label="$t('common:actions')"
        align="center"
        class-name="small-padding fixed-width"
      >
        <template #default="scope">
          <el-button
            type="text"
            size="small"
            icon="el-icon-view"
            @click="handlePreview(scope.row)"
            v-hasPermi="['tool:gen:preview']"
            >{{ $t('common:preview') }}</el-button
          >
          <el-button
            type="text"
            data-action-tone="success"
            size="small"
            icon="el-icon-edit"
            @click="handleEditTable(scope.row)"
            v-hasPermi="['tool:gen:edit']"
            >{{ $t('common:editAction') }}</el-button
          >
          <el-button
            type="text"
            data-action-tone="danger"
            size="small"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['tool:gen:remove']"
            >{{ $t('common:delete') }}</el-button
          >
          <el-button
            type="text"
            size="small"
            icon="el-icon-refresh"
            @click="handleSynchDb(scope.row)"
            v-hasPermi="['tool:gen:edit']"
            >{{ $t('tool:messages.synchronize') }}</el-button
          >
          <el-button
            type="text"
            size="small"
            icon="el-icon-download"
            @click="handleGenTable(scope.row)"
            v-hasPermi="['tool:gen:code']"
            >{{ $t('tool:messages.generateCode') }}</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <pagination
      v-show="total > 0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />
    <template #dialogs>
      <el-dialog
        :title="preview.title"
        :visible.sync="preview.open"
        width="80%"
        top="5vh"
        append-to-body
        class="scrollbar"
      >
        <el-tabs v-model="preview.activeName">
          <el-tab-pane
            v-for="(value, key) in preview.data"
            :label="previewFileLabel(key)"
            :name="key"
            :key="key"
          >
            <el-link
              :underline="false"
              icon="el-icon-document-copy"
              v-clipboard:copy="value"
              v-clipboard:success="clipboardSuccess"
              style="float: right"
              >{{ $t('common:copy') }}</el-link
            >
            <pre><code class="hljs" v-html="highlightedCode(value, key)"></code></pre>
          </el-tab-pane>
        </el-tabs>
      </el-dialog>
      <import-table
        ref="import"
        :data-sources="dataSources"
        @ok="handleQuery"
      />
      <create-table
        ref="create"
        :data-sources="dataSources"
        @ok="handleQuery"
      />
    </template>
  </management-list>
</template>

<script lang="ts">
import type { GenTableRow, GenDataSource, GenTablePageQuery } from '@/types/api/tool/gen.types'

import { defineComponent } from 'vue'
import { t } from '@/i18n/adapter'
import { highlightPreviewCode, initialPreviewFile, previewFileLabel } from '@/utils/codePreview'

import {
  listDataSources,
  listTable,
  previewTable,
  delTable,
  genCode,
  synchDb,
} from '@/api/tool/gen'
import importTable from './importTable.vue'
import createTable from './createTable.vue'
import hljs from 'highlight.js/lib/core'
import 'highlight.js/styles/github.css'
hljs.registerLanguage('py', require('highlight.js/lib/languages/python'))
hljs.registerLanguage('html', require('highlight.js/lib/languages/xml'))
hljs.registerLanguage('vue', require('highlight.js/lib/languages/xml'))
hljs.registerLanguage('javascript', require('highlight.js/lib/languages/javascript'))
hljs.registerLanguage('typescript', require('highlight.js/lib/languages/typescript'))
hljs.registerLanguage('sql', require('highlight.js/lib/languages/sql'))
hljs.registerLanguage('json', require('highlight.js/lib/languages/json'))

export default defineComponent({
  name: 'Gen',
  components: { importTable, createTable },
  data() {
    return {
      // 遮罩层
      loading: true,
      // 唯一标识符
      uniqueId: '',
      // 选中数组
      ids: [] as number[],
      // 选中表数组
      tableNames: [] as string[],
      // 选中表的数据源数组
      selectedSourceNames: [] as (string | null | undefined)[],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 表数据
      tableList: [] as GenTableRow[],
      // 数据源选项
      dataSources: [] as GenDataSource[],
      // 日期范围
      dateRange: [] as string[],
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        tableName: undefined,
        tableComment: undefined,
        dataSourceName: undefined,
      } as GenTablePageQuery & { pageNum: number; pageSize: number },
      // 预览参数
      preview: {
        open: false,
        get title() {
          return t('tool:messages.codePreview')
        },
        data: {},
        activeName: '',
      } as {
        open: boolean
        title: string
        data: Record<string, string>
        activeName: string | number
      },
    }
  },
  created() {
    this.getList()
    this.getDataSources()
  },
  activated() {
    const time = this.$route.query.t
    if (typeof time === 'string' && time != this.uniqueId) {
      this.uniqueId = time
      this.queryParams.pageNum = Number(this.$route.query.pageNum)
      this.getList()
    }
  },
  methods: {
    previewFileLabel,
    /** 查询表集合 */
    getList() {
      this.loading = true
      listTable(this.addDateRange(this.queryParams, this.dateRange)).then((response) => {
        this.tableList = response.rows
        this.total = response.total
        this.loading = false
      })
    },
    /** 查询代码生成数据源选项 */
    getDataSources() {
      listDataSources().then((response) => {
        this.dataSources = response.data || []
      })
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1
      this.getList()
    },
    /** 生成代码操作 */
    handleGenTable(row: GenTableRow) {
      const tableNames = row.tableName || this.tableNames
      if (tableNames == '') {
        this.$modal.msgError(t('tool:messages.selectItemsToGenerate'))
        return
      }
      const sourceNames = row.tableName ? [row.dataSourceName] : this.selectedSourceNames
      const uniqueSourceNames = [...new Set(sourceNames.filter((name): name is string => !!name))]
      if (uniqueSourceNames.length !== 1) {
        this.$modal.msgError(t('tool:messages.selectGenerationConfigurationsFromTheSameDataSource'))
        return
      }
      const dataSourceName = uniqueSourceNames[0]
      if (row.genType === '1' && row.tableName) {
        genCode(row.tableName, dataSourceName).then(() => {
          this.$modal.msgSuccess(
            t('tool:confirmation.generatedFilesAtValue', { value0: row.genPath })
          )
        })
      } else {
        const zipName = Array.isArray(tableNames) ? 'ruoyi-fastapi.zip' : tableNames + '.zip'
        const tables = encodeURIComponent(
          Array.isArray(tableNames) ? tableNames.join(',') : tableNames
        )
        this.$download.zip(
          '/tool/gen/batchGenCode?tables=' +
            tables +
            '&dataSourceName=' +
            encodeURIComponent(dataSourceName),
          zipName
        )
      }
    },
    /** 同步数据库操作 */
    handleSynchDb(row: GenTableRow) {
      const tableName = row.tableName
      const dataSourceName = row.dataSourceName
      if (!tableName) return
      this.$modal
        .confirm(t('tool:confirmation.forceSynchronizationOfTableValue', { value0: tableName }))
        .then(function () {
          return synchDb(tableName, dataSourceName)
        })
        .then(() => {
          this.$modal.msgSuccess(t('tool:messages.synchronizedSuccessfully'))
        })
        .catch(() => {})
    },
    /** 打开导入表弹窗 */
    openImportTable() {
      ;(this.$refs.import as InstanceType<typeof importTable>).show()
    },
    /** 打开创建表弹窗 */
    openCreateTable() {
      ;(this.$refs.create as InstanceType<typeof createTable>).show()
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.dateRange = []
      this.resetForm('queryForm')
      this.handleQuery()
    },
    /** 预览按钮 */
    handlePreview(row: GenTableRow) {
      if (row.tableId == null) return
      previewTable(row.tableId).then((response) => {
        this.preview.data = response.data
        this.preview.open = true
        this.preview.activeName = initialPreviewFile(response.data)
      })
    },
    /** 高亮显示 */
    highlightedCode(code: string, key: string) {
      return highlightPreviewCode(code, key, hljs)
    },
    /** 复制代码成功 */
    clipboardSuccess() {
      this.$modal.msgSuccess(t('tool:messages.copiedSuccessfully'))
    },
    // 多选框选中数据
    handleSelectionChange(selection: GenTableRow[]) {
      this.ids = selection.map((item) => item.tableId).filter((id): id is number => id != null)
      this.tableNames = selection
        .map((item) => item.tableName)
        .filter((name): name is string => !!name)
      this.selectedSourceNames = selection.map((item) => item.dataSourceName)
      this.single = selection.length != 1
      this.multiple = !selection.length
    },
    /** 修改按钮操作 */
    handleEditTable(row: GenTableRow) {
      const tableId = row.tableId || this.ids[0]
      const tableName = row.tableName || this.tableNames[0]
      const params = { pageNum: String(this.queryParams.pageNum) }
      this.$tab.openPage(
        t('tool:confirmation.editGenerationSettingsForValue', { value0: tableName }),
        '/tool/gen-edit/index/' + tableId,
        params
      )
    },
    /** 删除按钮操作 */
    handleDelete(row: GenTableRow) {
      const tableIds = row.tableId || this.ids
      this.$modal
        .confirm(t('tool:confirmation.deleteTablesWithIDsValue', { value0: tableIds }))
        .then(function () {
          return delTable(tableIds)
        })
        .then(() => {
          this.getList()
          this.$modal.msgSuccess(t('common:deleteSuccess'))
        })
        .catch(() => {})
    },
  },
})
</script>
