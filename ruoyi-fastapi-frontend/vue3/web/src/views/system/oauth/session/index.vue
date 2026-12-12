<style lang="scss" scoped>
.result-count { font-size: 13px; color: var(--el-text-color-regular); }
.result-count strong { font-size: 16px; color: var(--el-text-color-primary); }
.person-cell, .detail-hero { display: flex; align-items: center; gap: 10px; }
.person-mark { display: grid; width: 32px; height: 32px; background: var(--el-color-primary-light-9); color: var(--el-color-primary); border-radius: 50%; flex: 0 0 32px; place-items: center; }
.person-mark.large { width: 42px; height: 42px; flex-basis: 42px; }
.person-cell strong, .person-cell small, .stacked-cell strong, .stacked-cell small { display: block; }
.person-cell strong, .stacked-cell strong { color: var(--el-text-color-primary); }
.person-cell small, .stacked-cell small { margin-top: 3px; font-size: 12px; color: var(--el-text-color-secondary); }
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
.detail-descriptions { margin-top: 18px; }
.technical-details { margin-top: 16px; }
.technical-details dl { display: grid; margin: 0; grid-template-columns: 100px minmax(0, 1fr); }
.technical-details dt, .technical-details dd { padding: 6px 0; }
.technical-details dt { color: var(--el-text-color-secondary); }
.technical-details dd { overflow-wrap: anywhere; margin: 0; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; color: var(--el-text-color-primary); }
</style>

