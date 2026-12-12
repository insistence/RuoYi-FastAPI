<style lang="scss" scoped>
.policy-note { margin-bottom: 20px; }
.filter-input { width: 180px; }
.policy-toolbar { display: flex; margin-bottom: 16px; color: var(--el-text-color-regular); flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
.policy-target strong, .policy-target small { display: block; overflow-wrap: anywhere; }
.policy-target strong { color: var(--el-text-color-primary); }
.policy-target small { margin-top: 4px; color: var(--el-text-color-secondary); }
</style>

<template>
  <!-- 应用访问策略 -->
  <el-drawer
    v-model="visible"
    title="应用访问策略"
    size="min(960px, 96vw)"
    @open="handleQuery">
    <!-- 可在用户首次授权前禁止访问应用。未配置策略时默认允许；解除禁止后，已撤销的授权不会恢复。 -->
    <el-alert
      class="policy-note"
      title="可在用户首次授权前禁止访问应用。未配置策略时默认允许；解除禁止后，已撤销的授权不会恢复。"
      type="info"
      :closable="false"
      show-icon />
    <!-- 表单与查询条件 -->
    <el-form
      ref="queryRef"
      :model="queryParams"
      :inline="true"
      @submit.prevent="handleQuery">
      <!-- 用户 -->
      <el-form-item label="用户" prop="userId">
        <el-input
          class="filter-input"
          v-model="queryParams.userId"
          clearable
          placeholder="用户编号" />
      </el-form-item>
      <!-- 应用 -->
      <el-form-item label="应用" prop="clientId">
        <el-input
          class="filter-input"
          v-model="queryParams.clientId"
          clearable
          placeholder="Client ID" />
      </el-form-item>
      <!-- 策略 -->
      <el-form-item label="策略" prop="accessStatus">
        <el-select
          class="filter-input"
          v-model="queryParams.accessStatus"
          clearable
          placeholder="全部策略">
          <el-option label="禁止访问" value="blocked" />
          <el-option label="允许访问" value="allowed" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          icon="Search"
          native-type="submit">查找</el-button>
        <el-button icon="Refresh" @click="resetQuery">清空</el-button>
      </el-form-item>
    </el-form>
    <div class="policy-toolbar">
      <span>已配置 {{ total }} 条策略</span>
      <el-button
        type="primary"
        icon="Plus"
        v-hasPermi="['system:oauthGrant:revoke']"
        @click="openAccess()">
        新增禁止策略
      </el-button>
    </div>
    <!-- 列表与表格数据 -->
    <el-table v-loading="loading" :data="rows">
      <!-- 用户 -->
      <el-table-column label="用户" min-width="140">
        <template #default="scope">
          <div class="policy-target">
            <strong>{{ scope.row.userName }}</strong><small>{{ scope.row.userId }}</small>
          </div>
        </template>
      </el-table-column>
      <!-- 应用 -->
      <el-table-column label="应用" min-width="160">
        <template #default="scope">
          <div class="policy-target">
            <strong>{{ scope.row.clientName }}</strong><small>{{ scope.row.clientId }}</small>
          </div>
        </template>
      </el-table-column>
      <!-- 策略 -->
      <el-table-column label="策略" width="110">
        <template #default="scope">
          <el-tag :type="scope.row.accessStatus === 'blocked' ? 'danger' : 'success'">
            {{ scope.row.accessStatus === 'blocked' ? '禁止访问' : '允许访问' }}
          </el-tag>
        </template>
      </el-table-column>
      <!-- 操作原因 -->
      <el-table-column
        prop="reason"
        label="操作原因"
        min-width="180"
        show-overflow-tooltip />
      <!-- 操作人 -->
      <el-table-column
        prop="updateBy"
        label="操作人"
        width="110" />
      <!-- 最近操作 -->
      <el-table-column label="最近操作" width="170">
        <template #default="scope">{{ parseTime(scope.row.updateTime) || '—' }}</template>
      </el-table-column>
      <!-- 操作 -->
      <el-table-column
        label="操作"
        width="110"
        fixed="right"
        align="center">
        <template #default="scope">
          <el-button
            link
            :type="scope.row.accessStatus === 'blocked' ? 'primary' : 'danger'"
            v-hasPermi="['system:oauthGrant:revoke']"
            @click="openAccess(scope.row)">{{ scope.row.accessStatus === 'blocked' ? '解除禁止' : '禁止访问' }}</el-button>
        </template>
      </el-table-column>
      <template #empty><el-empty description="没有符合条件的访问策略" /></template>
    </el-table>
    <!-- 列表分页 -->
    <pagination
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      v-show="total > 0"
      :total="total"
      @pagination="getList" />
    <!-- 弹窗与表单操作 -->
    <el-dialog
      v-model="accessOpen"
      :title="accessBlocked ? '禁止用户访问应用' : '解除应用访问禁止'"
      width="min(540px, calc(100vw - 32px))"
      append-to-body
      :close-on-click-modal="false"
      :close-on-press-escape="!saving"
      :show-close="!saving">
      <el-alert
        class="policy-note"
        :title=" accessBlocked ? '将撤销该用户对应用的全部现有授权，并阻止后续授权。' : '解除后允许重新授权，已有授权和令牌不会恢复。' "
        :type="accessBlocked ? 'warning' : 'info'"
        :closable="false"
        show-icon />
      <!-- 表单与查询条件 -->
      <el-form
        ref="accessRef"
        :model="accessForm"
        :rules="accessRules"
        label-position="top">
        <el-form-item label="用户编号" prop="userId">
          <el-input
            v-model="accessForm.userId"
            :disabled="!creating || saving"
            maxlength="19"
            inputmode="numeric"
            placeholder="输入用户管理中的用户编号" />
        </el-form-item>
        <el-form-item label="Client ID" prop="clientId">
          <el-input
            v-model="accessForm.clientId"
            :disabled="!creating || saving"
            maxlength="128"
            placeholder="输入客户端管理中的 Client ID" />
        </el-form-item>
        <el-form-item label="操作原因" prop="reason">
          <el-input
            v-model="accessForm.reason"
            :disabled="saving"
            type="textarea"
            :rows="3"
            maxlength="200"
            show-word-limit
            placeholder="填写原因，便于后续审计" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button :disabled="saving" @click="accessOpen = false">取消</el-button>
        <el-button
          :type="accessBlocked ? 'danger' : 'primary'"
          :loading="saving"
          @click="saveAccess">
          {{ accessBlocked ? '确认禁止' : '确认解除' }}
        </el-button>
      </template>
    </el-dialog>
  </el-drawer>
</template>

<script>
/**
 * 组件名称：AccessPolicyDrawer
 * 功能说明：页面 / 系统管理 / OAuth / 授权 / 访问策略抽屉组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Boolean} modelValue - 模型值
 *
 * 变量说明：
 * @data {Array}   rows          - 列表行
 * @data {Number}  total         - 总数
 * @data {Boolean} loading       - 加载状态
 * @data {Boolean} accessOpen    - 访问打开状态
 * @data {Boolean} accessBlocked - 访问已阻止
 * @data {Boolean} creating      - Creating
 * @data {Boolean} saving        - 保存中
 * @data {Object}  queryParams   - 查询参数
 * @data {Object}  accessForm    - 访问表单
 * @data {Object}  accessRules   - 访问规则
 *
 * 事件说明：
 * @event getList     - 查询已配置的独立访问策略
 * @event handleQuery - 从第一页查询访问策略
 * @event resetQuery  - 清空查询条件
 * @event openAccess  - 打开新增或变更访问策略的确认表单
 * @event saveAccess  - 提交独立访问策略并同步授权列表
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { listOAuthAccessPolicies, setOAuthClientAccess } from '@/api/system/oauthSession'
export default
{
  name: 'OAuthAccessPolicyDrawer',
  emits: ['update:modelValue', 'changed'],
  props:
  {
    modelValue: { type: Boolean, default: false },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.rows = []
    componentData.total = 0
    componentData.loading = false
    componentData.accessOpen = false
    componentData.accessBlocked = true
    componentData.creating = false
    componentData.saving = false
    componentData.queryParams = {
      pageNum: 1,
      pageSize: 10,
      userId: undefined,
      clientId: undefined,
      accessStatus: undefined,
    }
    componentData.accessForm = {
      userId: '',
      clientId: '',
      reason: '',
    }
    componentData.accessRules = markRaw({
      userId: [
        {
          required: true,
          pattern: /^[1-9]\d{0,18}$/,
          message: '请输入有效的用户编号',
          trigger: 'blur',
        },
      ],
      clientId: [
        {
          required: true,
          whitespace: true,
          message: '请输入 Client ID',
          trigger: 'blur',
        },
      ],
      reason: [
        {
          required: true,
          whitespace: true,
          message: '请填写操作原因',
          trigger: 'blur',
        },
      ],
    })
    return componentData
  },
  computed:
  {
    visible:
    {
      /**
       * 读取 visible 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.$props.modelValue
      },
      /**
       * 更新 visible 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.$emit('update:modelValue', value)
      },
    },
  },
  methods:
  {
    /**
     * 查询已配置的独立访问策略
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async getList()
    {
      this.loading = true
      try
      {
        const response = await listOAuthAccessPolicies(this.queryParams)
        this.rows = response.rows || []
        this.total = response.total || 0
      }
      finally
      {
        this.loading = false
      }
    },
    /**
     * 从第一页查询访问策略
     */
    handleQuery()
    {
      this.queryParams.pageNum = 1
      this.getList()
    },
    /**
     * 清空查询条件
     */
    resetQuery()
    {
      this.resetForm('queryRef')
      this.handleQuery()
    },
    /**
     * 打开新增或变更访问策略的确认表单
     * @param {Object} row - 行
     */
    openAccess(row)
    {
      this.creating = !row
      this.accessBlocked = !row || row.accessStatus !== 'blocked'
      Object.assign(this.accessForm, {
        userId: row ? String(row.userId) : '',
        clientId: row?.clientId || '',
        reason: '',
      })
      this.accessOpen = true
      nextTick(() => this.$refs.accessRef?.clearValidate())
    },
    /**
     * 提交独立访问策略并同步授权列表
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async saveAccess()
    {
      if (this.saving || !(await this.$refs.accessRef.validate().catch(() => false)))
      {
        return
      }
      this.saving = true
      try
      {
        await setOAuthClientAccess(this.accessForm.userId.trim(), this.accessForm.clientId.trim(), {
          blocked: this.accessBlocked,
          reason: this.accessForm.reason.trim(),
        })
        this.$modal.msgSuccess(this.accessBlocked ? '已禁止用户访问应用' : '已解除访问禁止')
        this.accessOpen = false
        this.$emit('changed')
        await this.getList()
      }
      finally
      {
        this.saving = false
      }
    },
  },
}
</script>
