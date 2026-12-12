<style lang="scss" scoped>
.result-count { font-size: 13px; color: var(--el-text-color-regular); }
.result-count strong { font-size: 16px; color: var(--el-text-color-primary); }
.entity-cell { display: flex; min-width: 0; align-items: center; gap: 11px; }
.entity-avatar { display: grid; width: 34px; height: 34px; border: 1px solid var(--el-color-primary-light-7); background: var(--el-color-primary-light-9); font-weight: 700; color: var(--el-color-primary); border-radius: 8px; flex: 0 0 34px; place-items: center; }
.entity-copy { min-width: 0; }
.entity-copy strong, .entity-copy code { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.entity-copy strong { font-weight: 600; color: var(--el-text-color-primary); }
.entity-copy code { margin-top: 4px; font-size: 12px; color: var(--el-text-color-secondary); }
.plain-summary { color: var(--el-text-color-regular); }
.tag-summary { display: flex; min-width: 0; align-items: center; gap: 5px; }
.muted-value { font-size: 12px; color: var(--el-text-color-secondary); }
.editor-map { padding: 14px; border: 1px solid color-mix(in srgb, var(--el-color-primary) 30%, var(--el-bg-color-overlay)); margin-bottom: 20px; background: color-mix(in srgb, var(--el-color-primary) 10%, var(--el-bg-color-overlay)); border-radius: 9px; }
.editor-map-title { display: block; margin-bottom: 10px; font-size: 12px; font-weight: 600; color: var(--el-text-color-regular); }
.editor-tabs { min-height: 470px; }
.editor-tabs :deep(.el-tabs__header.is-left) { width: 132px; margin-right: 24px; }
.editor-tabs :deep(.el-tabs__item.is-left) { height: 46px; text-align: left; }
.editor-tabs :deep(.el-tabs__content) { min-width: 0; }
.section-heading { padding-bottom: 14px; border-bottom: 1px solid var(--el-border-color-lighter); margin: 2px 0 24px; }
.section-heading h3 { margin: 0; font-size: 17px; font-weight: 650; color: var(--el-text-color-primary); }
.section-heading p { margin: 7px 0 0; font-size: 13px; color: var(--el-text-color-secondary); line-height: 1.6; }
.choice-grid { display: grid; width: 100%; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.choice-grid :deep(.el-radio) { width: 100%; height: auto; min-height: 70px; padding: 13px 14px; margin: 0; white-space: normal; }
.choice-grid :deep(.el-radio__label) { display: block; min-width: 0; }
.choice-title, .choice-grid small { display: block; }
.choice-title { font-weight: 600; color: var(--el-text-color-primary); }
.choice-grid small { margin-top: 5px; font-size: 12px; color: var(--el-text-color-secondary); }
.option-stack { display: grid; width: 100%; grid-template-columns: 1fr; }
.option-stack :deep(.el-checkbox) { margin-right: 0; }
.option-stack > small { margin: -3px 0 10px 24px; font-size: 12px; color: var(--el-text-color-secondary); line-height: 1.5; }
.sectioned-form :deep(.el-input-number) { width: auto !important; flex: 1; }
.input-unit { margin-left: 8px; color: var(--el-text-color-secondary); flex: 0 0 auto; }
.option-code { float: right; margin-left: 18px; font-size: 12px; color: var(--el-text-color-secondary); }
@media (max-width: 768px) {
  .editor-map { display: none; }
  .editor-tabs :deep(.el-tabs__header.is-left) { float: none; width: 100%; margin: 0 0 18px; }
  .editor-tabs :deep(.el-tabs__nav-wrap.is-left) { padding: 0; }
  .editor-tabs :deep(.el-tabs__nav.is-left) { display: flex; overflow-x: auto; }
  .editor-tabs :deep(.el-tabs__item.is-left) { padding: 0 14px; flex: 0 0 auto; }
  .editor-tabs :deep(.el-tabs__active-bar.is-left) { display: none; }
  .sectioned-form :deep(.el-form-item) { display: block; }
  .sectioned-form :deep(.el-form-item__label) { width: auto !important; margin-bottom: 6px; }
  .sectioned-form :deep(.el-form-item__content) { margin-left: 0 !important; }
  .choice-grid { grid-template-columns: 1fr; }
}
</style>

<template>
  <div class="oauth-route-page">
    <!-- 应用 -->
    <page-frame
      section="接入管理"
      title="应用"
      description="管理哪些网站、移动端和后端服务可以使用统一登录或访问受保护服务。"
      filter-hint="按应用名称、运行形态或当前状态查找">
      <template #actions>
        <el-button
          type="primary"
          icon="Plus"
          v-hasPermi="['system:oauthClient:add']"
          @click="handleAdd">
          注册应用
        </el-button>
      </template>

      <template #filters>
        <!-- 表单与查询条件 -->
        <el-form
          ref="queryRef"
          :model="queryParams"
          v-show="showSearch"
          :inline="true">
          <el-form-item label="应用名称" prop="clientName">
            <el-input
              v-model="queryParams.clientName"
              style="width: 200px"
              clearable
              placeholder="输入应用名称"
              @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item label="运行形态" prop="clientType">
            <el-select
              v-model="queryParams.clientType"
              style="width: 200px"
              clearable
              placeholder="全部形态">
              <el-option label="后端服务" value="confidential" />
              <el-option label="网页或移动端" value="public" />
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
        <span class="result-count">已登记 <strong>{{ total }}</strong> 个应用</span>
        <right-toolbar v-model:showSearch="showSearch" @query-table="getList" />
      </template>

      <!-- 列表与表格数据 -->
      <el-table
        v-loading="loading"
        :data="rows"
        row-key="clientId">
        <el-table-column label="应用" min-width="250">
          <template #default="scope">
            <div class="entity-cell">
              <span class="entity-avatar">{{ (scope.row.clientName || '应').slice(0, 1) }}</span>
              <span class="entity-copy">
                <strong>{{ scope.row.clientName }}</strong>
                <code>{{ scope.row.clientId }}</code>
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="运行形态" width="130">
          <template #default="scope">
            <el-tag
              :type="scope.row.clientType === 'confidential' ? 'primary' : 'info'"
              effect="plain">
              {{ scope.row.clientType === 'confidential' ? '后端服务' : '网页/移动端' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="登录与调用方式" min-width="240">
          <template #default="scope">
            <span class="plain-summary">{{ grantTypeText(scope.row.grantTypes) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="可访问服务" min-width="200">
          <template #default="scope">
            <div class="tag-summary">
              <el-tag
                :key="item"
                v-for="item in (scope.row.resourceIds || []).slice(0, 2)"
                size="small"
                effect="plain">{{ item }}</el-tag>
              <span class="muted-value" v-if="!(scope.row.resourceIds || []).length">仅身份信息</span>
              <span class="muted-value" v-else-if="scope.row.resourceIds.length > 2">+{{ scope.row.resourceIds.length - 2 }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          label="状态"
          width="105"
          align="center">
          <template #default="scope">
            <el-tag :type="scope.row.status === '0' ? 'success' : 'info'" effect="light">
              {{ scope.row.status === '0' ? '使用中' : '已停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="最近更新" width="170">
          <template #default="scope">{{ parseTime(scope.row.updateTime) || '—' }}</template>
        </el-table-column>
        <el-table-column
          label="操作"
          fixed="right"
          width="180"
          align="center">
          <template #default="scope">
            <div class="table-actions">
              <el-button
                link
                type="primary"
                icon="Edit"
                v-hasPermi="['system:oauthClient:edit']"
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
                      v-if="scope.row.clientType === 'confidential'"
                      command="rotate"
                      icon="Key"
                      v-hasPermi="['system:oauthClient:rotateSecret']">
                      轮换应用密钥
                    </el-dropdown-item>
                    <el-dropdown-item
                      v-if="scope.row.status !== '0'"
                      command="enable"
                      icon="CircleCheck"
                      v-hasPermi="['system:oauthClient:edit']">
                      重新启用
                    </el-dropdown-item>
                    <el-dropdown-item
                      v-else
                      command="disable"
                      icon="CircleClose"
                      divided
                      v-hasPermi="['system:oauthClient:remove']">
                      停用应用
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="还没有符合条件的应用">
            <el-button
              type="primary"
              v-hasPermi="['system:oauthClient:add']"
              @click="handleAdd">注册第一个应用</el-button>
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
      class="oauth-editor-dialog"
      v-model="editorOpen"
      :title="form.clientId ? '编辑应用' : '注册应用'"
      width="min(960px, calc(100vw - 48px))"
      append-to-body
      destroy-on-close
      :close-on-click-modal="false">
      <div class="editor-map">
        <span class="editor-map-title">访问关系预览</span>
        <access-map
          :application="form.clientName"
          :type="form.clientType"
          :permissions="form.scopeCodes"
          :resources="form.resourceIds" />
      </div>

      <!-- 表单与查询条件 -->
      <el-form
        ref="formRef"
        class="sectioned-form"
        :model="form"
        :rules="rules"
        label-width="160px">
        <!-- 分页签内容 -->
        <el-tabs
          class="editor-tabs"
          v-model="activeEditorSection"
          tab-position="left">
          <el-tab-pane label="基本信息" name="basic">
            <div class="section-heading">
              <h3>这个应用是谁</h3>
              <p>名称用于后台识别，运行形态决定它是否能够安全保存应用密钥。</p>
            </div>
            <el-form-item prop="clientName">
              <template #label><field-label label="应用名称" help="便于管理员识别这个应用，不影响登录流程。" /></template>
              <el-input
                v-model="form.clientName"
                style="width: 100%"
                maxlength="100"
                show-word-limit />
            </el-form-item>
            <el-form-item prop="clientType">
              <template #label><field-label label="运行形态" help="网页或移动端无法安全保存密钥；后端服务可以在服务器中安全保存密钥。" /></template>
              <el-radio-group
                class="choice-grid"
                v-model="form.clientType"
                :disabled="Boolean(form.clientId)"
                @change="syncClientType">
                <el-radio value="confidential" border>
                  <span class="choice-title">后端服务</span>
                  <small>可以安全保存应用密钥</small>
                </el-radio>
                <el-radio value="public" border>
                  <span class="choice-title">网页或移动端</span>
                  <small>不能在终端中保存密钥</small>
                </el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item>
              <template #label><field-label label="备注" help="仅供管理员记录用途，不会发送给外部应用。" /></template>
              <el-input
                v-model="form.remark"
                style="width: 100%"
                type="textarea"
                :rows="3"
                maxlength="500"
                show-word-limit />
            </el-form-item>
          </el-tab-pane>

          <el-tab-pane label="登录方式" name="login">
            <div class="section-heading">
              <h3>应用怎样完成登录或调用</h3>
              <p>只选择应用实际需要的方式，减少不必要的访问能力。</p>
            </div>
            <el-form-item prop="grantTypes">
              <template #label><field-label
                                 label="允许的方式"
                                 help="网页或移动端通常使用用户登录；没有具体用户的后台任务使用服务间调用。" /></template>
              <el-checkbox-group class="option-stack" v-model="form.grantTypes">
                <el-checkbox value="authorization_code">用户登录</el-checkbox>
                <small>用户在统一认证中心输入账号后返回应用。</small>
                <el-checkbox
                  value="refresh_token"
                  :disabled="!form.grantTypes.includes('authorization_code')">保持登录</el-checkbox>
                <small>允许应用在用户离开后延长登录状态。</small>
                <el-checkbox value="client_credentials" :disabled="form.clientType === 'public'">服务间调用</el-checkbox>
                <small>后台服务以自身身份调用其他服务，不代表具体用户。</small>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item>
              <template #label><field-label
                                 label="登录安全"
                                 help="系统自动启用登录安全保护；其余选项控制是否展示用户确认和是否信任该应用。" /></template>
              <div class="option-stack">
                <el-checkbox v-model="form.requirePkce" disabled>登录安全保护（系统自动开启）</el-checkbox>
                <el-checkbox v-model="form.requireConsent">登录时让用户确认权限</el-checkbox>
                <el-checkbox v-model="form.trustedClient">标记为受信任应用</el-checkbox>
              </div>
            </el-form-item>
          </el-tab-pane>

          <el-tab-pane label="权限与服务" name="access">
            <div class="section-heading">
              <h3>应用能够申请什么</h3>
              <p>从已经启用的权限和服务中选择，避免保存后才发现标识不存在。</p>
            </div>
            <el-form-item prop="scopeCodes">
              <template #label><field-label label="可申请权限" help="应用登录或访问服务时，只能申请这里列出的权限。" /></template>
              <el-select
                v-model="form.scopeCodes"
                style="width: 100%"
                multiple
                filterable
                placeholder="选择应用可申请的权限">
                <el-option
                  :key="item.scopeCode"
                  v-for="item in scopeOptions"
                  :label="item.scopeName"
                  :value="item.scopeCode">
                  <span>{{ item.scopeName }}</span><code class="option-code">{{ item.scopeCode }}</code>
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item v-if="form.scopeCodes.includes('roles')" prop="allowedRoleKeys">
              <template #label><field-label label="可公开角色" help="只公开用户已拥有且列在此处的角色。留空时不公开任何角色。" /></template>
              <el-select
                v-model="form.allowedRoleKeys"
                style="width: 100%"
                multiple
                filterable
                allow-create
                default-first-option
                placeholder="输入允许向此应用公开的角色标识" />
            </el-form-item>
            <el-form-item>
              <template #label><field-label label="免重复确认" help="这些权限可以减少用户重复确认，必须属于上面的可申请权限。" /></template>
              <el-select
                v-model="form.preAuthorizedScopeCodes"
                style="width: 100%"
                multiple
                filterable
                placeholder="从已选权限中选择">
                <el-option
                  :key="item.scopeCode"
                  v-for="item in selectedScopeOptions"
                  :label="item.scopeName"
                  :value="item.scopeCode">
                  <span>{{ item.scopeName }}</span><code class="option-code">{{ item.scopeCode }}</code>
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item>
              <template #label><field-label label="可访问服务" help="填写服务与权限页面中已创建服务的标识，不是网址。" /></template>
              <el-select
                v-model="form.resourceIds"
                style="width: 100%"
                multiple
                filterable
                placeholder="选择应用可访问的服务">
                <el-option
                  :key="item.resourceId"
                  v-for="item in resourceOptions"
                  :label="item.resourceName"
                  :value="item.resourceId">
                  <span>{{ item.resourceName }}</span><code class="option-code">{{ item.resourceId }}</code>
                </el-option>
              </el-select>
            </el-form-item>
          </el-tab-pane>

          <el-tab-pane label="回调地址" name="uri">
            <div class="section-heading">
              <h3>登录完成后可以去哪里</h3>
              <p>每个地址单独填写并校验。正式环境应使用 HTTPS 完整地址。</p>
            </div>
            <el-form-item prop="redirectUris">
              <template #label><field-label label="登录返回地址" help="用户完成登录后，系统只会跳转到这里登记的地址。" /></template>
              <string-list-input
                v-model="form.redirectUris"
                placeholder="https://portal.example.com/callback"
                add-text="添加登录返回地址" />
            </el-form-item>
            <el-form-item prop="postLogoutRedirectUris">
              <template #label><field-label label="退出返回地址" help="用户退出登录后可以返回的地址。" /></template>
              <string-list-input
                v-model="form.postLogoutRedirectUris"
                placeholder="https://portal.example.com/signed-out"
                add-text="添加退出返回地址" />
            </el-form-item>
            <el-form-item prop="backchannelLogoutUris">
              <template #label><field-label label="后台退出通知" help="应用需要接收后台退出通知时填写，可以留空。" /></template>
              <string-list-input
                v-model="form.backchannelLogoutUris"
                placeholder="https://portal.example.com/backchannel-logout"
                add-text="添加后台通知地址" />
            </el-form-item>
            <el-form-item prop="corsOrigins">
              <template #label><field-label label="允许的网页来源" help="允许哪些网页从浏览器直接发起调用，只填写协议、域名和端口。" /></template>
              <string-list-input
                v-model="form.corsOrigins"
                placeholder="https://portal.example.com"
                add-text="添加网页来源" />
            </el-form-item>
          </el-tab-pane>

          <el-tab-pane label="有效时长" name="duration">
            <div class="section-heading">
              <h3>登录凭据可以使用多久</h3>
              <p>留空时使用平台默认值。只有确有业务需要时才延长有效时间。</p>
            </div>
            <el-row :gutter="18">
              <el-col :xs="24" :sm="12">
                <el-form-item>
                  <template #label><field-label label="访问凭据" help="应用访问服务时使用的短期凭据有效多久。" /></template>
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
                  <template #label><field-label label="闲置后失效" help="保持登录凭据连续多久未使用后自动失效。" /></template>
                  <el-input-number
                    v-model="form.refreshTokenIdleSeconds"
                    style="width: 100%"
                    :min="1"
                    placeholder="平台默认"
                    controls-position="right" />
                  <span class="input-unit">秒</span>
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12">
                <el-form-item>
                  <template #label><field-label label="最长有效时间" help="保持登录凭据从签发起最多可以存在多久。" /></template>
                  <el-input-number
                    v-model="form.refreshTokenAbsoluteSeconds"
                    style="width: 100%"
                    :min="1"
                    placeholder="平台默认"
                    controls-position="right" />
                  <span class="input-unit">秒</span>
                </el-form-item>
              </el-col>
            </el-row>
          </el-tab-pane>
        </el-tabs>
      </el-form>
      <template #footer>
        <el-button @click="editorOpen = false">取消</el-button>
        <el-button
          type="primary"
          :loading="submitting"
          @click="submit">保存应用</el-button>
      </template>
    </el-dialog>

    <secret-dialog v-model="secretOpen" :secret="secret" />
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：页面 / 系统管理 / OAuth / 客户端 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Boolean} loading             - 加载状态
 * @data {Boolean} submitting          - 提交中
 * @data {Boolean} showSearch          - 显示搜索
 * @data {Boolean} editorOpen          - 编辑器打开状态
 * @data {String}  activeEditorSection - 激活编辑器Section
 * @data {Boolean} secretOpen          - 密钥打开状态
 * @data {Array}   rows                - 列表行
 * @data {Array}   scopeOptions        - 范围选项
 * @data {Array}   resourceOptions     - 资源选项
 * @data {Number}  total               - 总数
 * @data {Object}  secret              - 密钥
 * @data {Object}  queryParams         - 查询参数
 * @data {unknown} form                - 表单
 * @data {Object}  rules               - 规则
 *
 * 事件说明：
 * @event emptyForm         - 创建客户端表单默认值
 * @event registeredUriRule - 生成注册地址的表单校验规则
 * @event resetForm         - 重置客户端表单
 * @event syncClientType    - 同步客户端类型对应的认证方式和授权类型
 * @event loadAccessOptions - 加载可选权限和资源
 * @event toEditor          - 将客户端详情转换为编辑表单
 * @event payload           - 构造客户端保存请求
 * @event getList           - 查询客户端列表
 * @event handleQuery       - 搜索按钮操作
 * @event resetQuery        - 重置按钮操作
 * @event handleAdd         - 新增按钮操作
 * @event handleUpdate      - 修改按钮操作
 * @event grantTypeText     - 获取授权类型名称
 * @event handleRowCommand  - 处理客户端行操作
 * @event submit            - 校验并保存客户端配置
 * @event changeStatus      - 修改客户端状态
 * @event handleDelete      - 删除按钮操作
 * @event rotateSecret      - 轮换客户端密钥并显示一次性明文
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
  addOAuthClient,
  changeOAuthClientStatus,
  deleteOAuthClients,
  getOAuthClient,
  listOAuthClients,
  rotateOAuthClientSecret,
  updateOAuthClient,
} from '@/api/system/oauthClient'
import { listOAuthResources, listOAuthScopes } from '@/api/system/oauthResource'
import { splitRegisteredUris, validateRegisteredUriList } from '@/utils/oauthUri'
import AccessMap from '@/components/OAuthWorkspace/AccessMap.vue'
import FieldLabel from '@/components/OAuthWorkspace/FieldLabel.vue'
import PageFrame from '@/components/OAuthWorkspace/PageFrame.vue'
import StringListInput from '@/components/OAuthWorkspace/StringListInput.vue'
import SecretDialog from './secret.vue'
export default
{
  name: 'OAuthClient',
  components:
  {
    AccessMap,
    FieldLabel,
    PageFrame,
    StringListInput,
    SecretDialog,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.loading = false
    componentData.submitting = false
    componentData.showSearch = true
    componentData.editorOpen = false
    componentData.activeEditorSection = 'basic'
    componentData.secretOpen = false
    componentData.rows = []
    componentData.scopeOptions = []
    componentData.resourceOptions = []
    componentData.total = 0
    componentData.secret = {}
    componentData.queryParams = {
      pageNum: 1,
      pageSize: 10,
      clientName: undefined,
      clientType: undefined,
      status: undefined,
    }
    componentData.form = this.emptyForm()
    componentData.rules = markRaw({
      clientName: [
        {
          required: true,
          message: '请输入应用名称',
          trigger: 'blur',
        },
      ],
      clientType: [
        {
          required: true,
          message: '请选择应用类型',
          trigger: 'change',
        },
      ],
      grantTypes: [
        {
          required: true,
          type: 'array',
          min: 1,
          message: '至少选择一种登录或调用方式',
          trigger: 'change',
        },
      ],
      scopeCodes: [
        {
          required: true,
          type: 'array',
          min: 1,
          message: '至少添加一项可申请权限',
          trigger: 'change',
        },
      ],
      redirectUris: [
        this.registeredUriRule('redirect', () =>
          componentData.form.grantTypes.includes('authorization_code')
        ),
      ],
      postLogoutRedirectUris: [this.registeredUriRule('post_logout')],
      backchannelLogoutUris: [this.registeredUriRule('backchannel_logout')],
      corsOrigins: [this.registeredUriRule('cors_origin')],
    })
    return componentData
  },
  computed:
  {
    /**
     * 选中范围选项
     * @returns {Array} 处理后得到的列表
     */
    selectedScopeOptions()
    {
      const known = new Map(this.scopeOptions.map((item) => [item.scopeCode, item]))
      return this.form.scopeCodes.map(
        (code) =>
          known.get(code) || {
            scopeCode: code,
            scopeName: code,
          }
      )
    },
    /**
     * 提供 secretOpen 的监听值
     * @returns {Boolean} 是否满足对应条件
     */
    watchSource1()
    {
      return this.secretOpen
    },
    /**
     * 提供 [...form.grantTypes] 的监听值
     * @returns {Array} 处理后得到的列表
     */
    watchSource2()
    {
      return [...this.form.grantTypes]
    },
    /**
     * 提供 [...form.scopeCodes] 的监听值
     * @returns {Array} 处理后得到的列表
     */
    watchSource3()
    {
      return [...this.form.scopeCodes]
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 secretOpen 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return ((visible) =>
        {
          if (!visible)
          {
            this.secret = {}
          }
        })(newValue, oldValue, onCleanup)
      },
    },
    watchSource2:
    {
      /**
       * 响应 [...form.grantTypes] 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return ((grantTypes) =>
        {
          if (!grantTypes.includes('authorization_code') && grantTypes.includes('refresh_token'))
          {
            this.form.grantTypes = grantTypes.filter((item) => item !== 'refresh_token')
          }
        })(newValue, oldValue, onCleanup)
      },
    },
    watchSource3:
    {
      /**
       * 响应 [...form.scopeCodes] 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return ((scopeCodes) =>
        {
          const allowed = new Set(scopeCodes)
          this.form.preAuthorizedScopeCodes = this.form.preAuthorizedScopeCodes.filter((code) =>
            allowed.has(code)
          )
        })(newValue, oldValue, onCleanup)
      },
    },
  },
  /**
   * 初始化组件业务
   */
  created()
  {
    Promise.all([this.getList(), this.loadAccessOptions().catch(() =>
    {
    })])
  },
  methods:
  {
    /**
     * 创建客户端表单默认值
     * @returns {Object} 处理后得到的对象
     */
    emptyForm()
    {
      return {
        clientId: undefined,
        clientName: '',
        clientType: 'confidential',
        tokenEndpointAuthMethod: 'client_secret_basic',
        grantTypes: ['authorization_code', 'refresh_token'],
        responseTypes: ['code'],
        requirePkce: true,
        requireConsent: true,
        trustedClient: false,
        scopeCodes: ['openid'],
        allowedRoleKeys: [],
        preAuthorizedScopeCodes: [],
        resourceIds: [],
        redirectUris: [],
        postLogoutRedirectUris: [],
        backchannelLogoutUris: [],
        corsOrigins: [],
        accessTokenTtlSeconds: null,
        refreshTokenIdleSeconds: null,
        refreshTokenAbsoluteSeconds: null,
        logoUri: null,
        policyUri: null,
        tosUri: null,
        remark: '',
      }
    },
    /**
     * 生成注册地址的表单校验规则
     * @param {String} uriType - 地址类型
     * @param {Boolean} required - 必填
     * @returns {Object} 处理后得到的对象
     */
    registeredUriRule(uriType, required = false)
    {
      return {
        trigger: 'blur',
        /**
         * 校验器
         * @param {Object} _rule - 规则
         * @param {unknown} value - 值
         * @param {Function} callback - 回调
         */
        validator: (_rule, value, callback) =>
        {
          try
          {
            validateRegisteredUriList(
              (value || []).join('\n'),
              uriType,
              typeof required === 'function' ? required() : required
            )
            callback()
          }
          catch (error)
          {
            callback(error)
          }
        },
      }
    },
    /**
     * 重置客户端表单
     */
    resetForm()
    {
      Object.assign(this.form, this.emptyForm())
      this.activeEditorSection = 'basic'
      resetFormFields.call(this, 'formRef')
    },
    /**
     * 同步客户端类型对应的认证方式和授权类型
     */
    syncClientType()
    {
      this.form.tokenEndpointAuthMethod =
        this.form.clientType === 'public' ? 'none' : 'client_secret_basic'
      if (this.form.clientType === 'public')
      {
        this.form.grantTypes = this.form.grantTypes.filter((item) => item !== 'client_credentials')
      }
    },
    /**
     * 加载可选权限和资源
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async loadAccessOptions()
    {
      const [scopes, resources] = await Promise.all([
        listOAuthScopes({
          pageNum: 1,
          pageSize: 200,
          status: '0',
        }),
        listOAuthResources({
          pageNum: 1,
          pageSize: 200,
          status: '0',
        }),
      ])
      this.scopeOptions = scopes.rows || []
      this.resourceOptions = resources.rows || []
    },
    /**
     * 将客户端详情转换为编辑表单
     * @param {unknown} data - 数据
     * @returns {Object} 处理后得到的对象
     */
    toEditor(data)
    {
      return {
        ...this.emptyForm(),
        ...data,
        scopeCodes: [...(data.scopeCodes || [])],
        allowedRoleKeys: [...(data.allowedRoleKeys || [])],
        preAuthorizedScopeCodes: [...(data.preAuthorizedScopeCodes || [])],
        resourceIds: [...(data.resourceIds || [])],
        redirectUris: [...(data.redirectUris || [])],
        postLogoutRedirectUris: [...(data.postLogoutRedirectUris || [])],
        backchannelLogoutUris: [...(data.backchannelLogoutUris || [])],
        corsOrigins: [...(data.corsOrigins || [])],
      }
    },
    /**
     * 构造客户端保存请求
     * @returns {Object} 处理后得到的对象
     */
    payload()
    {
      const values = {
        clientId: this.form.clientId,
        clientName: this.form.clientName,
        clientType: this.form.clientType,
        tokenEndpointAuthMethod: this.form.tokenEndpointAuthMethod,
        grantTypes: [...this.form.grantTypes],
        responseTypes: this.form.grantTypes.includes('authorization_code') ? ['code'] : [],
        requirePkce: this.form.requirePkce,
        requireConsent: this.form.requireConsent,
        trustedClient: this.form.trustedClient,
        scopeCodes: [...this.form.scopeCodes],
        allowedRoleKeys: [...this.form.allowedRoleKeys],
        preAuthorizedScopeCodes: [...this.form.preAuthorizedScopeCodes],
        resourceIds: [...this.form.resourceIds],
        redirectUris: splitRegisteredUris(this.form.redirectUris.join('\n')),
        postLogoutRedirectUris: splitRegisteredUris(this.form.postLogoutRedirectUris.join('\n')),
        backchannelLogoutUris: splitRegisteredUris(this.form.backchannelLogoutUris.join('\n')),
        corsOrigins: splitRegisteredUris(this.form.corsOrigins.join('\n')),
        accessTokenTtlSeconds: this.form.accessTokenTtlSeconds,
        refreshTokenIdleSeconds: this.form.refreshTokenIdleSeconds,
        refreshTokenAbsoluteSeconds: this.form.refreshTokenAbsoluteSeconds,
        logoUri: this.form.logoUri,
        policyUri: this.form.policyUri,
        tosUri: this.form.tosUri,
        remark: this.form.remark,
      }
      if (!values.clientId)
      {
        delete values.clientId
      }
      return values
    },
    /**
     * 查询客户端列表
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async getList()
    {
      this.loading = true
      try
      {
        const response = await listOAuthClients(this.queryParams)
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
      resetFormFields.call(this, 'queryRef')
      this.handleQuery()
    },
    /**
     * 新增按钮操作
     */
    handleAdd()
    {
      this.resetForm()
      this.loadAccessOptions().catch(() =>
      {
      })
      this.editorOpen = true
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
        getOAuthClient(row.clientId),
        this.loadAccessOptions().catch(() =>
        {
        }),
      ])
      Object.assign(this.form, this.toEditor(response.data))
      this.editorOpen = true
    },
    /**
     * 获取授权类型名称
     * @param {Array} types - Types
     * @returns {unknown} 当前处理结果
     */
    grantTypeText(types = [])
    {
      const labels = {
        authorization_code: '用户登录',
        refresh_token: '保持登录',
        client_credentials: '服务间调用',
      }
      return types.map((item) => labels[item] || item).join(' · ') || '尚未配置'
    },
    /**
     * 处理客户端行操作
     * @param {unknown} command - 命令
     * @param {Object} row - 行
     * @returns {unknown} 当前处理结果
     */
    handleRowCommand(command, row)
    {
      if (command === 'rotate')
      {
        return this.rotateSecret(row)
      }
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
     * 校验并保存客户端配置
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async submit()
    {
      try
      {
        await this.$refs.formRef.validate()
      }
      catch (fields)
      {
        const firstField = Object.keys(fields || {})[0]
        const sectionByField = {
          clientName: 'basic',
          clientType: 'basic',
          grantTypes: 'login',
          scopeCodes: 'access',
          redirectUris: 'uri',
          postLogoutRedirectUris: 'uri',
          backchannelLogoutUris: 'uri',
          corsOrigins: 'uri',
        }
        this.activeEditorSection = sectionByField[firstField] || this.activeEditorSection
        return
      }
      this.submitting = true
      try
      {
        const action = this.form.clientId ? updateOAuthClient : addOAuthClient
        await action(this.payload())
        this.$modal.msgSuccess('应用配置已保存')
        this.editorOpen = false
        await this.getList()
      }
      finally
      {
        this.submitting = false
      }
    },
    /**
     * 修改客户端状态
     * @param {Object} row - 行
     * @param {unknown} status - 状态
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async changeStatus(row, status)
    {
      const verb = status === '0' ? '启用' : '停用'
      try
      {
        await this.$modal.confirm(`${verb}应用“${row.clientName}”？`)
        await changeOAuthClientStatus({
          clientId: row.clientId,
          status,
        })
        this.$modal.msgSuccess(`${verb}成功`)
        await this.getList()
      }
      catch
      {
        // 用户取消或请求失败时刷新事实状态，避免保留乐观 UI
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
      await this.$modal.confirm(
        `停用“${row.clientName}”将同时撤销该应用的授权与刷新凭据，是否继续？`
      )
      await deleteOAuthClients(row.clientId)
      this.$modal.msgSuccess('应用已停用')
      await this.getList()
    },
    /**
     * 轮换客户端密钥并显示一次性明文
     * @param {Object} row - 行
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async rotateSecret(row)
    {
      await this.$modal.confirm(`为“${row.clientName}”生成新密钥？旧密钥将进入有界退役窗口。`)
      const response = await rotateOAuthClientSecret(row.clientId)
      this.secret = response.data
      this.secretOpen = true
      await this.getList()
    },
  },
}
</script>
