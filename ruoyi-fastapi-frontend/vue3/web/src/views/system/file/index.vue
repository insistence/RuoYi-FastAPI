<template>
  <ManagementList>
    <template #filters>
      <file-search-form
        v-model:query-params="queryParams"
        v-model:date-range="dateRange"
        :show="showSearch"
        :dept-options="fileDeptOptions"
        @query="handleQuery"
        @reset="resetQuery"
      />

      <file-statistics :stats="fileStats" />
    </template>

    <template #actions>
      <el-row
        :gutter="10"
        class="mb8"
      >
        <el-col :span="1.5">
          <el-button
            type="primary"
            icon="Lock"
            :disabled="privateMultiple"
            @click="handleAcl()"
            v-hasPermi="['system:file:edit']"
          >
            {{ $t('files:permissions') }}</el-button
          >
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="warning"
            plain
            icon="Switch"
            :disabled="activeMultiple"
            @click="handleTransfer()"
            v-hasPermi="['system:file:transfer']"
          >
            {{ $t('files:transfer') }}</el-button
          >
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="success"
            plain
            icon="RefreshLeft"
            :disabled="restoreMultiple"
            @click="handleRestore()"
            v-hasPermi="['system:file:restore']"
          >
            {{ $t('components:restore') }}</el-button
          >
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="danger"
            plain
            icon="DeleteFilled"
            :disabled="purgeMultiple"
            @click="handlePurge()"
            v-hasPermi="['system:file:purge']"
          >
            {{ $t('files:deletePermanently') }}</el-button
          >
        </el-col>
        <el-col :span="1.5">
          <el-tooltip
            :disabled="!selectedReferencedCount"
            :content="$t('files:selectedFilesAreReferencedRemoveTheirReferencesFirst')"
            placement="top"
          >
            <span>
              <el-button
                type="danger"
                plain
                icon="Delete"
                :disabled="deleteMultiple"
                @click="handleDelete()"
                v-hasPermi="['system:file:remove']"
              >
                {{ $t('system:delete') }}</el-button
              >
            </span>
          </el-tooltip>
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="info"
            plain
            icon="Timer"
            @click="retentionPolicyDrawerRef?.open()"
            v-hasPermi="['system:file:edit']"
          >
            {{ $t('files:policy') }}</el-button
          >
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="info"
            plain
            icon="Connection"
            @click="reconcileDrawerRef?.open()"
            v-hasPermi="['system:file:reconcile']"
          >
            {{ $t('files:reconciliation') }}</el-button
          >
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="info"
            plain
            icon="Bell"
            @click="retentionReminderDrawerRef?.open()"
            v-hasPermi="['system:file:list']"
          >
            {{ $t('files:reminders') }}</el-button
          >
        </el-col>
        <right-toolbar
          v-model:showSearch="showSearch"
          @queryTable="getList"
        />
      </el-row>
    </template>

    <file-table
      :file-list="fileList"
      :loading="loading"
      @selection-change="handleSelectionChange"
      @view="handleView"
      @download="handleDownload"
      @reference="handleReference"
      @acl="handleAcl"
      @transfer="handleTransfer"
      @audit="handleAudit"
      @delete="handleDelete"
      @restore="handleRestore"
      @purge="handlePurge"
    />

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />

    <file-detail-dialog
      v-model="detailOpen"
      :detail="detail"
      @reference="handleReference"
    />
    <file-reference-drawer ref="referenceDrawerRef" />
    <file-retention-policy-drawer ref="retentionPolicyDrawerRef" />
    <file-retention-reminder-drawer
      ref="retentionReminderDrawerRef"
      @refresh="getList"
    />
    <file-acl-drawer
      ref="aclDrawerRef"
      @refresh="getList"
    />
    <file-transfer-dialog
      ref="transferDialogRef"
      @refresh="getList"
    />
    <file-audit-drawer ref="auditDrawerRef" />
    <file-reconcile-drawer
      ref="reconcileDrawerRef"
      @refresh="getList"
    />
  </ManagementList>
