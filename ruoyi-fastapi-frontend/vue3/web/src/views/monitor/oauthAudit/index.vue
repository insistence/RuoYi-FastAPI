<style lang="scss" scoped>
.result-count { font-size: 13px; color: var(--el-text-color-regular); }
.result-count strong { font-size: 16px; color: var(--el-text-color-primary); }
.event-cell, .detail-hero { display: flex; align-items: center; gap: 11px; }
.event-mark { display: grid; width: 34px; height: 34px; background: var(--el-color-primary-light-9); color: var(--el-color-primary); border-radius: 9px; flex: 0 0 34px; place-items: center; }
.event-mark.is-warning { background: var(--el-color-warning-light-9); color: var(--el-color-warning-dark-2); }
.event-mark.is-danger { background: var(--el-color-danger-light-9); color: var(--el-color-danger); }
.event-mark.large { width: 44px; height: 44px; font-size: 19px; flex-basis: 44px; }
.event-cell strong, .event-cell small, .subject-cell span, .subject-cell small { display: block; }
.event-cell strong, .subject-cell span { color: var(--el-text-color-primary); }
.event-cell small, .subject-cell small { margin-top: 4px; font-size: 12px; color: var(--el-text-color-secondary); line-height: 1.45; }
.detail-hero { padding-bottom: 20px; border-bottom: 1px solid var(--el-border-color-lighter); }
.detail-hero > div:nth-child(2) { min-width: 0; flex: 1; }
.detail-hero strong { font-size: 17px; color: var(--el-text-color-primary); }
.detail-hero p { margin: 5px 0 0; color: var(--el-text-color-secondary); }
.detail-tags { display: flex; gap: 6px; }
.detail-section { padding: 18px 0 0; }
.detail-section h4 { margin: 0 0 8px; color: var(--el-text-color-primary); }
.detail-section p { margin: 0; color: var(--el-text-color-regular); line-height: 1.7; }
.detail-descriptions { margin-top: 18px; }
.technical-details { margin-top: 16px; }
.technical-details dl { display: grid; margin: 0; grid-template-columns: 100px minmax(0, 1fr); }
.technical-details dt, .technical-details dd { padding: 6px 0; }
.technical-details dt { color: var(--el-text-color-secondary); }
.technical-details dd { overflow-wrap: anywhere; margin: 0; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; color: var(--el-text-color-primary); }
@media (max-width: 560px) {
  .detail-hero { align-items: flex-start; flex-wrap: wrap; }
  .detail-tags { width: 100%; padding-left: 55px; }
}
</style>

