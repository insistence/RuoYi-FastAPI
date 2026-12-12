<style lang="scss" scoped>
.result-count { font-size: 13px; color: var(--el-text-color-regular); }
.result-count strong { font-size: 16px; color: var(--el-text-color-primary); }
.entity-cell { display: flex; min-width: 0; align-items: center; gap: 11px; }
.service-mark { display: grid; width: 34px; height: 34px; border: 1px solid var(--el-color-success-light-7); background: var(--el-color-success-light-9); color: var(--el-color-success); border-radius: 8px; flex: 0 0 34px; place-items: center; }
.entity-copy { min-width: 0; }
.entity-copy strong, .entity-copy code { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.entity-copy strong { color: var(--el-text-color-primary); }
.entity-copy code, .audience-value { font-size: 12px; color: var(--el-text-color-secondary); }
.entity-copy code { margin-top: 4px; }
.tag-summary { display: flex; align-items: center; gap: 5px; }
.muted-value { font-size: 12px; color: var(--el-text-color-secondary); }
.form-section + .form-section { padding-top: 22px; border-top: 1px solid var(--el-border-color-lighter); margin-top: 6px; }
.section-heading { margin-bottom: 22px; }
.section-heading h3 { margin: 0; font-size: 17px; font-weight: 650; color: var(--el-text-color-primary); }
.section-heading p { margin: 7px 0 0; font-size: 13px; color: var(--el-text-color-secondary); line-height: 1.6; }
.resource-form :deep(.el-input-number) { width: auto !important; flex: 1; }
.input-unit { margin-left: 8px; color: var(--el-text-color-secondary); flex: 0 0 auto; }
@media (max-width: 768px) {
  .resource-form :deep(.el-form-item) { display: block; }
  .resource-form :deep(.el-form-item__label) { width: auto !important; margin-bottom: 6px; }
  .resource-form :deep(.el-form-item__content) { margin-left: 0 !important; }
}
</style>

<template>
  <div class="oauth-route-page">
    <!-- 服务 -->
    <page-frame
      section="接入管理"
      title="服务"
      description="登记接收访问凭据的接口服务，并限制每个服务能够获得的用户信息。"
      filter-hint="按服务名称或当前状态查找">
      <template #actions>
        <el-button
          type="primary"
          icon="Plus"
          v-hasPermi="['system:oauthResource:add']"
          @click="handleAdd">新增服务</el-button>
      </template>

      <template #filters>
        <!-- 表单与查询条件 -->
        <el-form
          ref="queryRef"
          :model="queryParams"
          v-show="showSearch"
          :inline="true">
          <el-form-item label="服务名称" prop="resourceName">
            <el-input
              v-model="queryParams.resourceName"
              style="width: 200px"
              clearable
              placeholder="输入服务名称"
              @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item label="状态" prop="status">
            <el-select
              v-model="queryParams.status"
              style="width: 200px"
              clearable
              placeholder="全部状态">
              <el-option label="使用中" value="0" />
              <el-option label="已停用" value="1" />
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
        <span class="result-count">已登记 <strong>{{ total }}</strong> 个服务</span>
        <right-toolbar v-model:showSearch="showSearch" @query-table="getList" />
      </template>

      <!-- 列表与表格数据 -->
      <el-table
        v-loading="loading"
        :data="resourceList"
        row-key="resourceId">
        <el-table-column label="服务" min-width="230">
          <template #default="scope">
            <div class="entity-cell">
              <span class="service-mark"><el-icon><connection /></el-icon></span>
              <span class="entity-copy">
                <strong>{{ scope.row.resourceName }}</strong>
                <code>{{ scope.row.resourceId }}</code>
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          label="令牌目标"
          prop="audience"
          min-width="250"
          show-overflow-tooltip>
          <template #default="scope"><code class="audience-value">{{ scope.row.audience }}</code></template>
        </el-table-column>
        <el-table-column label="返回的用户信息" min-width="240">
          <template #default="scope">
            <div class="tag-summary">
              <el-tag
                :key="claim"
                v-for="claim in (scope.row.allowedClaims || []).slice(0, 3)"
                size="small"
                effect="plain">{{ claimLabel(claim) }}</el-tag>
              <span class="muted-value" v-if="(scope.row.allowedClaims || []).length > 3">+{{ scope.row.allowedClaims.length - 3 }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          label="有效时长"
          width="120"
          align="center">
          <template #default="scope">{{ scope.row.accessTokenTtlSeconds ? formatDuration(scope.row.accessTokenTtlSeconds) :
            '平台默认' }}</template>
        </el-table-column>
        <el-table-column
          label="状态"
          width="105"
          align="center">
          <template #default="scope">
            <el-tag :type="scope.row.status === '0' ? 'success' : 'info'">{{ scope.row.status === '0' ? '使用中' : '已停用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column
          label="操作"
          width="180"
          fixed="right"
          align="center">
          <template #default="scope">
            <div class="table-actions">
              <el-button
                link
                type="primary"
                icon="Edit"
                v-hasPermi="['system:oauthResource:edit']"
                @click="handleUpdate(scope.row)">编辑</el-button>
              <el-dropdown
                trigger="click"
                @command="(command) => handleRowCommand(command, scope.row)">
                <el-button
                  link
                  type="primary"
                  icon="ArrowDown">更多</el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item
                      v-if="scope.row.status !== '0'"
                      command="enable"
                      icon="CircleCheck"
                      v-hasPermi="['system:oauthResource:edit']">重新启用</el-dropdown-item>
                    <el-dropdown-item
                      v-else
                      command="disable"
                      icon="CircleClose"
                      v-hasPermi="['system:oauthResource:remove']">停用服务</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="还没有符合条件的服务">
            <el-button
              type="primary"
              v-hasPermi="['system:oauthResource:add']"
              @click="handleAdd">新增第一个服务</el-button>
          </el-empty>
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

    <!-- 弹窗与表单操作 -->
    <el-dialog
      v-model="open"
      :title="form.persisted ? '编辑服务' : '新增服务'"
      width="min(820px, calc(100vw - 48px))"
      append-to-body
      :close-on-click-modal="false">
      <!-- 表单与查询条件 -->
      <el-form
        ref="formRef"
        class="resource-form"
        :model="form"
        :rules="rules"
        label-width="160px">
        <section class="form-section">
          <div class="section-heading">
            <h3>服务身份</h3>
            <p>应用通过服务标识申请访问，服务通过令牌目标判断凭据是否发给自己。</p>
          </div>
          <!-- 布局与操作区域 -->
          <el-row :gutter="18">
            <el-col :xs="24" :sm="12">
              <el-form-item prop="resourceName">
                <template #label><field-label label="服务名称" help="管理端展示名称，便于管理员识别这个服务。" /></template>
                <el-input
                  v-model="form.resourceName"
                  style="width: 100%"
                  placeholder="例如：订单服务" />
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12">
              <el-form-item prop="resourceId">
                <template #label><field-label label="服务标识" help="应用通过这个唯一标识关联服务，保存后不能修改。" /></template>
                <el-input
                  v-model="form.resourceId"
                  style="width: 100%"
                  :disabled="form.persisted"
                  placeholder="例如：orders-api" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item prop="audience">
            <template #label><field-label label="令牌目标" help="服务校验访问凭据时使用的唯一值，必须与服务端配置完全一致。" /></template>
            <el-input
              v-model="form.audience"
              style="width: 100%"
              :disabled="form.persisted"
              placeholder="例如：https://api.example.com" />
          </el-form-item>
        </section>

        <section class="form-section">
          <div class="section-heading">
            <h3>凭据和用户信息</h3>
            <p>控制访问凭据的寿命，以及这个服务最多可以获得哪些用户信息。</p>
          </div>
          <!-- 布局与操作区域 -->
          <el-row :gutter="18">
            <el-col :xs="24" :sm="12">
              <el-form-item>
                <template #label><field-label label="有效时长" help="服务收到的访问凭据最多可以使用多久，留空使用平台默认值。" /></template>
                <el-input-number
                  v-model="form.accessTokenTtlSeconds"
                  style="width: 100%"
                  :min="1"
                  placeholder="平台默认"
                  controls-position="right" />
                <span class="input-unit">秒</span>
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12">
              <el-form-item>
                <template #label><field-label label="令牌检查应用" help="可选。填写一个后端应用编号，用于检查凭据是否仍然有效。" /></template>
                <el-input
                  v-model="form.introspectionClientId"
                  style="width: 100%"
                  placeholder="可选：后端应用编号" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item prop="allowedClaims">
            <template #label><field-label label="可返回用户信息" help="限制这个服务最多能收到哪些用户信息，最终结果仍会受权限项限制。" /></template>
            <el-select
              v-model="form.allowedClaims"
              style="width: 100%"
              multiple
              filterable
              allow-create
              default-first-option
              placeholder="选择或输入用户字段">
              <el-option
                :key="item.value"
                v-for="item in claimOptions"
                :label="item.label"
                :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <template #label><field-label label="备注" help="仅供管理员记录，不会发送给外部应用或服务。" /></template>
            <el-input
              v-model="form.remark"
              style="width: 100%"
              type="textarea"
              :rows="3"
              maxlength="500"
              show-word-limit />
          </el-form-item>
        </section>
      </el-form>
      <template #footer>
        <el-button @click="open = false">取消</el-button>
        <el-button
          type="primary"
          :loading="saving"
          @click="submitForm">保存服务</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：页面 / 系统管理 / OAuth / 资源 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Array}   resourceList - 资源列表
 * @data {Number}  total        - 总数
 * @data {Boolean} loading      - 加载状态
 * @data {Boolean} saving       - 保存中
 * @data {Boolean} showSearch   - 显示搜索
 * @data {Boolean} open         - 打开状态
 * @data {Object}  queryParams  - 查询参数
 * @data {unknown} form         - 表单
 * @data {Array}   claimOptions - 声明选项
 * @data {Object}  rules        - 规则
 *
 * 事件说明：
 * @event emptyForm        - 创建资源服务表单默认值
 * @event resetForm        - 重置资源服务表单
 * @event getList          - 查询资源服务列表
 * @event handleQuery      - 搜索按钮操作
 * @event resetQuery       - 重置按钮操作
 * @event handleAdd        - 新增按钮操作
 * @event handleUpdate     - 修改按钮操作
 * @event submitForm       - 校验并保存资源服务配置
 * @event changeStatus     - 修改资源服务状态
 * @event handleDelete     - 删除按钮操作
 * @event handleRowCommand - 处理资源服务行操作
 * @event claimLabel       - 获取声明字段的展示名称
 * @event formatDuration   - 显示访问令牌有效期
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { resetForm as resetFormFields } from '@/utils/ruoyi'

import {
  addOAuthResource,
  changeOAuthResourceStatus,
  deleteOAuthResources,
  getOAuthResource,
  listOAuthResources,
  updateOAuthResource,
} from '@/api/system/oauthResource'
import FieldLabel from '@/components/OAuthWorkspace/FieldLabel.vue'
import PageFrame from '@/components/OAuthWorkspace/PageFrame.vue'
export default
{
  name: 'OAuthResource',
  components:
  {
    FieldLabel,
    PageFrame,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.resourceList = []
    componentData.total = 0
    componentData.loading = false
    componentData.saving = false
    componentData.showSearch = true
    componentData.open = false
    componentData.queryParams = {
      pageNum: 1,
      pageSize: 10,
      resourceName: undefined,
      status: undefined,
    }
    componentData.form = this.emptyForm()
    componentData.claimOptions = markRaw([
      {
        value: 'sub',
        label: '用户唯一标识（sub）',
      },
      {
        value: 'name',
        label: '姓名（name）',
      },
      {
        value: 'email',
        label: '邮箱（email）',
      },
      {
        value: 'roles',
        label: '角色（roles）',
      },
      {
        value: 'client_id',
        label: '应用编号（client_id）',
      },
      {
        value: 'scope',
        label: '已获权限（scope）',
      },
      {
        value: 'sid',
        label: '会话标识（sid）',
      },
    ])
    componentData.rules = markRaw({
      resourceId: [
        {
          required: true,
          message: '请输入服务标识',
          trigger: 'blur',
        },
      ],
      resourceName: [
        {
          required: true,
          message: '请输入服务名称',
          trigger: 'blur',
        },
      ],
      audience: [
        {
          required: true,
          message: '请输入令牌目标（通常填写服务地址）',
          trigger: 'blur',
        },
      ],
      allowedClaims: [
        {
          required: true,
          type: 'array',
          min: 1,
          message: '至少选择一项可返回的用户信息',
          trigger: 'change',
        },
      ],
    })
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
     * 创建资源服务表单默认值
     * @returns {Object} 处理后得到的对象
     */
    emptyForm()
    {
      return {
        persisted: false,
        resourceId: '',
        resourceName: '',
        audience: '',
        tokenFormat: 'jwt',
        signingAlg: 'RS256',
        accessTokenTtlSeconds: null,
        introspectionClientId: null,
        allowedClaims: ['sub', 'client_id', 'scope', 'sid'],
        status: '0',
        remark: '',
      }
    },
    /**
     * 重置资源服务表单
     */
    resetForm()
    {
      Object.assign(this.form, this.emptyForm())
      resetFormFields.call(this, 'formRef')
    },
    /**
     * 查询资源服务列表
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async getList()
    {
      this.loading = true
      try
      {
        const response = await listOAuthResources(this.queryParams)
        this.resourceList = response.rows || []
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
      resetFormFields.call(this, 'queryRef')
      this.handleQuery()
    },
    /**
     * 新增按钮操作
     */
    handleAdd()
    {
      this.resetForm()
      this.open = true
    },
    /**
     * 修改按钮操作
     * @param {Object} row - 行
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async handleUpdate(row)
    {
      this.resetForm()
      const response = await getOAuthResource(row.resourceId)
      Object.assign(this.form, response.data, {
        persisted: true,
        allowedClaims: [...(response.data.allowedClaims || [])],
      })
      this.open = true
    },
    /**
     * 校验并保存资源服务配置
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async submitForm()
    {
      await this.$refs.formRef.validate()
      this.saving = true
      try
      {
        const { persisted, ...data } = this.form
        data.allowedClaims = [...this.form.allowedClaims]
        if (!persisted)
        {
          delete data.status
        }
        await (persisted ? updateOAuthResource(data) : addOAuthResource(data))
        this.$modal.msgSuccess('资源配置已保存')
        this.open = false
        await this.getList()
      }
      finally
      {
        this.saving = false
      }
    },
    /**
     * 修改资源服务状态
     * @param {Object} row - 行
     * @param {unknown} status - 状态
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async changeStatus(row, status)
    {
      try
      {
        await this.$modal.confirm(`${status === '0' ? '启用' : '停用'}资源“${row.resourceName}”？`)
        await changeOAuthResourceStatus({
          resourceId: row.resourceId,
          status,
        })
        this.getList()
      }
      catch
      {
        this.getList()
      }
    },
    /**
     * 删除按钮操作
     * @param {Object} row - 行
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async handleDelete(row)
    {
      await this.$modal.confirm(
        `停用“${row.resourceName}”后将停止为该服务签发和刷新访问令牌，是否继续？`
      )
      await deleteOAuthResources(row.resourceId)
      this.$modal.msgSuccess('资源已停用')
      await this.getList()
    },
    /**
     * 处理资源服务行操作
     * @param {unknown} command - 命令
     * @param {Object} row - 行
     * @returns {unknown} 当前处理结果
     */
    handleRowCommand(command, row)
    {
      if (command === 'enable')
      {
        return this.changeStatus(row, '0')
      }
      if (command === 'disable')
      {
        return this.handleDelete(row)
      }
    },
    /**
     * 获取声明字段的展示名称
     * @param {unknown} value - 值
     * @returns {unknown} 当前处理结果
     */
    claimLabel(value)
    {
      return (
        this.claimOptions.find((item) => item.value === value)?.label?.replace(/（.*）$/, '') ||
        value
      )
    },
    /**
     * 显示访问令牌有效期
     * @param {unknown} value - 值
     * @returns {String} 处理后得到的文本
     */
    formatDuration(value)
    {
      const seconds = Number(value) || 0
      if (seconds >= 3600 && seconds % 3600 === 0)
      {
        return `${seconds / 3600} 小时`
      }
      if (seconds >= 60 && seconds % 60 === 0)
      {
        return `${seconds / 60} 分钟`
      }
      return `${seconds} 秒`
    },
  },
}
</script>