</template>

<script setup lang="ts" name="File">
import type { FileInfoDisplay, FileInfoPageQuery, FileStats } from '@/types/api/system/file.types'
import type { DeptTree } from '@/types/api/system/dept.types'
import { t } from '@/i18n/adapter'
import {
  delFile,
  getFile,
  getFileAclDeptTree,
  getFileStats,
  listFile,
  purgeFile,
  restoreFile,
} from '@/api/system/file'
import FileAclDrawer from './components/FileAclDrawer.vue'
import FileAuditDrawer from './components/FileAuditDrawer.vue'
import FileDetailDialog from './components/FileDetailDialog.vue'
import FileReferenceDrawer from './components/FileReferenceDrawer.vue'
import FileReconcileDrawer from './components/FileReconcileDrawer.vue'
import FileRetentionPolicyDrawer from './components/FileRetentionPolicyDrawer.vue'
import FileRetentionReminderDrawer from './components/FileRetentionReminderDrawer.vue'
import FileSearchForm from './components/FileSearchForm.vue'
import FileStatistics from './components/FileStatistics.vue'
import FileTable from './components/FileTable.vue'
import FileTransferDialog from './components/FileTransferDialog.vue'

const proxy = getCurrentInstance()!.proxy!
const fileList = ref<FileInfoDisplay[]>([])
const loading = ref(true)
const showSearch = ref(true)
const ids = ref<string[]>([])
const privateIds = ref<string[]>([])
const activeMultiple = ref(true)
const deleteMultiple = ref(true)
const privateMultiple = ref(true)
const restoreMultiple = ref(true)
const purgeMultiple = ref(true)
const selectedReferencedCount = ref(0)
const total = ref(0)
const dateRange = ref<string[]>([])
const detailOpen = ref(false)
const detail = ref<Partial<FileInfoDisplay>>({})
const fileDeptOptions = ref<DeptTree[]>([])
const referenceDrawerRef = ref<InstanceType<typeof FileReferenceDrawer>>()
const retentionPolicyDrawerRef = ref<InstanceType<typeof FileRetentionPolicyDrawer>>()
const retentionReminderDrawerRef = ref<InstanceType<typeof FileRetentionReminderDrawer>>()
const aclDrawerRef = ref<InstanceType<typeof FileAclDrawer>>()
const transferDialogRef = ref<InstanceType<typeof FileTransferDialog>>()
const auditDrawerRef = ref<InstanceType<typeof FileAuditDrawer>>()
const reconcileDrawerRef = ref<InstanceType<typeof FileReconcileDrawer>>()
const fileStats = reactive<FileStats>({
  totalCount: 0,
  totalSize: 0,
  publicSize: 0,
  privateSize: 0,
  activeCount: 0,
  deletedCount: 0,
  expiredCount: 0,
  retentionExpiringCount: 0,
  aclExpiringCount: 0,
})
const queryParams = reactive<FileInfoPageQuery & { pageNum: number; pageSize: number }>({
  pageNum: 1,
  pageSize: 10,
  originalName: undefined,
  accessType: undefined,
  status: 'active',
  createBy: undefined,
  ownerName: undefined,
  deptId: undefined,
  expirationStatus: undefined,
})

/** 查询文件列表 */
function getList() {
  loading.value = true
  const query = proxy.addDateRange({ ...queryParams }, dateRange.value)
  listFile(query)
    .then((response) => {
      fileList.value = response.rows
      total.value = response.total
    })
    .finally(() => {
      loading.value = false
    })
  getFileStats(query).then((response) => {
    Object.assign(fileStats, response.data)
  })
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.pageNum = 1
  getList()
}

/** 重置按钮操作 */
function resetQuery() {
  queryParams.pageNum = 1
  getList()
}

