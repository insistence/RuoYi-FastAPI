<style lang="scss" scoped>
.result-count { font-size: 13px; color: var(--el-text-color-regular); }
.result-count strong { font-size: 16px; color: var(--el-text-color-primary); }
.person-cell, .detail-hero { display: flex; align-items: center; gap: 10px; }
.person-mark { display: grid; width: 32px; height: 32px; background: var(--el-color-primary-light-9); color: var(--el-color-primary); border-radius: 50%; flex: 0 0 32px; place-items: center; }
.person-mark.large { width: 42px; height: 42px; flex-basis: 42px; }
.person-cell strong, .person-cell small, .stacked-cell strong, .stacked-cell code { display: block; }
.person-cell strong, .stacked-cell strong { color: var(--el-text-color-primary); }
.person-cell small, .stacked-cell code { margin-top: 3px; font-size: 12px; color: var(--el-text-color-secondary); }
.tag-summary { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; }
.muted-value { font-size: 12px; color: var(--el-text-color-secondary); }
.impact-summary { display: flex; padding: 14px 16px; border: 1px solid var(--el-color-warning-light-7); margin-bottom: 20px; background: var(--el-color-warning-light-9); color: var(--el-color-warning-dark-2); border-radius: 8px; gap: 12px; }
.impact-summary > .el-icon { margin-top: 2px; font-size: 18px; flex: 0 0 auto; }
.impact-summary strong { color: var(--el-text-color-primary); }
.impact-summary p { margin: 5px 0 0; font-size: 13px; color: var(--el-text-color-regular); line-height: 1.6; }
.reason-label { display: block; margin-bottom: 8px; font-weight: 600; color: var(--el-text-color-primary); }
.detail-hero { padding: 0 0 20px; border-bottom: 1px solid var(--el-border-color-lighter); }
.detail-hero > div { flex: 1; }
.detail-hero strong { font-size: 17px; color: var(--el-text-color-primary); }
.detail-hero p { margin: 5px 0 0; color: var(--el-text-color-secondary); }
.detail-section { padding: 18px 0; border-bottom: 1px solid var(--el-border-color-lighter); }
.detail-section h4 { margin: 0 0 10px; color: var(--el-text-color-primary); }
.detail-section p { margin: 0; color: var(--el-text-color-regular); line-height: 1.6; }
.detail-descriptions { margin-top: 18px; }
.technical-details { margin-top: 16px; }
.technical-details dl { display: grid; margin: 0; grid-template-columns: 100px minmax(0, 1fr); }
.technical-details dt, .technical-details dd { padding: 6px 0; }
.technical-details dt { color: var(--el-text-color-secondary); }
.technical-details dd { overflow-wrap: anywhere; margin: 0; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; color: var(--el-text-color-primary); }
</style>