<template>
  <div class="oauth-route-page">
    <!-- 安全日志 -->
    <page-frame
      section="安全运维"
      title="安全日志"
      description="按时间查看登录、授权、凭据签发和策略变更，快速判断一次操作是否正常、影响了谁。"
      filter-hint="日志内容已经脱敏，不包含密码、密钥或完整凭据">
      <template #actions>
        <el-button
          type="primary"
          plain
          icon="Download"
          v-hasPermi="['monitor:oauthAudit:export']"
          @click="exportRows">
          导出当前结果
        </el-button>
      </template>

      <template #filters>
        <!-- 表单与查询条件 -->
        <el-form
          ref="queryRef"
          :model="queryParams"
          v-show="showSearch"
          :inline="true">
          <el-form-item label="发生的操作" prop="eventType">
            <el-select
              v-model="queryParams.eventType"
              style="width: 200px"
              clearable
              filterable
              placeholder="全部操作">
              <el-option-group
                :key="group.label"
                v-for="group in eventGroups"
                :label="group.label">
                <el-option
                  :key="item.value"
                  v-for="item in group.options"
                  :label="item.label"
                  :value="item.value" />
              </el-option-group>
            </el-select>
          </el-form-item>
          <el-form-item label="应用" prop="clientId">
            <el-input
              v-model="queryParams.clientId"
              style="width: 200px"
              clearable
              placeholder="应用编号" />
          </el-form-item>
          <el-form-item label="用户" prop="userId">
            <el-input
              v-model="queryParams.userId"
              style="width: 200px"
              clearable
              placeholder="用户编号" />
          </el-form-item>
          <el-form-item label="处理结果" prop="result">
            <el-select
              v-model="queryParams.result"
              style="width: 200px"
              clearable
              placeholder="全部结果">
              <el-option label="已完成" value="success" />
              <el-option label="未完成" value="failure" />
            </el-select>
          </el-form-item>
          <el-form-item label="风险程度" prop="riskLevel">
            <el-select
              v-model="queryParams.riskLevel"
              style="width: 200px"
              clearable
              placeholder="全部风险">
              <el-option label="常规" value="normal" />
              <el-option label="需要关注" value="medium" />
              <el-option label="高风险" value="high" />
              <el-option label="严重" value="critical" />
            </el-select>
          </el-form-item>
          <el-form-item label="发生时间">
            <el-date-picker
              v-model="dateRange"
              style="width: 200px"
              type="datetimerange"
              value-format="YYYY-MM-DD HH:mm:ss"
              range-separator="至"
              start-placeholder="开始"
              end-placeholder="结束" />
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
        <span class="result-count">找到 <strong>{{ total }}</strong> 条记录</span>
        <right-toolbar v-model:showSearch="showSearch" @query-table="getList" />
      </template>

      <!-- 列表与表格数据 -->
      <el-table
        v-loading="loading"
        :data="rows"
        row-key="auditId">
        <el-table-column label="发生时间" width="170">
          <template #default="scope">{{ parseTime(scope.row.occurredAt || scope.row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="发生的操作" min-width="230">
          <template #default="scope">
            <div class="event-cell">
              <span class="event-mark" :class="`is-${eventTone(scope.row)}`"><el-icon><key /></el-icon></span>
              <span><strong>{{ eventLabel(scope.row.eventType) }}</strong><small>{{ eventSummary(scope.row) }}</small></span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="相关对象" min-width="200">
          <template #default="scope">
            <div class="subject-cell">
              <span>{{ scope.row.userName || scope.row.userId || '系统或机器身份' }}</span>
              <small>{{ scope.row.clientName || scope.row.clientId || '未关联具体应用' }}</small>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="来源" min-width="150">
          <template #default="scope"><div class="subject-cell">
              <span>{{ scope.row.ipAddress || '系统内部' }}</span><small>{{ sourceText(scope.row) }}</small>
            </div></template>
        </el-table-column>
        <el-table-column
          label="处理结果"
          width="105"
          align="center">
          <template #default="scope"><el-tag
                                       :type="scope.row.result === 'success' ? 'success' : 'danger'">{{ scope.row.result === 'success' ? '已完成' : '未完成' }}</el-tag></template>
        </el-table-column>
        <el-table-column
          label="风险"
          width="110"
          align="center">
          <template #default="scope"><el-tag :type="riskType(scope.row.riskLevel)">{{ riskText(scope.row.riskLevel) }}</el-tag></template>
        </el-table-column>
        <el-table-column
          label="需要关注"
          min-width="210"
          show-overflow-tooltip>
          <template #default="scope">{{ failureText(scope.row.failureCode, scope.row.result) }}</template>
        </el-table-column>
        <el-table-column
          label="操作"
          width="100"
          fixed="right"
          align="center">
          <template #default="scope">
            <div class="table-actions">
              <el-button
                link
                type="primary"
                icon="View"
                @click="showDetail(scope.row)">查看</el-button>
            </div>
          </template>
        </el-table-column>
        <template #empty><el-empty description="当前条件下没有安全日志" /></template>
      </el-table>
      <!-- 列表分页 -->
      <pagination
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        v-show="total > 0"
        :total="total"
        @pagination="getList" />
    </page-frame>

    <!-- 安全事件详情 -->
    <el-drawer
      v-model="detailOpen"
      title="安全事件详情"
      size="min(660px, 92vw)">
      <div class="detail-hero">
        <span class="event-mark large" :class="`is-${eventTone(detail)}`"><el-icon><key /></el-icon></span>
        <div>
          <strong>{{ eventLabel(detail.eventType) }}</strong>
          <p>{{ parseTime(detail.occurredAt || detail.createTime) || '时间未知' }}</p>
        </div>
        <div class="detail-tags">
          <el-tag :type="detail.result === 'success' ? 'success' : 'danger'">{{ detail.result === 'success' ? '已完成' : '未完成' }}</el-tag>
          <el-tag :type="riskType(detail.riskLevel)">{{ riskText(detail.riskLevel) }}</el-tag>
        </div>
      </div>
      <section class="detail-section">
        <h4>发生了什么</h4>
        <p>
          {{ eventSummary(detail) }}{{ failureText(detail.failureCode, detail.result) !== '无需处理' ?
          `。${failureText(detail.failureCode, detail.result)}` : '' }}
        </p>
      </section>
      <el-descriptions
        class="detail-descriptions"
        :column="1"
        border>
        <el-descriptions-item label="相关用户">{{ detail.userName || detail.userId || '系统或机器身份' }}</el-descriptions-item>
        <el-descriptions-item label="相关应用">{{ detail.clientName || detail.clientId || '未关联具体应用' }}</el-descriptions-item>
        <el-descriptions-item label="相关服务">{{ detail.resourceId || '未关联具体服务' }}</el-descriptions-item>
        <el-descriptions-item label="来源地址">{{ detail.ipAddress || '系统内部' }}</el-descriptions-item>
        <el-descriptions-item label="失败原因">{{ failureText(detail.failureCode, detail.result) }}</el-descriptions-item>
      </el-descriptions>
      <el-collapse class="technical-details">
        <el-collapse-item title="查看排障信息" name="technical">
          <dl>
            <dt>事件代码</dt>
            <dd>{{ detail.eventType || '—' }}</dd>
            <dt>事件 ID</dt>
            <dd>{{ detail.auditId || detail.eventId || '—' }}</dd>
            <dt>链路 ID</dt>
            <dd>{{ detail.traceId || '—' }}</dd>
            <dt>用户主体</dt>
            <dd>{{ detail.subjectId || '—' }}</dd>
            <dt>会话 ID</dt>
            <dd>{{ detail.sid || '—' }}</dd>
            <dt>授权 ID</dt>
            <dd>{{ detail.grantId || '—' }}</dd>
            <dt>凭据 ID</dt>
            <dd>{{ detail.tokenId || '—' }}</dd>
            <dt>错误代码</dt>
            <dd>{{ detail.failureCode || '—' }}</dd>
            <dt>浏览器信息</dt>
            <dd>{{ detail.userAgent || '—' }}</dd>
          </dl>
        </el-collapse-item>
      </el-collapse>
    </el-drawer>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：页面 / 监控管理 / OAuth审计 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Array}   rows        - 列表行
 * @data {Object}  detail      - 详情
 * @data {Array}   dateRange   - 日期范围
 * @data {Number}  total       - 总数
 * @data {Boolean} loading     - 加载状态
 * @data {Boolean} showSearch  - 显示搜索
 * @data {Boolean} detailOpen  - 详情打开状态
 * @data {Array}   eventGroups - 事件Groups
 * @data {unknown} eventLabels - 事件Labels
 * @data {Object}  queryParams - 查询参数
 *
 * 事件说明：
 * @event eventLabel   - 获取安全事件名称
 * @event eventSummary - 获取安全事件的业务说明
 * @event eventTone    - 根据处理结果和风险等级显示事件颜色
 * @event sourceText   - 显示请求来源摘要
 * @event failureText  - 将协议失败代码转换为处理说明
 * @event riskText     - 获取风险等级名称
 * @event riskType     - 获取风险等级标签类型
 * @event params       - 合并分页条件和时间筛选范围
 * @event getList      - 查询认证安全日志列表
 * @event handleQuery  - 搜索按钮操作
 * @event resetQuery   - 重置按钮操作
 * @event showDetail   - 查看安全日志详情
 * @event exportRows   - 导出当前筛选条件下的安全日志
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { listOAuthAudit } from '@/api/monitor/oauthAudit'
import PageFrame from '@/components/OAuthWorkspace/PageFrame.vue'
export default
{
  name: 'OAuthAudit',
  components:
  {
    PageFrame,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.rows = []
    componentData.detail = {}
    componentData.dateRange = []
    componentData.total = 0
    componentData.loading = false
    componentData.showSearch = true
    componentData.detailOpen = false
    componentData.eventGroups = markRaw([
      {
        label: '登录与授权',
        options: [
          {
            label: '收到登录授权请求',
            value: 'authorize_requested',
          },
          {
            label: '登录授权已完成',
            value: 'authorize_succeeded',
          },
          {
            label: '登录授权被拒绝',
            value: 'authorize_denied',
          },
          {
            label: '用户登录成功',
            value: 'login_succeeded',
          },
          {
            label: '用户登录失败',
            value: 'login_failed',
          },
          {
            label: '用户同意授权',
            value: 'consent_granted',
          },
          {
            label: '用户撤销授权',
            value: 'consent_revoked',
          },
        ],
      },
      {
        label: '凭据与会话',
        options: [
          {
            label: '访问凭据已签发',
            value: 'token_issued',
          },
          {
            label: '访问凭据处理失败',
            value: 'token_failed',
          },
          {
            label: '刷新凭据已更新',
            value: 'refresh_rotated',
          },
          {
            label: '发现刷新凭据被重复使用',
            value: 'refresh_reuse_detected',
          },
          {
            label: '访问凭据已撤销',
            value: 'token_revoked',
          },
          {
            label: '登录会话已下线',
            value: 'session_revoked',
          },
          {
            label: '用户授权已撤销',
            value: 'grant_revoked',
          },
          {
            label: '用户应用访问已禁止',
            value: 'client_access_blocked',
          },
          {
            label: '用户应用访问已允许',
            value: 'client_access_allowed',
          },
          {
            label: '应用退出通知成功',
            value: 'backchannel_logout_succeeded',
          },
          {
            label: '应用退出通知失败',
            value: 'backchannel_logout_failed',
          },
        ],
      },
      {
        label: '配置与安全',
        options: [
          {
            label: '应用已注册',
            value: 'client_created',
          },
          {
            label: '应用已停用',
            value: 'client_disabled',
          },
          {
            label: '应用密钥已更新',
            value: 'client_secret_rotated',
          },
          {
            label: '签名密钥已轮换',
            value: 'signing_key_rotated',
          },
          {
            label: '服务访问策略已变更',
            value: 'resource_policy_changed',
          },
          {
            label: '权限策略已变更',
            value: 'scope_policy_changed',
          },
          {
            label: '发现授权码被重复使用',
            value: 'authorization_code_reused',
          },
          {
            label: '应用身份验证失败',
            value: 'invalid_client',
          },
          {
            label: '用户身份标识缺失',
            value: 'identity_subject_missing',
          },
          {
            label: '账户安全版本已变更',
            value: 'security_version_changed',
          },
        ],
      },
    ])
    componentData.eventLabels = Object.fromEntries(
      componentData.eventGroups
        .flatMap((group) => group.options)
        .map((item) => [item.value, item.label])
    )
    componentData.queryParams = {
      pageNum: 1,
      pageSize: 10,
      eventType: undefined,
      clientId: undefined,
      userId: undefined,
      result: undefined,
      riskLevel: undefined,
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
     * 获取安全事件名称
     * @param {unknown} value - 值
     * @returns {unknown} 当前处理结果
     */
    eventLabel(value)
    {
      return this.eventLabels[value] || value || '未知安全操作'
    },
    /**
     * 获取安全事件的业务说明
     * @param {Object} row - 行
     * @returns {unknown} 当前处理结果
     */
    eventSummary(row = {})
    {
      const labels = {
        authorize_requested: '应用发起了用户登录或权限授权请求',
        authorize_succeeded: '用户身份确认和应用授权流程已经完成',
        authorize_denied: '登录或权限授权请求没有继续执行',
        login_succeeded: '用户已经通过身份验证',
        login_failed: '用户身份验证没有通过',
        consent_granted: '用户允许应用访问所请求的信息',
        consent_revoked: '用户取消了应用的持续访问权限',
        token_issued: '系统为应用签发了新的短期访问凭据',
        token_failed: '系统没有为应用签发访问凭据',
        refresh_rotated: '应用用于续期的凭据已经安全更新',
        refresh_reuse_detected: '同一份旧续期凭据被再次使用，可能存在泄露',
        token_revoked: '一份访问凭据已经作废',
        session_revoked: '一个外部登录会话已经被强制结束',
        grant_revoked: '一项用户对应用的访问授权已经撤销',
        client_access_blocked: '管理员已禁止用户访问指定应用，并撤销现有授权',
        client_access_allowed: '管理员已解除用户对指定应用的访问禁止，仍需重新授权',
        backchannel_logout_succeeded: '系统已经通知关联应用结束本地登录会话',
        backchannel_logout_failed: '关联应用没有成功接收退出通知',
        client_created: '一个新应用已接入统一认证',
        client_disabled: '一个应用已被禁止继续使用统一认证',
        client_secret_rotated: '应用用于证明身份的密钥已经更新',
        signing_key_rotated: '系统用于签署身份凭据的密钥已经更新',
        resource_policy_changed: '一个服务允许访问的凭据或用户信息配置已变更',
        scope_policy_changed: '一个权限的适用范围或用户确认要求已变更',
        authorization_code_reused: '一次性登录授权码被再次使用，可能存在攻击',
        invalid_client: '应用无法证明自己的身份',
        identity_subject_missing: '用户缺少统一认证所需的稳定身份标识',
        security_version_changed: '账户安全信息变更，旧登录状态将逐步失效',
      }
      return labels[row.eventType] || '系统记录了一次认证安全操作'
    },
    /**
     * 根据处理结果和风险等级显示事件颜色
     * @param {Object} row - 行
     * @returns {String} 处理后得到的文本
     */
    eventTone(row = {})
    {
      if (row.result === 'failure' || ['high', 'critical'].includes(row.riskLevel))
      {
        return 'danger'
      }
      if (row.riskLevel === 'medium')
      {
        return 'warning'
      }
      return 'normal'
    },
    /**
     * 显示请求来源摘要
     * @param {Object} row - 行
     * @returns {unknown} 当前处理结果
     */
    sourceText(row = {})
    {
      if (row.userAgent)
      {
        return row.userAgent.length > 26 ? `${row.userAgent.slice(0, 26)}…` : row.userAgent
      }
      return row.ipAddress ? '外部请求' : '后台操作'
    },
    /**
     * 将协议失败代码转换为处理说明
     * @param {unknown} code - 代码
     * @param {unknown} result - 结果
     * @returns {unknown} 当前处理结果
     */
    failureText(code, result)
    {
      if (result !== 'failure' && !code)
      {
        return '无需处理'
      }
      const labels = {
        invalid_request: '请求信息不完整或格式不正确',
        invalid_client: '应用身份验证失败，请检查应用凭据',
        invalid_grant: '登录或授权凭据已经失效',
        unauthorized_client: '应用未获准使用当前登录方式',
        unsupported_grant_type: '系统不支持当前登录方式',
        invalid_scope: '应用请求了尚未开放的权限',
        access_denied: '用户或安全策略拒绝了本次操作',
        login_required: '用户需要重新登录',
        consent_required: '需要用户确认应用所需权限',
        server_error: '认证服务暂时无法完成请求',
        temporarily_unavailable: '认证服务暂时不可用',
      }
      return labels[code] || (code ? `操作未完成（${code}）` : '操作未完成，详情中暂无具体原因')
    },
    /**
     * 获取风险等级名称
     * @param {unknown} value - 值
     * @returns {unknown} 当前处理结果
     */
    riskText(value)
    {
      return (
        {
          normal: '常规',
          medium: '需关注',
          high: '高风险',
          critical: '严重',
        }[value] || '常规'
      )
    },
    /**
     * 获取风险等级标签类型
     * @param {unknown} value - 值
     * @returns {unknown} 当前处理结果
     */
    riskType(value)
    {
      return (
        {
          normal: 'info',
          medium: 'warning',
          high: 'danger',
          critical: 'danger',
        }[value] || 'info'
      )
    },
    /**
     * 合并分页条件和时间筛选范围
     * @returns {Object} 处理后得到的对象
     */
    params()
    {
      return {
        ...this.queryParams,
        startTime: this.dateRange?.[0],
        endTime: this.dateRange?.[1],
      }
    },
    /**
     * 查询认证安全日志列表
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async getList()
    {
      this.loading = true
      try
      {
        const response = await listOAuthAudit(this.params())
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
      this.dateRange = []
      this.resetForm('queryRef')
      this.handleQuery()
    },
    /**
     * 查看安全日志详情
     * @param {Object} row - 行
     */
    showDetail(row)
    {
      this.detail = row
      this.detailOpen = true
    },
    /**
     * 导出当前筛选条件下的安全日志
     */
    exportRows()
    {
      this.download('monitor/oauth/audit/export', this.params(), `oauth_audit_${Date.now()}.xlsx`)
    },
  },
}
</script>
