<style lang="scss" scoped>
.result-count { font-size: 13px; color: var(--el-text-color-regular); }
.result-count strong { font-size: 16px; color: var(--el-text-color-primary); }
.permission-cell strong, .permission-cell code { display: block; }
.permission-cell strong { color: var(--el-text-color-primary); }
.permission-cell code { margin-top: 4px; font-size: 12px; color: var(--el-text-color-secondary); }
.claim-summary, .policy-cell { display: flex; align-items: center; gap: 5px; }
.policy-cell { font-size: 12px; color: var(--el-text-color-regular); flex-wrap: wrap; }
.muted-value { font-size: 12px; color: var(--el-text-color-secondary); }
.section-heading { padding-bottom: 14px; border-bottom: 1px solid var(--el-border-color-lighter); margin-bottom: 22px; }
.section-heading h3 { margin: 0; font-size: 17px; font-weight: 650; color: var(--el-text-color-primary); }
.section-heading p { margin: 7px 0 0; font-size: 13px; color: var(--el-text-color-secondary); line-height: 1.6; }
.choice-grid { display: grid; width: 100%; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.choice-grid :deep(.el-radio) { width: 100%; height: auto; min-height: 68px; padding: 12px 14px; margin: 0; white-space: normal; }
.choice-grid :deep(.el-radio__label), .choice-grid strong, .choice-grid small { display: block; }
.choice-grid strong { color: var(--el-text-color-primary); }
.choice-grid small { margin-top: 4px; font-size: 12px; color: var(--el-text-color-secondary); }
.policy-options { display: flex; flex-wrap: wrap; gap: 18px; }
.policy-options :deep(.el-checkbox) { margin-right: 0; }
.option-code { float: right; margin-left: 20px; font-size: 12px; color: var(--el-text-color-secondary); }
@media (max-width: 768px) {
  .permission-form :deep(.el-form-item) { display: block; }
  .permission-form :deep(.el-form-item__label) { width: auto !important; margin-bottom: 6px; }
  .permission-form :deep(.el-form-item__content) { margin-left: 0 !important; }
  .choice-grid { grid-template-columns: 1fr; }
}
</style>

<template>
  <div class="oauth-route-page">
    <!-- 权限 -->
    <page-frame
      section="接入管理"
      title="权限"
      description="用业务语言定义应用可以申请的身份信息和服务操作。"
      filter-hint="协议代码作为次要信息展示，日常按名称查找即可">
      <template #actions>
        <el-button
          type="primary"
          icon="Plus"
          v-hasPermi="['system:oauthScope:add']"
          @click="handleAdd">新增权限</el-button>
      </template>

      <template #filters>
        <!-- 表单与查询条件 -->
        <el-form
          ref="queryRef"
          :model="queryParams"
          v-show="showSearch"
          :inline="true">
          <el-form-item label="权限名称" prop="scopeName">
            <el-input
              v-model="queryParams.scopeName"
              style="width: 200px"
              clearable
              placeholder="输入权限名称"
              @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item label="用途" prop="scopeType">
            <el-select
              v-model="queryParams.scopeType"
              style="width: 200px"
              clearable
              placeholder="全部用途">
              <el-option label="登录身份信息" value="identity" />
              <el-option label="服务访问" value="resource" />
            </el-select>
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
        <span class="result-count">已定义 <strong>{{ total }}</strong> 项权限</span>
        <right-toolbar v-model:showSearch="showSearch" @query-table="getList" />
      </template>

      <!-- 列表与表格数据 -->
      <el-table
        v-loading="loading"
        :data="rows"
        row-key="scopeCode">
        <el-table-column label="权限" min-width="230">
          <template #default="scope">
            <div class="permission-cell">
              <strong>{{ scope.row.scopeName }}</strong>
              <code>{{ scope.row.scopeCode }}</code>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="用途" width="135">
          <template #default="scope">
            <el-tag
              :type="scope.row.scopeType === 'identity' ? 'primary' : 'success'"
              effect="plain">
              {{ scope.row.scopeType === 'identity' ? '登录身份信息' : '服务访问' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="所属服务" min-width="180">
          <template #default="scope">{{ resourceName(scope.row.resourceId) }}</template>
        </el-table-column>
        <el-table-column label="返回的用户信息" min-width="230">
          <template #default="scope">
            <div class="claim-summary">
              <el-tag
                :key="item"
                v-for="item in (scope.row.claims || []).slice(0, 3)"
                size="small"
                effect="plain">{{ claimLabel(item) }}</el-tag>
              <span class="muted-value" v-if="!(scope.row.claims || []).length">不返回额外信息</span>
              <span class="muted-value" v-else-if="scope.row.claims.length > 3">+{{ scope.row.claims.length - 3 }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="用户确认" width="145">
          <template #default="scope">
            <div class="policy-cell">
              <el-tag
                v-if="scope.row.sensitive"
                type="warning"
                size="small">敏感权限</el-tag>
              <span>{{ scope.row.consentRequired ? '需要确认' : '无需重复确认' }}</span>
            </div>
          </template>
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
                v-hasPermi="['system:oauthScope:edit']"
                @click="handleUpdate(scope.row)">编辑</el-button>
              <el-dropdown
                v-if="scope.row.scopeCode !== 'openid'"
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
                      v-hasPermi="['system:oauthScope:edit']">重新启用</el-dropdown-item>
                    <el-dropdown-item
                      v-else
                      command="disable"
                      icon="CircleClose"
                      v-hasPermi="['system:oauthScope:remove']">停用权限</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="还没有符合条件的权限">
            <el-button
              type="primary"
              v-hasPermi="['system:oauthScope:add']"
              @click="handleAdd">新增第一项权限</el-button>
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
      :title="form.persisted ? '编辑权限' : '新增权限'"
      width="min(780px, calc(100vw - 48px))"
      append-to-body
      :close-on-click-modal="false">
      <!-- 表单与查询条件 -->
      <el-form
        ref="formRef"
        class="permission-form"
        :model="form"
        :rules="rules"
        label-width="160px">
        <div class="section-heading">
          <h3>权限含义</h3>
          <p>先选择这项权限用于登录信息还是服务访问，再说明它可以返回什么。</p>
        </div>
        <el-form-item prop="scopeType">
          <template #label><field-label label="权限用途" help="登录身份信息用于返回用户资料；服务访问用于允许应用调用某个服务。" /></template>
          <el-radio-group
            class="choice-grid"
            v-model="form.scopeType"
            :disabled="form.scopeCode === 'openid'">
            <el-radio value="identity" border>
              <strong>登录身份信息</strong>
              <small>例如姓名、邮箱和角色</small>
            </el-radio>
            <el-radio value="resource" border>
              <strong>服务访问</strong>
              <small>例如查看订单或修改库存</small>
            </el-radio>
          </el-radio-group>
        </el-form-item>
        <!-- 布局与操作区域 -->
        <el-row :gutter="18">
          <el-col :xs="24" :sm="12">
            <el-form-item prop="scopeName">
              <template #label><field-label label="显示名称" help="用户授权和后台列表中看到的名称，应直接说明允许做什么。" /></template>
              <el-input
                v-model="form.scopeName"
                style="width: 100%"
                placeholder="例如：查看订单" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item prop="scopeCode">
              <template #label><field-label label="权限代码" help="应用在登录请求中使用的协议代码，保存后不能修改。" /></template>
              <el-input
                v-model="form.scopeCode"
                style="width: 100%"
                :disabled="form.persisted"
                placeholder="例如：orders.read" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item v-if="form.scopeType === 'resource'" prop="resourceId">
          <template #label><field-label label="所属服务" help="选择应用获得这项权限后可以访问的服务。" /></template>
          <el-select
            v-model="form.resourceId"
            style="width: 100%"
            filterable
            placeholder="选择服务">
            <el-option
              :key="item.resourceId"
              v-for="item in resourceOptions"
              :label="item.resourceName"
              :value="item.resourceId">
              <span>{{ item.resourceName }}</span>
              <code class="option-code">{{ item.resourceId }}</code>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <template #label><field-label label="返回用户信息" help="应用获得这项权限后可以收到的用户信息，可多选。" /></template>
          <el-select
            v-model="form.claims"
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
          <template #label><field-label label="用户确认" help="敏感权限应要求用户明确确认，并在授权页突出展示。" /></template>
          <div class="policy-options">
            <el-checkbox v-model="form.consentRequired">使用前让用户确认</el-checkbox>
            <el-checkbox v-model="form.sensitive">标记为敏感权限</el-checkbox>
          </div>
        </el-form-item>
        <el-form-item>
          <template #label><field-label label="备注" help="仅供管理员记录，不会显示给外部应用。" /></template>
          <el-input
            v-model="form.remark"
            style="width: 100%"
            type="textarea"
            :rows="3"
            maxlength="500"
            show-word-limit />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="open = false">取消</el-button>
        <el-button
          type="primary"
          :loading="saving"
          @click="submitForm">保存权限</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：页面 / 系统管理 / OAuth / 范围 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Array}   rows            - 列表行
 * @data {Number}  total           - 总数
 * @data {Boolean} loading         - 加载状态
 * @data {Boolean} saving          - 保存中
 * @data {Boolean} showSearch      - 显示搜索
 * @data {Boolean} open            - 打开状态
 * @data {Array}   resourceOptions - 资源选项
 * @data {Object}  queryParams     - 查询参数
 * @data {unknown} form            - 表单
 * @data {Array}   claimOptions    - 声明选项
 * @data {Object}  rules           - 规则
 *
 * 事件说明：
 * @event emptyForm           - 创建权限表单默认值
 * @event resetForm           - 重置权限表单
 * @event getList             - 查询权限列表
 * @event loadResourceOptions - 加载可选资源服务
 * @event handleQuery         - 搜索按钮操作
 * @event resetQuery          - 重置按钮操作
 * @event handleAdd           - 新增按钮操作
 * @event handleUpdate        - 修改按钮操作
 * @event submitForm          - 校验并保存权限配置
 * @event changeStatus        - 修改权限状态
 * @event handleDelete        - 删除按钮操作
 * @event handleRowCommand    - 处理权限行操作
 * @event resourceName        - 获取权限关联的资源服务名称
 * @event claimLabel          - 获取声明字段的展示名称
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
  addOAuthScope,
  changeOAuthScopeStatus,
  deleteOAuthScopes,
  getOAuthScope,
  listOAuthResources,
  listOAuthScopes,
  updateOAuthScope,
} from '@/api/system/oauthResource'
import FieldLabel from '@/components/OAuthWorkspace/FieldLabel.vue'
import PageFrame from '@/components/OAuthWorkspace/PageFrame.vue'
export default
{
  name: 'OAuthScope',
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
    componentData.rows = []
    componentData.total = 0
    componentData.loading = false
    componentData.saving = false
    componentData.showSearch = true
    componentData.open = false
    componentData.resourceOptions = []
    componentData.queryParams = {
      pageNum: 1,
      pageSize: 10,
      scopeName: undefined,
      scopeType: undefined,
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
        value: 'preferred_username',
        label: '登录账号（preferred_username）',
      },
    ])
    componentData.rules = markRaw({
      scopeCode: [
        {
          required: true,
          message: '请输入权限代码',
          trigger: 'blur',
        },
      ],
      scopeName: [
        {
          required: true,
          message: '请输入显示名称',
          trigger: 'blur',
        },
      ],
      scopeType: [
        {
          required: true,
          message: '请选择权限用途',
          trigger: 'change',
        },
      ],
      resourceId: [
        {
          required: true,
          message: '请选择这项权限所属的服务',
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
    Promise.all([this.getList(), this.loadResourceOptions().catch(() =>
    {
    })])
  },
  methods:
  {
    /**
     * 创建权限表单默认值
     * @returns {Object} 处理后得到的对象
     */
    emptyForm()
    {
      return {
        persisted: false,
        scopeCode: '',
        scopeName: '',
        scopeType: 'identity',
        resourceId: null,
        claims: [],
        consentRequired: true,
        sensitive: false,
        status: '0',
        remark: '',
      }
    },
    /**
     * 重置权限表单
     */
    resetForm()
    {
      Object.assign(this.form, this.emptyForm())
      resetFormFields.call(this, 'formRef')
    },
    /**
     * 查询权限列表
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async getList()
    {
      this.loading = true
      try
      {
        const response = await listOAuthScopes(this.queryParams)
        this.rows = response.rows || []
        this.total = response.total || 0
      }
      finally
      {
        this.loading = false
      }
    },
    /**
     * 加载可选资源服务
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async loadResourceOptions()
    {
      const response = await listOAuthResources({
        pageNum: 1,
        pageSize: 200,
        status: '0',
      })
      this.resourceOptions = response.rows || []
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
      this.loadResourceOptions().catch(() =>
      {
      })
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
      const [response] = await Promise.all([
        getOAuthScope(row.scopeCode),
        this.loadResourceOptions().catch(() =>
        {
        }),
      ])
      Object.assign(this.form, response.data, {
        persisted: true,
        claims: [...(response.data.claims || [])],
      })
      this.open = true
    },
    /**
     * 校验并保存权限配置
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async submitForm()
    {
      await this.$refs.formRef.validate()
      this.saving = true
      try
      {
        const { persisted, ...data } = this.form
        data.claims = [...this.form.claims]
        if (data.scopeType === 'identity')
        {
          data.resourceId = null
        }
        await (persisted ? updateOAuthScope(data) : addOAuthScope(data))
        this.$modal.msgSuccess('权限已保存')
        this.open = false
        await this.getList()
      }
      finally
      {
        this.saving = false
      }
    },
    /**
     * 修改权限状态
     * @param {Object} row - 行
     * @param {unknown} status - 状态
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async changeStatus(row, status)
    {
      try
      {
        await this.$modal.confirm(`${status === '0' ? '启用' : '停用'} Scope “${row.scopeCode}”？`)
        await changeOAuthScopeStatus({
          scopeCode: row.scopeCode,
          status,
        })
        await this.getList()
      }
      catch
      {
        await this.getList()
      }
    },
    /**
     * 删除按钮操作
     * @param {Object} row - 行
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async handleDelete(row)
    {
      await this.$modal.confirm(`停用权限“${row.scopeName}”后，应用不能再申请这项权限，是否继续？`)
      await deleteOAuthScopes(row.scopeCode)
      this.$modal.msgSuccess('权限已停用')
      await this.getList()
    },
    /**
     * 处理权限行操作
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
     * 获取权限关联的资源服务名称
     * @param {String|Number} resourceId - 资源标识
     * @returns {unknown} 当前处理结果
     */
    resourceName(resourceId)
    {
      if (!resourceId)
      {
        return '统一身份信息'
      }
      return (
        this.resourceOptions.find((item) => item.resourceId === resourceId)?.resourceName ||
        resourceId
      )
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
  },
}
</script>