<template>
  <div class="oauth-route-page">
    <!-- 登录会话 -->
    <page-frame
      section="访问控制"
      title="登录会话"
      description="查看正在使用统一登录的用户、来源位置和关联应用，并强制结束异常会话。"
      filter-hint="默认只显示仍然在线的会话">
      <template #actions>
        <el-button
          type="danger"
          plain
          icon="SwitchButton"
          :disabled="!selected.length"
          v-hasPermi="['system:oauthSession:revoke']"
          @click="openRevoke()">
          强制下线{{ selected.length ? `（${selected.length}）` : '' }}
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
          <el-form-item label="来源地址" prop="ipAddress">
            <el-input
              v-model="queryParams.ipAddress"
              style="width: 200px"
              clearable
              placeholder="IP 地址" />
          </el-form-item>
          <el-form-item label="状态" prop="status">
            <el-select
              v-model="queryParams.status"
              style="width: 200px"
              clearable
              placeholder="全部状态">
              <el-option label="在线" value="active" />
              <el-option label="已下线" value="revoked" />
              <el-option label="已过期" value="expired" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button
              type="primary"
              icon="Search"
              @click="handleQuery">查找
            </el-button>
            <el-button icon="Refresh" @click="resetQuery">清空</el-button>
          </el-form-item>
        </el-form>
      </template>
      <template #toolbar>
        <span class="result-count">找到 <strong>{{ total }}</strong> 个会话 </span>
        <right-toolbar v-model:showSearch="showSearch" @query-table="getList" />
      </template>

      <!-- 列表与表格数据 -->
      <el-table
        v-loading="loading"
        :data="rows"
        row-key="sid"
        @selection-change="selected = $event">
        <el-table-column
          type="selection"
          width="48"
          :selectable="(row) => row.status !== 'revoked'" />
        <el-table-column label="用户" min-width="190">
          <template #default="scope">
            <div class="person-cell">
              <span class="person-mark">
                <el-icon><user /></el-icon>
              </span>
              <span>
                <strong>{{ scope.row.userName || `用户 ${scope.row.userId}` }}</strong>
                <small>{{ scope.row.userId || shortId(scope.row.subjectId) }}</small>
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="来源" min-width="160">
          <template #default="scope">
            <div class="stacked-cell">
              <strong>{{ scope.row.ipAddress || '未知地址' }}</strong>
              <small>{{ authMethodText(scope.row.amr) }}</small>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="关联应用" min-width="210">
          <template #default="scope">
            <div class="tag-summary">
              <el-tag
                :key="item"
                v-for="item in (scope.row.clientIds || []).slice(0, 2)"
                size="small"
                effect="plain">{{ item }}</el-tag>
              <span class="muted-value" v-if="!(scope.row.clientIds || []).length">尚无关联应用</span>
              <span class="muted-value" v-else-if="scope.row.clientIds.length > 2">+{{ scope.row.clientIds.length - 2 }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="最近活动" width="170">
          <template #default="scope"> {{ parseTime(scope.row.lastSeenAt) || '—' }} </template>
        </el-table-column>
        <el-table-column label="最晚结束时间" width="170">
          <template #default="scope"> {{ parseTime(scope.row.absoluteExpiresAt) || '—' }} </template>
        </el-table-column>
        <el-table-column
          label="状态"
          width="105"
          align="center">
          <template #default="scope">
            <el-tag :type="statusType(scope.row.status)"> {{ statusText(scope.row.status) }} </el-tag>
          </template>
        </el-table-column>
        <el-table-column
          label="操作"
          width="160"
          fixed="right"
          align="center">
          <template #default="scope">
            <div class="table-actions">
              <el-button
                link
                type="primary"
                icon="View"
                @click="showDetail(scope.row)">查看</el-button>
              <el-button
                v-if="scope.row.status !== 'revoked'"
                link
                type="danger"
                icon="SwitchButton"
                v-hasPermi="['system:oauthSession:revoke']"
                @click="openRevoke(scope.row)">下线</el-button>
            </div>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="没有符合条件的登录会话" />
        </template>
      </el-table>
      <!-- 列表分页 -->
      <pagination
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        v-show="total > 0"
        :total="total"
        @pagination="getList" />
    </page-frame>

    <!-- 强制结束登录会话 -->
    <el-dialog
      v-model="revokeOpen"
      title="强制结束登录会话"
      width="min(540px, calc(100vw - 32px))"
      append-to-body
      :close-on-click-modal="false">
      <div class="impact-summary">
        <el-icon><warning-filled /></el-icon>
        <div>
          <strong>将结束 {{ revokeIds.length }} 个外部登录会话</strong>
          <p>
            将终止这些会话的登录状态及离线访问凭据。资源服务通过在线校验感知失效；应用本地登录状态由应用负责清理。
          </p>
        </div>
      </div>
      <label class="reason-label" for="session-revoke-reason">下线原因</label>
      <el-input
        v-model="reason"
        id="session-revoke-reason"
        type="textarea"
        :rows="3"
        maxlength="200"
        show-word-limit
        placeholder="说明为什么要强制下线，便于后续审计" />
      <template #footer>
        <el-button @click="revokeOpen = false">取消</el-button>
        <el-button
          type="danger"
          :disabled="!reason.trim()"
          :loading="revoking"
          @click="revoke">确认下线</el-button>
      </template>
    </el-dialog>

    <!-- 登录会话详情 -->
    <el-drawer
      v-model="detailOpen"
      title="登录会话详情"
      size="min(640px, 92vw)">
      <div class="detail-hero">
        <span class="person-mark large">
          <el-icon><user /></el-icon>
        </span>
        <div>
          <strong>{{ detail.userName || detail.userId || '用户' }}</strong>
          <p>{{ detail.ipAddress || '未知来源地址' }} · {{ authMethodText(detail.amr) }}</p>
        </div>
        <el-tag :type="statusType(detail.status)">{{ statusText(detail.status) }}</el-tag>
      </div>
      <section class="detail-section">
        <h4>关联应用</h4>
        <div class="tag-summary">
          <el-tag
            :key="item"
            v-for="item in detail.clientIds || []"
            effect="plain">{{ item }}</el-tag><span
                                                class="muted-value"
                                                v-if="!(detail.clientIds || []).length">尚无关联应用</span>
        </div>
      </section>
      <el-descriptions
        class="detail-descriptions"
        :column="1"
        border>
        <el-descriptions-item label="登录时间">{{ parseTime(detail.authTime) || '—' }}</el-descriptions-item>
        <el-descriptions-item label="最近活动">{{ parseTime(detail.lastSeenAt) || '—' }}</el-descriptions-item>
        <el-descriptions-item label="闲置后过期">{{ parseTime(detail.idleExpiresAt) || '—' }}</el-descriptions-item>
        <el-descriptions-item label="最晚结束时间">{{ parseTime(detail.absoluteExpiresAt) || '—' }}</el-descriptions-item>
        <el-descriptions-item label="下线原因">{{ detail.revokeReason || '—' }}</el-descriptions-item>
      </el-descriptions>
      <el-collapse class="technical-details"><el-collapse-item title="查看技术标识" name="technical"><dl>
            <dt>会话 ID</dt>
            <dd>{{ detail.sid }}</dd>
            <dt>用户主体</dt>
            <dd>{{ detail.subjectId }}</dd>
            <dt>身份版本</dt>
            <dd>{{ detail.authVersion || '—' }}</dd>
            <dt>认证级别</dt>
            <dd>{{ detail.acr || '—' }}</dd>
          </dl></el-collapse-item></el-collapse>
    </el-drawer>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：页面 / 系统管理 / OAuth / 会话 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Array}   rows        - 列表行
 * @data {Array}   selected    - 选中
 * @data {Number}  total       - 总数
 * @data {Boolean} loading     - 加载状态
 * @data {Boolean} revoking    - Revoking
 * @data {Boolean} showSearch  - 显示搜索
 * @data {Boolean} revokeOpen  - 撤销打开状态
 * @data {Boolean} detailOpen  - 详情打开状态
 * @data {Array}   revokeIds   - 撤销标识集合
 * @data {String}  reason      - 原因
 * @data {Object}  detail      - 详情
 * @data {Object}  queryParams - 查询参数
 *
 * 事件说明：
 * @event shortId        - 缩略显示会话标识
 * @event statusText     - 获取会话状态名称
 * @event statusType     - 获取会话状态标签类型
 * @event authMethodText - 获取认证方式的展示名称
 * @event getList        - 查询认证会话列表
 * @event handleQuery    - 搜索按钮操作
 * @event resetQuery     - 重置按钮操作
 * @event openRevoke     - 打开会话下线对话框
 * @event revoke         - 提交选中会话的下线原因
 * @event showDetail     - 查询并展示会话详情
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { getOAuthSession, listOAuthSessions, revokeOAuthSessions } from '@/api/system/oauthSession'
import PageFrame from '@/components/OAuthWorkspace/PageFrame.vue'
export default
{
  name: 'OAuthSession',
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
    componentData.selected = []
    componentData.total = 0
    componentData.loading = false
    componentData.revoking = false
    componentData.showSearch = true
    componentData.revokeOpen = false
    componentData.detailOpen = false
    componentData.revokeIds = []
    componentData.reason = ''
    componentData.detail = {}
    componentData.queryParams = {
      pageNum: 1,
      pageSize: 10,
      userId: undefined,
      ipAddress: undefined,
      status: 'active',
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
     * 缩略显示会话标识
     * @param {unknown} value - 值
     * @param {Number} size - 大小
     * @returns {unknown} 当前处理结果
     */
    shortId(value, size = 12)
    {
      if (!value)
      {
        return '—'
      }
      return value.length > size ? `${value.slice(0, size)}…` : value
    },
    /**
     * 获取会话状态名称
     * @param {unknown} value - 值
     * @returns {unknown} 当前处理结果
     */
    statusText(value)
    {
      return (
        {
          active: '在线',
          revoked: '已下线',
          expired: '已过期',
        }[value] || '未知状态'
      )
    },
    /**
     * 获取会话状态标签类型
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
     * 获取认证方式的展示名称
     * @param {Array} methods - Methods
     * @returns {String} 处理后得到的文本
     */
    authMethodText(methods = [])
    {
      const labels = {
        pwd: '密码登录',
        password: '密码登录',
        otp: '动态验证码',
        mfa: '多重验证',
        sms: '短信验证',
      }
      return methods.length
        ? methods.map((item) => labels[item] || item).join(' + ')
        : '登录方式未知'
    },
    /**
     * 查询认证会话列表
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async getList()
    {
      this.loading = true
      try
      {
        const response = await listOAuthSessions(this.queryParams)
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
     * 打开会话下线对话框
     * @param {Object} row - 行
     */
    openRevoke(row)
    {
      this.revokeIds = row ? [row.sid] : this.selected.map((item) => item.sid)
      this.reason = ''
      this.revokeOpen = true
    },
    /**
     * 提交选中会话的下线原因
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async revoke()
    {
      this.revoking = true
      try
      {
        await revokeOAuthSessions(this.revokeIds.join(','), {
          reason: this.reason.trim(),
        })
        this.$modal.msgSuccess('会话已撤销')
        this.revokeOpen = false
        await this.getList()
      }
      finally
      {
        this.revoking = false
      }
    },
    /**
     * 查询并展示会话详情
     * @param {Object} row - 行
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async showDetail(row)
    {
      const response = await getOAuthSession(row.sid)
      this.detail = response.data
      this.detailOpen = true
    },
  },
}
</script>
