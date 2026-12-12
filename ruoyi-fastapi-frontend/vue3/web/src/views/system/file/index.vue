<style lang="scss" scoped>
</style>

<template>
  <div class="app-container">
    <file-search-form
      v-model:query-params="queryParams"
      v-model:date-range="dateRange"
      :show="showSearch"
      :dept-options="fileDeptOptions"
      @query="handleQuery"
      @reset="resetQuery" />

    <file-statistics :stats="fileStats" />

    <!-- 布局与操作区域 -->
    <el-row class="mb8" :gutter="10">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="Lock"
          :disabled="privateMultiple"
          v-hasPermi="['system:file:edit']"
          @click="handleAcl()">
          授权
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Switch"
          :disabled="activeMultiple"
          v-hasPermi="['system:file:transfer']"
          @click="handleTransfer()">
          转移
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="RefreshLeft"
          :disabled="restoreMultiple"
          v-hasPermi="['system:file:restore']"
          @click="handleRestore()">
          恢复
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="DeleteFilled"
          :disabled="purgeMultiple"
          v-hasPermi="['system:file:purge']"
          @click="handlePurge()">
          清理
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-tooltip
          :disabled="!selectedReferencedCount"
          content="所选文件存在业务引用，请先解除引用"
          placement="top">
          <span>
            <el-button
              type="danger"
              plain
              icon="Delete"
              :disabled="deleteMultiple"
              v-hasPermi="['system:file:remove']"
              @click="handleDelete()">
              删除
            </el-button>
          </span>
        </el-tooltip>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="info"
          plain
          icon="Timer"
          v-hasPermi="['system:file:edit']"
          @click="$refs.retentionPolicyDrawerRef?.open()">
          策略
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="info"
          plain
          icon="Connection"
          v-hasPermi="['system:file:reconcile']"
          @click="$refs.reconcileDrawerRef?.open()">
          对账
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="info"
          plain
          icon="Bell"
          v-hasPermi="['system:file:list']"
          @click="$refs.retentionReminderDrawerRef?.open()">
          提醒
        </el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @query-table="getList" />
    </el-row>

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
      @purge="handlePurge" />

    <!-- 列表分页 -->
    <pagination
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      v-show="total > 0"
      :total="total"
      @pagination="getList" />

    <file-detail-dialog
      v-model="detailOpen"
      :detail="detail"
      @reference="handleReference" />
    <file-reference-drawer ref="referenceDrawerRef" />
    <file-retention-policy-drawer ref="retentionPolicyDrawerRef" />
    <file-retention-reminder-drawer ref="retentionReminderDrawerRef" @refresh="getList" />
    <file-acl-drawer ref="aclDrawerRef" @refresh="getList" />
    <file-transfer-dialog ref="transferDialogRef" @refresh="getList" />
    <file-audit-drawer ref="auditDrawerRef" />
    <file-reconcile-drawer ref="reconcileDrawerRef" @refresh="getList" />
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：页面 / 系统管理 / 文件 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Array}   fileList                - 文件列表
 * @data {Boolean} loading                 - 加载状态
 * @data {Boolean} showSearch              - 显示搜索
 * @data {Array}   ids                     - 标识集合
 * @data {Array}   privateIds              - Private标识集合
 * @data {Boolean} activeMultiple          - 激活多选状态
 * @data {Boolean} deleteMultiple          - 删除多选状态
 * @data {Boolean} privateMultiple         - Private多选状态
 * @data {Boolean} restoreMultiple         - Restore多选状态
 * @data {Boolean} purgeMultiple           - 清理多选状态
 * @data {Number}  selectedReferencedCount - 选中Referenced数量
 * @data {Number}  total                   - 总数
 * @data {Array}   dateRange               - 日期范围
 * @data {Boolean} detailOpen              - 详情打开状态
 * @data {Object}  detail                  - 详情
 * @data {Array}   fileDeptOptions         - 文件部门选项
 * @data {Object}  fileStats               - 文件统计
 * @data {Object}  queryParams             - 查询参数
 *
 * 事件说明：
 * @event getList               - 查询文件列表
 * @event handleQuery           - 搜索按钮操作
 * @event resetQuery            - 重置按钮操作
 * @event handleSelectionChange - 多选框选中数据
 * @event handleView            - 查看文件详情
 * @event handleDownload        - 下载文件
 * @event handleReference       - 查看文件业务引用
 * @event handleAcl             - 配置文件访问权限
 * @event handleTransfer        - 转移文件
 * @event handleAudit           - 查看文件访问审计
 * @event handleDelete          - 删除文件
 * @event handleRestore         - 恢复文件
 * @event handlePurge           - 永久清理文件
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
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
export default
{
  name: 'File',
  components:
  {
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
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.fileList = []
    componentData.loading = true
    componentData.showSearch = true
    componentData.ids = []
    componentData.privateIds = []
    componentData.activeMultiple = true
    componentData.deleteMultiple = true
    componentData.privateMultiple = true
    componentData.restoreMultiple = true
    componentData.purgeMultiple = true
    componentData.selectedReferencedCount = 0
    componentData.total = 0
    componentData.dateRange = []
    componentData.detailOpen = false
    componentData.detail = {}
    componentData.fileDeptOptions = []
    componentData.fileStats = {
      totalCount: 0,
      totalSize: 0,
      publicSize: 0,
      privateSize: 0,
      activeCount: 0,
      deletedCount: 0,
      expiredCount: 0,
      retentionExpiringCount: 0,
      aclExpiringCount: 0,
    }
    componentData.queryParams = {
      pageNum: 1,
      pageSize: 10,
      originalName: undefined,
      accessType: undefined,
      status: 'active',
      createBy: undefined,
      ownerName: undefined,
      deptId: undefined,
      expirationStatus: undefined,
    }
    return componentData
  },
  /**
   * 初始化组件业务
   */
  created()
  {
    this.getList()
    getFileAclDeptTree().then((response) =>
    {
      this.fileDeptOptions = response.data
    })
  },
  methods:
  {
    /**
     * 查询文件列表
     */
    getList()
    {
      this.loading = true
      const query = this.addDateRange(
        {
          ...this.queryParams,
        },
        this.dateRange
      )
      listFile(query)
        .then((response) =>
        {
          this.fileList = response.rows
          this.total = response.total
        })
        .finally(() =>
        {
          this.loading = false
        })
      getFileStats(query).then((response) =>
      {
        Object.assign(this.fileStats, response.data)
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
      this.queryParams.pageNum = 1
      this.getList()
    },
    /**
     * 多选框选中数据
     * @param {unknown} selection - 选择
     */
    handleSelectionChange(selection)
    {
      this.ids = selection.map((item) => item.fileId)
      this.privateIds = selection
        .filter((item) => item.status === 'active' && item.accessType === 'private')
        .map((item) => item.fileId)
      this.selectedReferencedCount = selection.filter((item) => item.referenceCount > 0).length
      this.activeMultiple = !selection.length || selection.some((item) => item.status !== 'active')
      this.deleteMultiple = this.activeMultiple || this.selectedReferencedCount > 0
      this.privateMultiple = !this.privateIds.length
      this.restoreMultiple =
        !selection.length || selection.some((item) => item.status !== 'deleted')
      this.purgeMultiple =
        !selection.length || selection.some((item) => !['deleted', 'purging'].includes(item.status))
    },
    /**
     * 查看文件详情
     * @param {Object} row - 行
     */
    handleView(row)
    {
      getFile(row.fileId).then((response) =>
      {
        this.detail = response.data
        this.detailOpen = true
      })
    },
    /**
     * 下载文件
     * @param {Object} row - 行
     */
    handleDownload(row)
    {
      const displayName = encodeURIComponent(row.storedName || 'file')
      this.$download.file(`/system/file/download/${row.fileId}/${displayName}`)
    },
    /**
     * 查看文件业务引用
     * @param {Object} row - 行
     */
    handleReference(row)
    {
      this.$refs.referenceDrawerRef?.open(row)
    },
    /**
     * 配置文件访问权限
     * @param {Object} row - 行
     */
    handleAcl(row)
    {
      this.$refs.aclDrawerRef?.open(row, this.ids, this.privateIds)
    },
    /**
     * 转移文件
     * @param {Object} row - 行
     */
    handleTransfer(row)
    {
      this.$refs.transferDialogRef?.open(row, this.ids)
    },
    /**
     * 查看文件访问审计
     * @param {Object} row - 行
     */
    handleAudit(row)
    {
      this.$refs.auditDrawerRef?.open(row)
    },
    /**
     * 删除文件
     * @param {Object} row - 行
     */
    handleDelete(row)
    {
      const isSingle = row?.fileId
      if (isSingle && row.referenceCount > 0)
      {
        this.$modal.msgWarning('文件仍被业务引用，请先解除引用后再删除')
        return
      }
      if (!isSingle && this.selectedReferencedCount > 0)
      {
        this.$modal.msgWarning('所选文件存在业务引用，请先解除引用后再删除')
        return
      }
      const fileIds = isSingle ? row.fileId : this.ids
      const fileName = isSingle ? row.originalName : `${this.ids.length}个文件`
      this.$modal
        .confirm(`是否确认将文件“${fileName}”移入回收站?`)
        .then(() => delFile(fileIds))
        .then(() =>
        {
          this.getList()
          this.$modal.msgSuccess('文件已移入回收站')
        })
        .catch(() =>
        {
        })
    },
    /**
     * 恢复文件
     * @param {Object} row - 行
     */
    handleRestore(row)
    {
      const isSingle = row?.fileId
      const fileIds = isSingle ? row.fileId : this.ids
      const fileName = isSingle ? row.originalName : `${this.ids.length}个文件`
      this.$modal
        .confirm(`是否确认恢复文件“${fileName}”?`)
        .then(() => restoreFile(fileIds))
        .then(() =>
        {
          this.getList()
          this.$modal.msgSuccess('文件恢复成功')
        })
        .catch(() =>
        {
        })
    },
    /**
     * 永久清理文件
     * @param {Object} row - 行
     */
    handlePurge(row)
    {
      const isSingle = row?.fileId
      const fileIds = isSingle ? row.fileId : this.ids.join(',')
      const fileName = isSingle ? row.originalName : `${this.ids.length}个文件`
      this.$modal
        .confirm(`永久清理后无法恢复，是否确认清理文件“${fileName}”?`)
        .then(() => purgeFile(fileIds))
        .then(() =>
        {
          this.getList()
          this.$modal.msgSuccess('文件已永久清理')
        })
        .catch(() =>
        {
        })
    },
  },
}
</script>
