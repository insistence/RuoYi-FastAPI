<template>
  <!-- 导入表 -->
  <el-dialog
    :title="$t('tools:importTables')"
    v-model="visible"
    width="800px"
    top="5vh"
    append-to-body
  >
    <el-form
      :model="queryParams"
      ref="queryRef"
      :inline="true"
    >
      <el-form-item
        :label="$t('tools:dataSource')"
        prop="dataSourceName"
        required
      >
        <el-select
          v-model="queryParams.dataSourceName"
          :placeholder="$t('tools:selectADataSource')"
          filterable
          style="width: 220px"
          @change="handleSourceChange"
        >
          <el-option
            v-for="source in props.dataSources"
            :key="source.name"
            :label="source.name + '（' + source.dbType + '）'"
            :value="source.name"
          />
        </el-select>
      </el-form-item>
      <el-form-item
        :label="$t('tools:tableName')"
        prop="tableName"
      >
        <el-input
          v-model="queryParams.tableName"
          :placeholder="$t('tools:enterTableName')"
          clearable
          style="width: 180px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item
        :label="$t('tools:tableDescription')"
        prop="tableComment"
      >
        <el-input
          v-model="queryParams.tableComment"
          :placeholder="$t('tools:enterTableDescription')"
          clearable
          style="width: 180px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          icon="Search"
          @click="handleQuery"
          >{{ $t('system:search') }}</el-button
        >
        <el-button
          icon="Refresh"
          @click="resetQuery"
          >{{ $t('system:reset') }}</el-button
        >
      </el-form-item>
    </el-form>
    <el-row>
      <el-table
        @row-click="clickRow"
        ref="table"
        :data="dbTableList"
        @selection-change="handleSelectionChange"
        height="260px"
      >
        <el-table-column
          type="selection"
          width="55"
        ></el-table-column>
        <el-table-column
          prop="tableName"
          :label="$t('tools:tableName')"
          :show-overflow-tooltip="true"
        ></el-table-column>
        <el-table-column
          prop="tableComment"
          :label="$t('tools:tableDescription')"
          :show-overflow-tooltip="true"
        ></el-table-column>
        <el-table-column
          prop="createTime"
          :label="$t('system:createdAt')"
        >
          <template #default="scope">{{ parseTime(scope.row.createTime) || '-' }}</template>
        </el-table-column>
        <el-table-column
          prop="updateTime"
          :label="$t('monitor:updatedAt')"
        ></el-table-column>
      </el-table>
      <pagination
        v-show="total > 0"
        :total="total"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="getList"
      />
    </el-row>
    <template #footer>
      <div class="dialog-footer">
        <el-button
          type="primary"
          @click="handleImportTable"
          >{{ $t('system:confirm') }}</el-button
        >
        <el-button @click="visible = false">{{ $t('system:cancel') }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import type { GenDataSource, GenTableDbRow, GenTablePageQuery } from '@/types/api/tool/gen.types'
import type { TableInstance } from 'element-plus'
import { t } from '@/i18n/adapter'
import { listDbTable, importTable } from '@/api/tool/gen'

const table = ref<TableInstance>()
const total = ref(0)
const visible = ref(false)
const tables = ref<string[]>([])
const dbTableList = ref<GenTableDbRow[]>([])
const proxy = getCurrentInstance()!.proxy!
const props = withDefaults(defineProps<{ dataSources?: GenDataSource[] }>(), {
  dataSources: () => [],
})

const queryParams = reactive<GenTablePageQuery & { pageNum: number; pageSize: number }>({
  pageNum: 1,
  pageSize: 10,
  tableName: undefined,
  tableComment: undefined,
  dataSourceName: undefined,
})

const emit = defineEmits<{ ok: [] }>()

/** 查询参数列表 */
function show() {
  visible.value = true
  tables.value = []
  table.value?.clearSelection()
  const defaultSource = props.dataSources.find((source) => source.isDefault) || props.dataSources[0]
  queryParams.dataSourceName = defaultSource?.name
  getList()
}

/** 切换数据源后重新查询可导入表 */
function handleSourceChange() {
  tables.value = []
  table.value?.clearSelection()
  queryParams.pageNum = 1
  getList()
}

/** 单击选择行 */
function clickRow(row: GenTableDbRow) {
  table.value?.toggleRowSelection(row)
}

/** 多选框选中数据 */
function handleSelectionChange(selection: GenTableDbRow[]) {
  tables.value = selection.flatMap((item) => (item.tableName ? [item.tableName] : []))
}

/** 查询表数据 */
function getList() {
  if (!queryParams.dataSourceName) {
    dbTableList.value = []
    total.value = 0
    return
  }
  listDbTable(queryParams).then((res) => {
    dbTableList.value = res.rows
    total.value = res.total
  })
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.pageNum = 1
  getList()
}

/** 重置按钮操作 */
function resetQuery() {
  proxy.resetForm('queryRef')
  const defaultSource = props.dataSources.find((source) => source.isDefault) || props.dataSources[0]
  queryParams.dataSourceName = defaultSource?.name
  handleQuery()
}

/** 导入按钮操作 */
function handleImportTable() {
  const tableNames = tables.value.join(',')
  if (tableNames == '') {
    proxy.$modal.msgError(t('tools:selectTablesToImport'))
    return
  }
  if (!queryParams.dataSourceName) {
    proxy.$modal.msgError(t('tools:selectADataSource'))
    return
  }
  importTable({ tables: tableNames, dataSourceName: queryParams.dataSourceName }).then((res) => {
    proxy.$modal.msgSuccess(res.msg)
    if (res.code === 200) {
      visible.value = false
      emit('ok')
    }
  })
}

defineExpose({
  show,
})
</script>
