<template>
  <management-list>
    <template #filters>
      <file-search-form
        :query-params="queryParams"
        :date-range.sync="dateRange"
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
            plain
            size="mini"
            icon="el-icon-lock"
            :disabled="privateMultiple"
            @click="handleAcl()"
            v-hasPermi="['system:file:edit']"
            >{{ $t('file:messages.permissions') }}</el-button
          >
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="warning"
            plain
            size="mini"
            icon="el-icon-sort"
            :disabled="activeMultiple"
            @click="handleTransfer()"
            v-hasPermi="['system:file:transfer']"
            >{{ $t('file:messages.transfer') }}</el-button
          >
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="success"
            plain
            size="mini"
            icon="el-icon-refresh-left"
            :disabled="restoreMultiple"
            @click="handleRestore()"
            v-hasPermi="['system:file:restore']"
            >{{ $t('common:restore') }}</el-button
          >
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="danger"
            plain
            size="mini"
            icon="el-icon-delete-solid"
            :disabled="purgeMultiple"
            @click="handlePurge()"
            v-hasPermi="['system:file:purge']"
            >{{ $t('file:messages.deletePermanently') }}</el-button
          >
        </el-col>
        <el-col :span="1.5">
          <el-tooltip
            :disabled="!selectedReferencedCount"
            :content="$t('file:messages.selectedFilesAreReferencedRemoveTheirReferencesFirst')"
            placement="top"
          >
            <span>
              <el-button
                type="danger"
                plain
                size="mini"
                icon="el-icon-delete"
                :disabled="deleteMultiple"
                @click="handleDelete()"
                v-hasPermi="['system:file:remove']"
                >{{ $t('common:delete') }}</el-button
              >
            </span>
          </el-tooltip>
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="info"
            plain
            size="mini"
            icon="el-icon-timer"
            @click="openFileRetentionPolicyDrawer"
            v-hasPermi="['system:file:edit']"
            >{{ $t('file:messages.policy') }}</el-button
          >
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="info"
            plain
            size="mini"
            icon="el-icon-connection"
            @click="openFileReconcileDrawer"
            v-hasPermi="['system:file:reconcile']"
            >{{ $t('file:messages.reconciliation') }}</el-button
          >
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="info"
            plain
            size="mini"
            icon="el-icon-bell"
            @click="openFileRetentionReminderDrawer"
            v-hasPermi="['system:file:list']"
            >{{ $t('file:messages.reminders') }}</el-button
          >
        </el-col>
        <right-toolbar
          :show-search.sync="showSearch"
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
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />
    <template #dialogs>
      <file-detail-dialog
        :open.sync="detailOpen"
        :detail="detail"
        @reference="handleReference"
      />
      <file-reference-drawer ref="referenceDrawer" />
      <file-retention-policy-drawer ref="retentionPolicyDrawer" />
      <file-retention-reminder-drawer
        ref="retentionReminderDrawer"
        @refresh="getList"
      />
      <file-acl-drawer
        ref="aclDrawer"
        @refresh="getList"
      />
      <file-transfer-dialog
        ref="transferDialog"
        @refresh="getList"
      />
      <file-audit-drawer ref="auditDrawer" />
      <file-reconcile-drawer
        ref="reconcileDrawer"
        @refresh="getList"
      />
    </template>
  </management-list>
</template>

<script lang="ts">
import type { FileInfoDisplay, FileStats, FileInfoPageQuery } from '@/types/api/system/file.types'
import type { DeptTree } from '@/types/api/system/dept.types'

import { defineComponent } from 'vue'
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

