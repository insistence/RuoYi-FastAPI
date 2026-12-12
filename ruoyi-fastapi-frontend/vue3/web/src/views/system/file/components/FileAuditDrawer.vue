<style lang="scss" scoped>
.audit-descriptions :deep(.el-descriptions__label) { white-space: nowrap; }
.audit-descriptions :deep(.el-descriptions__content) { overflow-wrap: anywhere; word-break: break-word; }
</style>

<template>
  <!-- 抽屉详情与操作 -->
  <el-drawer
    v-model="visible"
    :title="`文件审计 - ${fileName}`"
    size="80%"
    append-to-body
    @closed="detailOpen = false">
    <!-- 表单与查询条件 -->
    <el-form
      ref="queryRef"
      :model="queryParams"
      :inline="true"
      label-width="68px">
      <!-- 操作类型 -->
      <el-form-item label="操作类型" prop="action">
        <el-select
          v-model="queryParams.action"
          style="width: 200px"
          placeholder="全部操作"
          clearable>
          <el-option label="上传" value="upload" />
          <el-option label="下载" value="download" />
          <el-option label="授权变更" value="acl_update" />
          <el-option label="归属转移" value="transfer" />
          <el-option label="移入回收站" value="delete" />
          <el-option label="恢复" value="restore" />
          <el-option label="永久清理" value="purge" />
          <el-option label="存储对账" value="reconcile" />
          <el-option label="保留延期" value="retention_extend" />
          <el-option label="到期处置" value="retention_dispose" />
        </el-select>
      </el-form-item>
      <!-- 操作结果 -->
      <el-form-item label="操作结果" prop="result">
        <el-select
          v-model="queryParams.result"
          style="width: 200px"
          placeholder="全部结果"
          clearable>
          <el-option label="已授权" value="allowed" />
          <el-option label="已拒绝" value="denied" />
          <el-option label="已完成" value="completed" />
          <el-option label="失败" value="failed" />
        </el-select>
      </el-form-item>
      <!-- 操作用户 -->
      <el-form-item label="操作用户" prop="actorName">
        <el-input
          v-model="queryParams.actorName"
          style="width: 200px"
          placeholder="请输入用户名"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 操作时间 -->
      <el-form-item label="操作时间">
        <el-date-picker
          v-model="dateRange"
          style="width: 200px"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="datetimerange"
          range-separator="-"
          start-placeholder="开始时间"
          end-placeholder="结束时间" />
      </el-form-item>
      <el-form-item label-width="0">
        <el-button
          type="primary"
          icon="Search"
          @click="handleQuery">
          搜索
        </el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    <!-- 列表与表格数据 -->
    <el-table v-loading="loading" :data="auditList">
      <!-- 操作 -->
      <el-table-column
        label="操作"
        align="center"
        prop="action"
        width="105">
        <template #default="scope">{{ actionLabel(scope.row.action) }}</template>
      </el-table-column>
      <!-- 结果 -->
      <el-table-column
        label="结果"
        align="center"
        prop="result"
        width="100">
        <template #default="scope">
          <el-tag :type="resultTagType(scope.row.result)">
            {{ resultLabel(scope.row.result) }}
          </el-tag>
        </template>
      </el-table-column>
      <!-- 操作用户 -->
      <el-table-column
        label="操作用户"
        align="center"
        prop="actorName"
        width="120"
        :show-overflow-tooltip="true" />
      <!-- 客户端地址 -->
      <el-table-column
        label="客户端地址"
        align="center"
        prop="ipAddress"
        width="140"
        :show-overflow-tooltip="true" />
      <!-- 传输字节 -->
      <el-table-column
        label="传输字节"
        align="right"
        prop="bytesSent"
        width="110">
        <template #default="scope">
          {{ scope.row.bytesSent ? formatFileSize(scope.row.bytesSent) : '-' }}
        </template>
      </el-table-column>
      <!-- 失败原因 -->
      <el-table-column
        label="失败原因"
        align="left"
        prop="errorMessage"
        min-width="140"
        :show-overflow-tooltip="true" />
      <!-- 访问时间 -->
      <el-table-column
        label="访问时间"
        align="center"
        prop="accessTime"
        width="180">
        <template #default="scope">{{ parseTime(scope.row.accessTime) }}</template>
      </el-table-column>
      <!-- 详情 -->
      <el-table-column
        label="详情"
        align="center"
        width="70">
        <template #default="scope">
          <el-tooltip content="查看审计详情" placement="top">
            <el-button
              link
              type="primary"
              icon="View"
              @click="handleDetail(scope.row)" />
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
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="visible = false">关 闭</el-button>
      </div>
    </template>
  </el-drawer>

  <!-- 审计详情 -->
  <el-dialog
    v-model="detailOpen"
    title="审计详情"
    width="720px"
    append-to-body>
    <el-descriptions
      class="audit-descriptions"
      :column="2"
      border
      label-width="110px">
      <!-- 操作类型 -->
      <el-descriptions-item label="操作类型"> {{ actionLabel(detail.action) }} </el-descriptions-item>
      <!-- 操作结果 -->
      <el-descriptions-item label="操作结果"> {{ resultLabel(detail.result) }} </el-descriptions-item>
      <!-- 操作用户 -->
      <el-descriptions-item label="操作用户"> {{ detail.actorName || '-' }} </el-descriptions-item>
      <!-- 客户端地址 -->
      <el-descriptions-item label="客户端地址"> {{ detail.ipAddress || '-' }} </el-descriptions-item>
      <!-- 请求ID -->
      <el-descriptions-item label="请求ID"> {{ detail.requestId || '-' }} </el-descriptions-item>
      <!-- 链路ID -->
      <el-descriptions-item label="链路ID"> {{ detail.traceId || '-' }} </el-descriptions-item>
      <!-- 操作时间 -->
      <el-descriptions-item label="操作时间" :span="2">
        {{ parseTime(detail.accessTime) }}
      </el-descriptions-item>
      <!-- 用户代理 -->
      <el-descriptions-item label="用户代理" :span="2">
        {{ detail.userAgent || '-' }}
      </el-descriptions-item>
      <!-- 失败原因 -->
      <el-descriptions-item label="失败原因" :span="2">
        {{ detail.errorMessage || '-' }}
      </el-descriptions-item>
    </el-descriptions>
    <!-- 列表与表格数据 -->
    <el-table
      class="mt20"
      v-if="detailEntries.length"
      :data="detailEntries"
      border>
      <!-- 详情项 -->
      <el-table-column
        label="详情项"
        prop="label"
        width="180" />
      <!-- 内容 -->
      <el-table-column
        label="内容"
        prop="value"
        :show-overflow-tooltip="true" />
    </el-table>
    <el-empty
      v-else
      description="无操作详情"
      :image-size="60" />
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="detailOpen = false">关 闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
/**
 * 组件名称：FileAuditDrawer
 * 功能说明：页面 / 系统管理 / 文件 / 组件 / 文件审计抽屉组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Boolean}  visible        - 显示状态
 * @data {Boolean}  loading        - 加载状态
 * @data {String}   fileId         - 文件标识
 * @data {String}   fileName       - 文件名称
 * @data {Array}    auditList      - 审计列表
 * @data {Number}   total          - 总数
 * @data {Array}    dateRange      - 日期范围
 * @data {Boolean}  detailOpen     - 详情打开状态
 * @data {Object}   detail         - 详情
 * @data {Object}   queryParams    - 查询参数
 * @data {Function} actionLabel    - 模板使用的操作标签
 * @data {Function} formatFileSize - 模板使用的格式化文件大小
 * @data {Function} resultLabel    - 模板使用的结果标签
 * @data {Function} resultTagType  - 模板使用的结果标签类型
 *
 * 事件说明：
 * @event open         - 打开
 * @event getList      - 查询列表数据
 * @event handleQuery  - 处理查询
 * @event resetQuery   - 重置查询
 * @event handleDetail - 处理详情
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { listFileAccessLog } from '@/api/system/file'
import {
  actionLabel,
  formatFileSize,
  parseOperationDetail,
  resultLabel,
  resultTagType,
} from './fileFormatters'
export default
{
  expose: ['open'],
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.visible = false
    componentData.loading = false
    componentData.fileId = ''
    componentData.fileName = ''
    componentData.auditList = []
    componentData.total = 0
    componentData.dateRange = []
    componentData.detailOpen = false
    componentData.detail = {}
    componentData.queryParams = {
      pageNum: 1,
      pageSize: 10,
      action: undefined,
      result: undefined,
      actorName: undefined,
    }
    componentData.actionLabel = actionLabel
    componentData.formatFileSize = formatFileSize
    componentData.resultLabel = resultLabel
    componentData.resultTagType = resultTagType
    return componentData
  },
  computed:
  {
    /**
     * 详情Entries
     * @returns {unknown} 当前处理结果
     */
    detailEntries()
    {
      return parseOperationDetail(this.detail.operationDetail)
    },
  },
  methods:
  {
    /**
     * 打开
     * @param {Object} row - 行
     */
    open(row)
    {
      this.fileId = row.fileId
      this.fileName = row.originalName
      Object.assign(this.queryParams, {
        pageNum: 1,
        action: undefined,
        result: undefined,
        actorName: undefined,
      })
      this.dateRange = []
      this.visible = true
      this.getList()
    },
    /**
     * 查询列表数据
     */
    getList()
    {
      this.loading = true
      listFileAccessLog(
        this.fileId,
        this.addDateRange(
          {
            ...this.queryParams,
          },
          this.dateRange
        )
      )
        .then((response) =>
        {
          this.auditList = response.rows
          this.total = response.total
        })
        .finally(() =>
        {
          this.loading = false
        })
    },
    /**
     * 处理查询
     */
    handleQuery()
    {
      this.queryParams.pageNum = 1
      this.getList()
    },
    /**
     * 重置查询
     */
    resetQuery()
    {
      this.dateRange = []
      this.$refs.queryRef?.resetFields()
      this.queryParams.pageNum = 1
      this.getList()
    },
    /**
     * 处理详情
     * @param {Object} row - 行
     */
    handleDetail(row)
    {
      this.detail = row
      this.detailOpen = true
    },
  },
}
</script>