<template>
  <div class="oauth-route-page">
    <!-- 用户授权 -->
    <page-frame
      section="访问控制"
      title="用户授权"
      description="管理用户对应用的访问授权，撤销当前访问或禁止后续授权。"
      filter-hint="授权状态与应用访问策略分别管理；解除禁止后仍需重新授权">
      <template #actions>
        <el-button
          type="primary"
          plain
          icon="Lock"
          @click="policyOpen = true">访问策略</el-button>
        <el-button
          type="danger"
          plain
          icon="CircleClose"
          :disabled="!selected.length"
          v-hasPermi="['system:oauthGrant:revoke']"
          @click="openRevoke()">
          撤销选中{{ selected.length ? `（${selected.length}）` : '' }}
        </el-button>
      </template>
      <template #filters>
        <!-- 表单与查询条件 -->
        <el-form
          ref="queryRef"
          :model="queryParams"
          v-show="showSearch"
          :inline="true">
          <el-form-item label="用户" prop="userId">
            <el-input
              v-model="queryParams.userId"
              style="width: 200px"
              clearable
              placeholder="用户编号" />
          </el-form-item>
          <el-form-item label="应用" prop="clientId">
            <el-input
              v-model="queryParams.clientId"
              style="width: 200px"
              clearable
              placeholder="应用编号" />
          </el-form-item>
          <el-form-item label="状态" prop="status">
            <el-select
              v-model="queryParams.status"
              style="width: 200px"
              clearable
              placeholder="全部状态">
              <el-option label="仍然有效" value="active" />
              <el-option label="已撤销" value="revoked" />
              <el-option label="已过期" value="expired" />
            </el-select>
          </el-form-item>
          <el-form-item label="应用访问" prop="accessStatus">
            <el-select
              v-model="queryParams.accessStatus"
              style="width: 200px"
              clearable
              placeholder="全部策略">
              <el-option label="允许授权" value="allowed" />
              <el-option label="禁止访问" value="blocked" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button
              type="primary"
              icon="Search"
              @click="handleQuery">查找</el-button>
            <el-button icon="Refresh" @click="resetQuery">清空</el-button>
          </el-form-item>
        </el-form>
      </template>
      <template #toolbar>
        <span class="result-count">找到 <strong>{{ total }}</strong> 条授权</span>
        <right-toolbar v-model:showSearch="showSearch" @query-table="getList" />
      </template>

      <!-- 列表与表格数据 -->
      <el-table
        v-loading="loading"
        :data="rows"
        row-key="grantId"
        @selection-change="selected = $event">
        <el-table-column
          type="selection"
          width="48"
          :selectable="(row) => row.status === 'active'" />
        <el-table-column label="用户" min-width="180">
          <template #default="scope">
            <div class="person-cell">
              <span class="person-mark"><el-icon><user /></el-icon></span>
              <span><strong>{{ scope.row.userName || `用户 ${scope.row.userId}` }}</strong><small>{{ scope.row.userId || short(scope.row.subjectId) }}</small></span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="授权给应用" min-width="210">
          <template #default="scope"><div class="stacked-cell">
              <strong>{{ scope.row.clientName || scope.row.clientId }}</strong><code>{{ scope.row.clientId }}</code>
            </div></template>
        </el-table-column>
        <el-table-column label="允许的权限" min-width="260">
          <template #default="scope">
            <div class="tag-summary">
              <el-tag
                :key="item"
                v-for="item in (scope.row.grantedScopes || []).slice(0, 3)"
                size="small"
                effect="plain">{{ item }}</el-tag>
              <span class="muted-value" v-if="(scope.row.grantedScopes || []).length > 3">+{{ scope.row.grantedScopes.length - 3 }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          label="可访问服务"
          min-width="170"
          show-overflow-tooltip>
          <template #default="scope">{{ (scope.row.grantedResources || []).join('、') || '仅身份信息' }}</template>
        </el-table-column>
        <el-table-column label="最后使用" width="170">
          <template #default="scope">{{ parseTime(scope.row.lastUsedAt) || '尚未使用' }}</template>
        </el-table-column>
        <el-table-column
          label="状态"
          width="105"
          align="center">
          <template #default="scope"><el-tag :type="statusType(scope.row.status)">{{ statusText(scope.row.status) }}</el-tag></template>
        </el-table-column>
        <el-table-column
          label="应用访问"
          width="110"
          align="center">
          <template #default="scope">
            <el-tag :type="scope.row.accessStatus === 'blocked' ? 'danger' : 'info'" effect="plain">
              {{ scope.row.accessStatus === 'blocked' ? '禁止访问' : '允许授权' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
          label="操作"
          fixed="right"
          width="260"
          align="center">
          <template #default="scope">
            <div class="table-actions">
              <el-button
                link
                type="primary"
                icon="View"
                @click="showDetail(scope.row)">查看</el-button>
              <el-button
                v-if="scope.row.status === 'active'"
                link
                type="danger"
                icon="CircleClose"
                v-hasPermi="['system:oauthGrant:revoke']"
                @click="openRevoke(scope.row)">撤销</el-button>
              <el-button
                link
                :type="scope.row.accessStatus === 'blocked' ? 'primary' : 'danger'"
                :icon="scope.row.accessStatus === 'blocked' ? 'Unlock' : 'Lock'"
                v-hasPermi="['system:oauthGrant:revoke']"
                @click="openAccess(scope.row)">{{ scope.row.accessStatus === 'blocked' ? '解除禁止' : '禁止访问' }}</el-button>
            </div>
          </template>
        </el-table-column>
        <template #empty><el-empty description="没有符合条件的用户授权" /></template>
      </el-table>
      <!-- 列表分页 -->
      <pagination
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        v-show="total > 0"
        :total="total"
        @pagination="getList" />
    </page-frame>

    <access-policy-drawer v-model="policyOpen" @changed="getList" />

    <!-- 撤销用户授权 -->
    <el-dialog
      v-model="revokeOpen"
      title="撤销用户授权"
      width="min(540px, calc(100vw - 32px))"
      append-to-body
      :close-on-click-modal="false">
      <div class="impact-summary">
        <el-icon><warning-filled /></el-icon>
        <div>
          <strong>将撤销 {{ revokeTargetCount }} 组用户与应用的现有授权</strong>
          <p>
            包括一次性授权、已记住的授权和持续访问权限。在线校验的资源将在下次检查时拒绝旧凭据；仅本地验签或缓存校验结果的资源可能延迟生效。用户重新同意后可以再次访问。
          </p>
        </div>
      </div>
      <label class="reason-label" for="grant-revoke-reason">撤销原因</label>
      <el-input
        v-model="reason"
        id="grant-revoke-reason"
        type="textarea"
        :rows="3"
        maxlength="200"
        show-word-limit
        placeholder="说明为什么要撤销，便于后续审计" />
      <template #footer>
        <el-button @click="revokeOpen = false">取消</el-button>
        <el-button
          type="danger"
          :disabled="!reason.trim()"
          :loading="revoking"
          @click="revoke">确认撤销</el-button>
      </template>
    </el-dialog>

    <!-- 弹窗与表单操作 -->
    <el-dialog
      v-model="accessOpen"
      :title="accessBlocked ? '禁止用户访问应用' : '解除应用访问禁止'"
      width="min(540px, calc(100vw - 32px))"
      append-to-body
      :close-on-click-modal="false">
      <div class="impact-summary">
        <el-icon><warning-filled /></el-icon>
        <div>
          <strong>{{ accessTarget.userName || `用户 ${accessTarget.userId}` }} · {{ accessTarget.clientName
            || accessTarget.clientId }}</strong>
          <p v-if="accessBlocked">
            将撤销该用户对应用的全部现有授权，并禁止再次授权。只有管理员解除禁止后，用户才能重新授权；其他应用不受影响。
          </p>
          <p v-else>解除后用户可以重新授权。已撤销的授权和旧凭据保持失效。</p>
        </div>
      </div>
      <label class="reason-label" for="grant-access-reason">操作原因</label>
      <el-input
        v-model="accessReason"
        id="grant-access-reason"
        type="textarea"
        :rows="3"
        maxlength="200"
        show-word-limit
        placeholder="说明操作原因，便于后续审计" />
      <template #footer>
        <el-button @click="accessOpen = false">取消</el-button>
        <el-button
          :type="accessBlocked ? 'danger' : 'primary'"
          :disabled="!accessReason.trim()"
          :loading="savingAccess"
          @click="saveAccess">{{ accessBlocked ? '确认禁止' : '确认解除' }}</el-button>
      </template>
    </el-dialog>

    <!-- 用户授权详情 -->
    <el-drawer
      v-model="detailOpen"
      title="用户授权详情"
      size="min(640px, 92vw)">
      <div class="detail-hero">
        <span class="person-mark large"><el-icon><user /></el-icon></span>
        <div>
          <strong>{{ detail.userName || detail.userId || '用户' }}</strong>
          <p>已授权给 {{ detail.clientName || detail.clientId }}</p>
        </div>
        <el-tag :type="statusType(detail.status)">{{ statusText(detail.status) }}</el-tag>
      </div>
      <section class="detail-section">
        <h4>允许的权限</h4>
        <div class="tag-summary">
          <el-tag
            :key="item"
            v-for="item in detail.grantedScopes || []"
            effect="plain">{{ item }}</el-tag>
        </div>
      </section>
      <section class="detail-section">
        <h4>可访问服务</h4>
        <p>{{ (detail.grantedResources || []).join('、') || '仅用于获取登录身份信息' }}</p>
      </section>
      <el-descriptions
        class="detail-descriptions"
        :column="1"
        border>
        <el-descriptions-item label="授权时间">{{ parseTime(detail.consentedAt) || '—' }}</el-descriptions-item>
        <el-descriptions-item label="最后使用">{{ parseTime(detail.lastUsedAt) || '尚未使用' }}</el-descriptions-item>
        <el-descriptions-item label="后续免确认">{{ (detail.rememberedScopes || []).join('、') || '未记住，下次仍需按策略确认'
          }}</el-descriptions-item>
        <el-descriptions-item label="应用访问">{{ detail.accessStatus === 'blocked' ? '禁止访问，需管理员解除' : '允许重新授权'
          }}</el-descriptions-item>
        <el-descriptions-item label="访问策略原因">{{ detail.accessReason || '—' }}</el-descriptions-item>
        <el-descriptions-item label="撤销原因">{{ detail.revokeReason || '—' }}</el-descriptions-item>
      </el-descriptions>
      <el-collapse class="technical-details">
        <el-collapse-item title="查看技术标识" name="technical">
          <dl>
            <dt>授权 ID</dt>
            <dd>{{ detail.grantId }}</dd>
            <dt>用户主体</dt>
            <dd>{{ detail.subjectId }}</dd>
            <dt>策略版本</dt>
            <dd>{{ detail.clientPolicyVersion || '—' }}</dd>
          </dl>
        </el-collapse-item>
      </el-collapse>
    </el-drawer>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：页面 / 系统管理 / OAuth / 授权 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Array}   rows              - 列表行
 * @data {Array}   selected          - 选中
 * @data {Object}  detail            - 详情
 * @data {Number}  total             - 总数
 * @data {Boolean} loading           - 加载状态
 * @data {Boolean} revoking          - Revoking
 * @data {Boolean} showSearch        - 显示搜索
 * @data {Boolean} revokeOpen        - 撤销打开状态
 * @data {Boolean} detailOpen        - 详情打开状态
 * @data {Array}   revokeIds         - 撤销标识集合
 * @data {String}  reason            - 原因
 * @data {Number}  revokeTargetCount - 撤销目标数量
 * @data {Boolean} policyOpen        - 策略打开状态
 * @data {Boolean} accessOpen        - 访问打开状态
 * @data {Object}  accessTarget      - 访问目标
 * @data {Boolean} accessBlocked     - 访问已阻止
 * @data {String}  accessReason      - 访问原因
 * @data {Boolean} savingAccess      - 保存中访问
 * @data {Object}  queryParams       - 查询参数
 *
 * 事件说明：
 * @event short       - 缩略显示授权标识
 * @event statusText  - 获取授权状态名称
 * @event statusType  - 获取授权状态标签类型
 * @event getList     - 查询用户授权列表
 * @event handleQuery - 搜索按钮操作
 * @event resetQuery  - 重置按钮操作
 * @event openRevoke  - 打开授权撤销对话框
 * @event revoke      - 提交选中授权的撤销原因
 * @event openAccess  - 打开用户应用访问控制对话框
 * @event saveAccess  - 保存访问策略并刷新授权状态
 * @event showDetail  - 查询并展示授权详情
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import {
  getOAuthGrant,
  listOAuthGrants,
  revokeOAuthGrants,
  setOAuthClientAccess,
} from '@/api/system/oauthSession'
import PageFrame from '@/components/OAuthWorkspace/PageFrame.vue'
import AccessPolicyDrawer from './AccessPolicyDrawer.vue'
export default
{
  name: 'OAuthGrant',
  components:
  {
    PageFrame,
    AccessPolicyDrawer,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.rows = []
    componentData.selected = []
    componentData.detail = {}
    componentData.total = 0
    componentData.loading = false
    componentData.revoking = false
    componentData.showSearch = true
    componentData.revokeOpen = false
    componentData.detailOpen = false
    componentData.revokeIds = []
    componentData.reason = ''
    componentData.revokeTargetCount = 0
    componentData.policyOpen = false
    componentData.accessOpen = false
    componentData.accessTarget = {}
    componentData.accessBlocked = true
    componentData.accessReason = ''
    componentData.savingAccess = false
    componentData.queryParams = {
      pageNum: 1,
      pageSize: 10,
      userId: undefined,
      clientId: undefined,
      status: undefined,
      accessStatus: undefined,
    }
    return componentData
  },
  /**
   * 初始化组件业务
   */
  created()
  {
    this.getList()
  },
  methods:
  {
    /**
     * 缩略显示授权标识
     * @param {unknown} value - 值
     * @returns {unknown} 当前处理结果
     */
    short(value)
    {
      if (!value)
      {
        return '—'
      }
      return value.length > 12 ? `${value.slice(0, 12)}…` : value
    },
    /**
     * 获取授权状态名称
     * @param {unknown} value - 值
     * @returns {unknown} 当前处理结果
     */
    statusText(value)
    {
      return (
        {
          active: '仍然有效',
          revoked: '已撤销',
          expired: '已过期',
        }[value] || '未知状态'
      )
    },
    /**
     * 获取授权状态标签类型
     * @param {unknown} value - 值
     * @returns {unknown} 当前处理结果
     */
    statusType(value)
    {
      return (
        {
          active: 'success',
          revoked: 'danger',
          expired: 'info',
        }[value] || 'info'
      )
    },
    /**
     * 查询用户授权列表
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async getList()
    {
      this.loading = true
      try
      {
        const response = await listOAuthGrants(this.queryParams)
        this.selected = []
        this.rows = response.rows || []
        this.total = response.total || 0
      }
      finally
      {
        this.loading = false
      }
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
      this.handleQuery()
    },
    /**
     * 打开授权撤销对话框
     * @param {Object} row - 行
     */
    openRevoke(row)
    {
      const targets = row ? [row] : this.selected
      this.revokeIds = targets.map((item) => item.grantId)
      this.revokeTargetCount = new Set(
        targets.map((item) => `${item.userId}:${item.clientId}`)
      ).size
      this.reason = ''
      this.revokeOpen = true
    },
    /**
     * 提交选中授权的撤销原因
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async revoke()
    {
      this.revoking = true
      try
      {
        await revokeOAuthGrants(this.revokeIds.join(','), {
          reason: this.reason.trim(),
        })
        this.$modal.msgSuccess('授权已撤销')
        this.revokeOpen = false
        await this.getList()
      }
      finally
      {
        this.revoking = false
      }
    },
    /**
     * 打开用户应用访问控制对话框
     * @param {Object} row - 行
     */
    openAccess(row)
    {
      this.accessTarget = row
      this.accessBlocked = row.accessStatus !== 'blocked'
      this.accessReason = ''
      this.accessOpen = true
    },
    /**
     * 保存访问策略并刷新授权状态
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async saveAccess()
    {
      this.savingAccess = true
      try
      {
        await setOAuthClientAccess(this.accessTarget.userId, this.accessTarget.clientId, {
          blocked: this.accessBlocked,
          reason: this.accessReason.trim(),
        })
        this.$modal.msgSuccess(this.accessBlocked ? '已禁止访问该应用' : '已解除禁止，请重新授权')
        this.accessOpen = false
        await this.getList()
      }
      finally
      {
        this.savingAccess = false
      }
    },
    /**
     * 查询并展示授权详情
     * @param {Object} row - 行
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async showDetail(row)
    {
      const response = await getOAuthGrant(row.grantId)
      this.detail = response.data
      this.detailOpen = true
    },
  },
}
</script>