/** 多选框选中数据 */
function handleSelectionChange(selection: FileInfoDisplay[]) {
  ids.value = selection.map((item) => item.fileId)
  privateIds.value = selection
    .filter((item) => item.status === 'active' && item.accessType === 'private')
    .map((item) => item.fileId)
  selectedReferencedCount.value = selection.filter((item) => (item.referenceCount ?? 0) > 0).length
  activeMultiple.value = !selection.length || selection.some((item) => item.status !== 'active')
  deleteMultiple.value = activeMultiple.value || selectedReferencedCount.value > 0
  privateMultiple.value = !privateIds.value.length
  restoreMultiple.value = !selection.length || selection.some((item) => item.status !== 'deleted')
  purgeMultiple.value =
    !selection.length ||
    selection.some((item) => !['deleted', 'purging'].includes(item.status ?? ''))
}

/** 查看文件详情 */
function handleView(row: FileInfoDisplay) {
  getFile(row.fileId).then((response) => {
    detail.value = response.data
    detailOpen.value = true
  })
}

/** 下载文件 */
function handleDownload(row: FileInfoDisplay) {
  const displayName = encodeURIComponent(row.storedName || 'file')
  proxy.$download.file(`/system/file/download/${row.fileId}/${displayName}`)
}

/** 查看文件业务引用 */
function handleReference(row: FileInfoDisplay) {
  referenceDrawerRef.value?.open(row)
}

/** 配置文件访问权限 */
function handleAcl(row?: FileInfoDisplay) {
  aclDrawerRef.value?.open(row, ids.value, privateIds.value)
}

/** 转移文件 */
function handleTransfer(row?: FileInfoDisplay) {
  transferDialogRef.value?.open(row, ids.value)
}

/** 查看文件访问审计 */
function handleAudit(row: FileInfoDisplay) {
  auditDrawerRef.value?.open(row)
}

/** 删除文件 */
function handleDelete(row?: FileInfoDisplay) {
  const isSingle = row?.fileId
  if (isSingle && (row.referenceCount ?? 0) > 0) {
    proxy.$modal.msgWarning(t('files:thisFileIsStillReferencedRemoveItsReferencesBeforeDeleting'))
    return
  }
  if (!isSingle && selectedReferencedCount.value > 0) {
    proxy.$modal.msgWarning(
      t('files:selectedFilesAreReferencedRemoveTheirReferencesBeforeDeletingThem')
    )
    return
  }
  const fileIds = row?.fileId || ids.value
  const fileName = row?.originalName || t('files:valueFiles', { length: ids.value.length })
  proxy.$modal
    .confirm(t('files:moveValueToTheRecycleBin', { fileName }))
    .then(() => delFile(fileIds))
    .then(() => {
      getList()
      proxy.$modal.msgSuccess(t('files:fileMovedToRecycleBin'))
    })
    .catch(() => {})
}

/** 恢复文件 */
function handleRestore(row?: FileInfoDisplay) {
  const fileIds = row?.fileId || ids.value
  const fileName = row?.originalName || t('files:valueFiles', { length: ids.value.length })
  proxy.$modal
    .confirm(t('files:restoreValue', { fileName }))
    .then(() => restoreFile(fileIds))
    .then(() => {
      getList()
      proxy.$modal.msgSuccess(t('files:fileRestoredSuccessfully'))
    })
    .catch(() => {})
}

/** 永久清理文件 */
function handlePurge(row?: FileInfoDisplay) {
  const fileIds = row?.fileId || ids.value.join(',')
  const fileName = row?.originalName || t('files:valueFiles', { length: ids.value.length })
  proxy.$modal
    .confirm(t('files:permanentlyDeleteValueThisCannotBeUndone', { fileName }))
    .then(() => purgeFile(fileIds))
    .then(() => {
      getList()
      proxy.$modal.msgSuccess(t('files:filePermanentlyDeleted'))
    })
    .catch(() => {})
}

getList()
getFileAclDeptTree().then((response) => {
  fileDeptOptions.value = response.data
})
</script>