export default defineComponent({
  name: 'File',
  components: {
    FileAclDrawer,
    FileAuditDrawer,
    FileDetailDialog,
    FileReferenceDrawer,
    FileReconcileDrawer,
    FileRetentionPolicyDrawer,
    FileRetentionReminderDrawer,
    FileSearchForm,
    FileStatistics,
    FileTable,
    FileTransferDialog,
  },
  data() {
    return {
      fileList: [] as FileInfoDisplay[],
      loading: true,
      showSearch: true,
      ids: [] as string[],
      privateIds: [] as string[],
      activeMultiple: true,
      deleteMultiple: true,
      privateMultiple: true,
      restoreMultiple: true,
      purgeMultiple: true,
      selectedReferencedCount: 0,
      total: 0,
      dateRange: [] as string[],
      detailOpen: false,
      detail: {} as Partial<FileInfoDisplay>,
      fileDeptOptions: [] as DeptTree[],
      fileStats: {
        totalCount: 0,
        totalSize: 0,
        publicSize: 0,
        privateSize: 0,
        activeCount: 0,
        deletedCount: 0,
        expiredCount: 0,
        retentionExpiringCount: 0,
        aclExpiringCount: 0,
      } as FileStats,
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        originalName: undefined,
        accessType: undefined,
        status: 'active',
        createBy: undefined,
        ownerName: undefined,
        deptId: undefined,
        expirationStatus: undefined,
      } as FileInfoPageQuery & { pageNum: number; pageSize: number },
    }
  },
  created() {
    this.getList()
    getFileAclDeptTree().then((response) => {
      this.fileDeptOptions = response.data
    })
  },
  methods: {
    openFileRetentionReminderDrawer() {
      ;(
        this.$refs.retentionReminderDrawer as InstanceType<typeof FileRetentionReminderDrawer>
      ).open()
    },
    openFileReconcileDrawer() {
      ;(this.$refs.reconcileDrawer as InstanceType<typeof FileReconcileDrawer>).open()
    },
    openFileRetentionPolicyDrawer() {
      ;(this.$refs.retentionPolicyDrawer as InstanceType<typeof FileRetentionPolicyDrawer>).open()
    },
    /** 查询文件列表 */
    getList() {
      this.loading = true
      const query = this.addDateRange({ ...this.queryParams }, this.dateRange)
      listFile(query)
        .then((response) => {
          this.fileList = response.rows
          this.total = response.total
        })
        .finally(() => {
          this.loading = false
        })
      getFileStats(query).then((response) => {
        Object.assign(this.fileStats, response.data)
      })
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1
      this.getList()
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.queryParams.pageNum = 1
      this.getList()
    },
    /** 多选框选中数据 */
    handleSelectionChange(selection: FileInfoDisplay[]) {
      this.ids = selection.map((item) => item.fileId).filter((id) => id != null)
      this.privateIds = selection
        .filter((item) => item.status === 'active' && item.accessType === 'private')
        .map((item) => item.fileId)
      this.selectedReferencedCount = selection.filter(
        (item) => (item.referenceCount || 0) > 0
      ).length
      this.activeMultiple = !selection.length || selection.some((item) => item.status !== 'active')
      this.deleteMultiple = this.activeMultiple || this.selectedReferencedCount > 0
      this.privateMultiple = !this.privateIds.length
      this.restoreMultiple =
        !selection.length || selection.some((item) => item.status !== 'deleted')
      this.purgeMultiple =
        !selection.length ||
        selection.some((item) => !['deleted', 'purging'].includes(item.status || ''))
    },
    /** 查看文件详情 */
    handleView(row: FileInfoDisplay) {
      getFile(row.fileId).then((response) => {
        this.detail = response.data
        this.detailOpen = true
      })
    },
    /** 下载文件 */
    handleDownload(row: FileInfoDisplay) {
      const displayName = encodeURIComponent(row.storedName || 'file')
      this.$download.file(`/system/file/download/${row.fileId}/${displayName}`)
    },
    /** 查看文件业务引用 */
    handleReference(row: FileInfoDisplay) {
      ;(this.$refs.referenceDrawer as InstanceType<typeof FileReferenceDrawer>).open(row)
    },
    /** 配置文件访问权限 */
    handleAcl(row?: FileInfoDisplay) {
      ;(this.$refs.aclDrawer as InstanceType<typeof FileAclDrawer>).open(
        row,
        this.ids,
        this.privateIds
      )
    },
    /** 转移文件 */
    handleTransfer(row?: FileInfoDisplay) {
      ;(this.$refs.transferDialog as InstanceType<typeof FileTransferDialog>).open(row, this.ids)
    },
    /** 查看文件访问审计 */
    handleAudit(row: FileInfoDisplay) {
      ;(this.$refs.auditDrawer as InstanceType<typeof FileAuditDrawer>).open(row)
    },
    /** 删除文件 */
    handleDelete(row?: FileInfoDisplay) {
      const isSingle = row && row.fileId
      if (isSingle && (row.referenceCount || 0) > 0) {
        this.$modal.msgWarning(
          t('file:messages.thisFileIsStillReferencedRemoveItsReferencesBeforeDeletingIt')
        )
        return
      }
      if (!isSingle && this.selectedReferencedCount > 0) {
        this.$modal.msgWarning(
          t('file:messages.selectedFilesAreReferencedRemoveTheirReferencesBeforeDeletingThem')
        )
        return
      }
      const fileIds = isSingle ? row.fileId : this.ids
      const fileName = isSingle
        ? row.originalName
        : t('file:messages.files', { length: this.ids.length })
      this.$modal
        .confirm(t('file:messages.moveToTheRecycleBin', { fileName }))
        .then(() => delFile(fileIds))
        .then(() => {
          this.getList()
          this.$modal.msgSuccess(t('file:messages.fileMovedToRecycleBin'))
        })
        .catch(() => {})
    },
    /** 恢复文件 */
    handleRestore(row?: FileInfoDisplay) {
      const isSingle = row && row.fileId
      const fileIds = isSingle ? row.fileId : this.ids
      const fileName = isSingle
        ? row.originalName
        : t('file:messages.files', { length: this.ids.length })
      this.$modal
        .confirm(t('file:messages.restore', { fileName }))
        .then(() => restoreFile(fileIds))
        .then(() => {
          this.getList()
          this.$modal.msgSuccess(t('file:messages.fileRestoredSuccessfully'))
        })
        .catch(() => {})
    },
    /** 永久清理文件 */
    handlePurge(row?: FileInfoDisplay) {
      const isSingle = row && row.fileId
      const fileIds = isSingle ? row.fileId : this.ids.join(',')
      const fileName = isSingle
        ? row.originalName
        : t('file:messages.files', { length: this.ids.length })
      this.$modal
        .confirm(t('file:messages.permanentlyDeleteThisCannotBeUndone', { fileName }))
        .then(() => purgeFile(fileIds))
        .then(() => {
          this.getList()
          this.$modal.msgSuccess(t('file:messages.filePermanentlyDeleted'))
        })
        .catch(() => {})
    },
  },
})
</script>
