<style lang="scss" scoped>
</style>

<template>
  <!-- 文件保留期限提醒 -->
  <el-drawer
    v-model="visible"
    title="文件保留期限提醒"
    size="70%"
    append-to-body>
    <!-- 到期前可延长保留期限；到期后仅在全部业务引用均已到期时才可移入回收站，处置会解除这些业务引用。 -->
    <el-alert
      class="mb8"
      title="到期前可延长保留期限；到期后仅在全部业务引用均已到期时才可移入回收站，处置会解除这些业务引用。"
      type="info"
      :closable="false"
      show-icon />
    <!-- 表单与查询条件 -->
    <el-form
      ref="queryRef"
      :model="queryParams"
      :inline="true"
      label-width="68px">
      <!-- 文件名称 -->
      <el-form-item label="文件名称" prop="originalName">
        <el-input
          v-model="queryParams.originalName"
          style="width: 200px"
          placeholder="请输入原始文件名"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 提醒类型 -->
      <el-form-item label="提醒类型" prop="noticeType">
        <el-select
          v-model="queryParams.noticeType"
          style="width: 200px"
          placeholder="请选择提醒类型"
          clearable>
          <el-option label="即将到期" value="expiring" />
          <el-option label="已到期" value="expired" />
        </el-select>
      </el-form-item>
      <!-- 提醒状态 -->
      <el-form-item label="提醒状态" prop="status">
        <el-select
          v-model="queryParams.status"
          style="width: 200px"
          placeholder="请选择提醒状态"
          clearable>
          <el-option label="未读" value="0" />
          <el-option label="已读" value="1" />
        </el-select>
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
    <!-- 布局与操作区域 -->
    <el-row class="mb8" :gutter="10">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="Refresh"
          :loading="scanning"
          v-hasPermi="['system:file:edit']"
          @click="handleScan">
          扫描
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="Check"
          :disabled="!ids.length"
          @click="handleRead">
          已读
        </el-button>
      </el-col>
    </el-row>
    <!-- 列表与表格数据 -->
    <el-table
      v-loading="loading"
      :data="reminderList"
      @selection-change="handleSelectionChange">
      <el-table-column
        type="selection"
        width="50"
        align="center"
        :selectable="(row) => row.status === '0'" />
      <!-- 文件名称 -->
      <el-table-column
        label="文件名称"
        align="left"
        prop="originalName"
        min-width="180"
        :show-overflow-tooltip="true" />
      <!-- 所有者 -->
      <el-table-column
        label="所有者"
        align="center"
        prop="ownerName"
        width="120"
        :show-overflow-tooltip="true">
        <template #default="scope">{{ scope.row.ownerName || '-' }}</template>
      </el-table-column>
      <!-- 所属部门 -->
      <el-table-column
        label="所属部门"
        align="center"
        prop="deptName"
        width="140"
        :show-overflow-tooltip="true">
        <template #default="scope">{{ scope.row.deptName || '-' }}</template>
      </el-table-column>
      <!-- 提醒类型 -->
      <el-table-column
        label="提醒类型"
        align="center"
        prop="noticeType"
        width="110">
        <template #default="scope">
          <el-tag :type="scope.row.noticeType === 'expired' ? 'danger' : 'warning'">
            {{ scope.row.noticeType === 'expired' ? '已到期' : '即将到期' }}
          </el-tag>
        </template>
      </el-table-column>
      <!-- 到期时间 -->
      <el-table-column
        label="到期时间"
        align="center"
        prop="expireTime"
        width="180">
        <template #default="scope">{{ parseTime(scope.row.expireTime) }}</template>
      </el-table-column>
      <!-- 状态 -->
      <el-table-column
        label="状态"
        align="center"
        prop="status"
        width="90">
        <template #default="scope">
          <el-tag :type="scope.row.status === '0' ? 'warning' : 'success'">
            {{ scope.row.status === '0' ? '未读' : '已读' }}
          </el-tag>
        </template>
      </el-table-column>
      <!-- 业务引用 -->
      <el-table-column
        label="业务引用"
        align="center"
        prop="referenceCount"
        width="90" />
      <!-- 提醒时间 -->
      <el-table-column
        label="提醒时间"
        align="center"
        prop="createTime"
        width="180">
        <template #default="scope">{{ parseTime(scope.row.createTime) }}</template>
      </el-table-column>
      <!-- 读取人 -->
      <el-table-column
        label="读取人"
        align="center"
        prop="readBy"
        width="110"
        :show-overflow-tooltip="true">
        <template #default="scope">{{ scope.row.readBy || '-' }}</template>
      </el-table-column>
      <!-- 操作 -->
      <el-table-column
        label="操作"
        align="center"
        width="100"
        fixed="right">
        <template #default="scope">
          <el-tooltip content="延长保留期限" placement="top">
            <el-button
              link
              type="primary"
              icon="Clock"
              v-hasPermi="['system:file:edit']"
              @click="handleExtend(scope.row)" />
          </el-tooltip>
          <el-tooltip
            v-if="isExpired(scope.row)"
            :content=" scope.row.canDispose ? '移入回收站' : '存在永久或尚未到期的业务引用，暂不可处置' "
            placement="top">
            <span>
              <el-button
                link
                type="danger"
                icon="Delete"
                :disabled="!scope.row.canDispose"
                v-hasPermi="['system:file:remove']"
                @click="handleDispose(scope.row)" />
            </span>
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
  </el-drawer>

  <!-- 延长文件保留期限 -->
  <el-dialog
    v-model="extendOpen"
    title="延长文件保留期限"
    width="520px"
    append-to-body>
    <!-- 表单与查询条件 -->
    <el-form
      ref="extendRef"
      :model="extendForm"
      :rules="extendRules"
      label-width="92px">
      <!-- 文件名称 -->
      <el-form-item label="文件名称">
        <span>{{ currentRow.originalName }}</span>
      </el-form-item>
      <!-- 原到期时间 -->
      <el-form-item label="原到期时间">
        <span>{{ parseTime(currentRow.expireTime) }}</span>
      </el-form-item>
      <!-- 新到期时间 -->
      <el-form-item label="新到期时间" prop="expireTime">
        <business-date-time-picker
          v-model="extendForm.expireTime"
          style="width: 100%"
          label="新到期时间" />
      </el-form-item>
      <!-- 延期原因 -->
      <el-form-item label="延期原因" prop="reason">
        <el-input
          v-model="extendForm.reason"
          type="textarea"
          :rows="3"
          maxlength="500"
          show-word-limit
          placeholder="请输入延期原因" />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button
          type="primary"
          :loading="submitting"
          @click="submitExtend">
          确 定
        </el-button>
        <el-button @click="extendOpen = false">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
/**
 * 组件名称：FileRetentionReminderDrawer
 * 功能说明：页面 / 系统管理 / 文件 / 组件 / 文件保留策略提醒抽屉组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Boolean} visible      - 显示状态
 * @data {Boolean} loading      - 加载状态
 * @data {Boolean} scanning     - Scanning
 * @data {Array}   reminderList - 提醒列表
 * @data {Number}  total        - 总数
 * @data {Array}   ids          - 标识集合
 * @data {Boolean} extendOpen   - 扩展打开状态
 * @data {Boolean} submitting   - 提交中
 * @data {Object}  currentRow   - 当前行
 * @data {Object}  extendForm   - 扩展表单
 * @data {Object}  extendRules  - 扩展规则
 * @data {Object}  queryParams  - 查询参数
 *
 * 事件说明：
 * @event open                  - 打开
 * @event getList               - 查询列表数据
 * @event handleQuery           - 处理查询
 * @event resetQuery            - 重置查询
 * @event handleScan            - 处理扫描
 * @event handleSelectionChange - 处理表格选中项变化
 * @event handleRead            - 处理读取
 * @event isExpired             - 判断已过期
 * @event handleExtend          - 处理扩展
 * @event submitExtend          - 提交扩展
 * @event handleDispose         - 处理释放
 * @event defaultExtendTime     - 默认扩展时间
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import {
  disposeExpiredFile,
  extendFileRetention,
  listFileRetentionReminder,
  readFileRetentionReminder,
  scanFileRetentionReminder,
} from '@/api/system/file'
import { toBusinessDateTimeInput, serializeTimeFieldsForSubmit } from '@/utils/time'
import BusinessDateTimePicker from '@/components/BusinessDateTimePicker'
export default
{
  emits: ['refresh'],
  expose: ['open'],
  components:
  {
    BusinessDateTimePicker,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.visible = false
    componentData.loading = false
    componentData.scanning = false
    componentData.reminderList = []
    componentData.total = 0
    componentData.ids = []
    componentData.extendOpen = false
    componentData.submitting = false
    componentData.currentRow = {}
    componentData.extendForm = {
      expireTime: undefined,
      reason: undefined,
    }
    componentData.extendRules = markRaw({
      expireTime: [
        {
          required: true,
          message: '新的到期时间不能为空',
          trigger: 'change',
        },
      ],
      reason: [
        {
          required: true,
          message: '延期原因不能为空',
          trigger: 'blur',
        },
      ],
    })
    componentData.queryParams = {
      pageNum: 1,
      pageSize: 10,
      originalName: undefined,
      noticeType: undefined,
      status: '0',
    }
    return componentData
  },
  methods:
  {
    /**
     * 打开
     */
    open()
    {
      this.visible = true
      this.queryParams.pageNum = 1
      this.getList()
    },
    /**
     * 查询列表数据
     */
    getList()
    {
      this.loading = true
      listFileRetentionReminder(this.queryParams)
        .then((response) =>
        {
          this.reminderList = response.rows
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
      this.$refs.queryRef?.resetFields()
      this.queryParams.pageNum = 1
      this.getList()
    },
    /**
     * 处理扫描
     */
    handleScan()
    {
      this.scanning = true
      scanFileRetentionReminder()
        .then((response) =>
        {
          const { expiringCount, expiredCount } = response.data
          this.$modal.msgSuccess(
            `扫描完成，新增即将到期${expiringCount}条、已到期${expiredCount}条提醒`
          )
          this.getList()
          this.$emit('refresh')
        })
        .finally(() =>
        {
          this.scanning = false
        })
    },
    /**
     * 处理表格选中项变化
     * @param {unknown} selection - 选择
     */
    handleSelectionChange(selection)
    {
      this.ids = selection.map((item) => item.noticeId)
    },
    /**
     * 处理读取
     */
    handleRead()
    {
      readFileRetentionReminder(this.ids.join(',')).then(() =>
      {
        this.$modal.msgSuccess('提醒已标记为已读')
        this.getList()
      })
    },
    /**
     * 判断已过期
     * @param {Object} row - 行
     * @returns {Boolean} 是否满足对应条件
     */
    isExpired(row)
    {
      return new Date(row.expireTime).getTime() <= Date.now()
    },
    /**
     * 处理扩展
     * @param {Object} row - 行
     */
    handleExtend(row)
    {
      this.currentRow = row
      Object.assign(this.extendForm, {
        expireTime: this.defaultExtendTime(row.expireTime),
        reason: undefined,
      })
      this.extendOpen = true
      nextTick(() => this.$refs.extendRef?.clearValidate())
    },
    /**
     * 提交扩展
     */
    submitExtend()
    {
      this.$refs.extendRef.validate(async (valid) =>
      {
        if (!valid) return
        const submitData = await serializeTimeFieldsForSubmit(this.extendForm, ['expireTime'])
        if (!submitData) return
        this.submitting = true
        extendFileRetention(this.currentRow.noticeId, submitData)
          .then(() =>
          {
            this.$modal.msgSuccess('文件保留期限已延长')
            this.extendOpen = false
            this.getList()
            this.$emit('refresh')
          })
          .finally(() =>
          {
            this.submitting = false
          })
      })
    },
    /**
     * 处理释放
     * @param {Object} row - 行
     */
    handleDispose(row)
    {
      this.$prompt(
        `处置后“${row.originalName}”将移入回收站，并解除${row.referenceCount || 0}条已到期业务引用。请输入处置原因：`,
        '到期文件处置',
        {
          confirmButtonText: '确定处置',
          cancelButtonText: '取消',
          closeOnClickModal: false,
          inputType: 'textarea',
          inputPlaceholder: '请输入处置原因',
          /**
           * 输入校验器
           * @param {unknown} value - 值
           * @returns {String|Boolean} 当前处理结果
           */
          inputValidator: (value) =>
          {
            const reason = value?.trim()
            if (!reason) return '处置原因不能为空'
            if (reason.length > 500) return '处置原因不能超过500个字符'
            return true
          },
        }
      )
        .then(({ value }) =>
        {
          disposeExpiredFile(row.noticeId, {
            reason: value.trim(),
          }).then(() =>
          {
            this.$modal.msgSuccess('到期文件已移入回收站')
            this.getList()
            this.$emit('refresh')
          })
        })
        .catch(() =>
        {
        })
    },
    /**
     * 默认扩展时间
     * @param {unknown} expireTime - 过期时间
     * @returns {unknown} 当前处理结果
     */
    defaultExtendTime(expireTime)
    {
      const baseTime = Math.max(Date.now(), new Date(expireTime).getTime())
      const target = new Date(baseTime + 30 * 24 * 60 * 60 * 1000)
      return toBusinessDateTimeInput(target)
    },
  },
}
</script>
