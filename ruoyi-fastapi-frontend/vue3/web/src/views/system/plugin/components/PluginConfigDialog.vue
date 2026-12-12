<style lang="scss" scoped>
.config-help { width: 100%; margin-top: 4px; font-size: 12px; color: var(--el-text-color-regular); line-height: 18px; }
.config-help-text { display: block; }
.config-inline-actions { width: 100%; margin-top: 4px; line-height: 20px; }
.config-meta-list { display: flex; margin-top: 6px; flex-wrap: wrap; gap: 6px; }
.plugin-config-control { width: 320px; max-width: 100%; }
.plugin-config-control :deep(.el-input__wrapper) { width: 100%; }
.plugin-config-item { margin-bottom: 18px; }
.plugin-config-section + .plugin-config-section { margin-top: 6px; }
.plugin-config-section-title { padding-left: 120px; margin: 0 0 10px; font-size: 13px; font-weight: 600; color: var(--el-text-color-regular); }
@media (max-width: 600px) {
  .plugin-config-form :deep(.el-form-item) { display: block; }
  .plugin-config-form :deep(.el-form-item__label) { width: auto !important; justify-content: flex-start; }
  .plugin-config-form :deep(.el-form-item__content) { margin-left: 0 !important; }
  .plugin-config-section-title { padding-left: 0; }
}
</style>

<template>
  <!-- 弹窗与表单操作 -->
  <el-dialog
    :title="title"
    :model-value="modelValue"
    width="min(720px, calc(100vw - 32px))"
    append-to-body
    @update:model-value="$emit('update:modelValue', $event)">
    <plugin-config-status
      v-if="modelValuePluginIdVisible"
      :plugin-id="pluginId"
      :refresh-key="refreshKey" />
    <!-- 表单与查询条件 -->
    <el-form
      ref="configRef"
      class="plugin-config-form"
      :model="configForm"
      label-width="120px">
      <el-empty v-if="!items.length" description="暂无插件配置" />
      <div
        class="plugin-config-section"
        :key="group.name"
        v-for="group in configGroups">
        <div class="plugin-config-section-title" v-if="getPluginConfigSectionTitleVisible(group)">
          {{ formatConfigGroupLabel(group.name) }}
        </div>
        <el-form-item
          class="plugin-config-item"
          :key="item.key"
          v-for="item in group.items"
          :label="item.label || item.key"
          :prop="'values.' + item.key"
          :rules="getConfigItemRules(item)">
          <el-switch v-model="configForm.values[item.key]" v-if="item.type === 'boolean'" />
          <el-input-number
            class="plugin-config-control"
            v-model="configForm.values[item.key]"
            v-else-if="item.type === 'number'"
            :min="item.min ?? undefined"
            :max="item.max ?? undefined"
            :placeholder="getConfigInputPlaceholder(item)" />
          <el-select
            class="plugin-config-control"
            v-model="configForm.values[item.key]"
            v-else-if="item.type === 'select'"
            :placeholder="getConfigInputPlaceholder(item)">
            <el-option
              :key="String(option.value)"
              v-for="option in item.options || []"
              :label="option.label"
              :value="option.value" />
          </el-select>
          <template v-else-if="getItemVisible(item)">
            <el-input
              class="plugin-config-control"
              v-model="configForm.values[item.key]"
              type="textarea"
              :rows="4"
              :placeholder="getConfigInputPlaceholder(item)" />
            <div class="config-inline-actions" v-if="item.type === 'json'">
              <el-button
                link
                type="primary"
                icon="MagicStick"
                @click="formatConfigJsonValue(item)">格式化 JSON</el-button>
            </div>
          </template>
          <el-input
            class="plugin-config-control"
            v-model="configForm.values[item.key]"
            v-else
            :type="isSecretConfigItem(item) ? 'password' : 'text'"
            :show-password="isSecretConfigItem(item)"
            :placeholder="getConfigInputPlaceholder(item)" />
          <div class="config-help">
            <span class="config-help-text" v-if="item.description">{{ item.description }}</span>
            <div class="config-meta-list" v-if="hasConfigMeta(item)">
              <el-tag
                size="small"
                type="info"
                effect="plain">{{ item.key }}</el-tag>
              <el-tag
                v-if="item.required"
                size="small"
                type="warning"
                effect="plain">必填</el-tag>
              <el-tag
                v-if="item.secret"
                size="small"
                type="warning"
                effect="plain">敏感</el-tag>
              <el-tag
                v-if="formatConfigDefaultValue(item) !== '-'"
                size="small"
                type="info"
                effect="plain">默认 {{ formatConfigDefaultValue(item) }}</el-tag>
              <el-tag
                v-if="formatConfigConstraint(item) !== '-'"
                size="small"
                type="info"
                effect="plain">{{ formatConfigConstraint(item) }}</el-tag>
            </div>
          </div>
        </el-form-item>
      </div>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button
          type="primary"
          :disabled="!items.length"
          :loading="loading"
          v-hasPermi="['system:plugin:edit']"
          @click="submit">保 存</el-button>
        <el-button @click="$emit('update:modelValue', false)">关 闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
/**
 * 组件名称：PluginConfigDialog
 * 功能说明：页面 / 系统管理 / 插件 / 组件 / 插件配置对话框组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {String}   pluginId                 - 插件标识
 * @prop {Number}   refreshKey               - 刷新键
 * @prop {Boolean}  modelValue               - 模型值
 * @prop {String}   title                    - 标题
 * @prop {Array}    items                    - 项集合
 * @prop {Boolean}  loading                  - 加载状态
 * @prop {Function} formatConfigDefaultValue - 格式化配置默认值
 * @prop {Function} formatConfigConstraint   - 格式化配置约束
 *
 * 变量说明：
 * @data {Object} configForm - 配置表单
 *
 * 事件说明：
 * @event submit                             - 提交
 * @event normalizeConfigValueForForm        - 规范化配置值用于表单
 * @event buildConfigSubmitValues            - 构建配置提交值集合
 * @event getConfigItemRules                 - 获取配置项规则
 * @event isSecretConfigItem                 - 判断密钥配置项
 * @event buildNumberConfigValidator         - 构建编号配置校验器
 * @event buildPatternConfigValidator        - 构建匹配模式配置校验器
 * @event validateJsonConfig                 - 校验JSON配置
 * @event formatConfigJsonValue              - 格式化配置JSON值
 * @event getConfigInputPlaceholder          - 获取配置输入占位提示
 * @event hasConfigMeta                      - 判断配置Meta
 * @event formatConfigGroupLabel             - 格式化配置分组标签
 * @event getPluginConfigSectionTitleVisible - 计算plugin-配置-section-title的显示条件
 * @event getItemVisible                     - 计算模板的显示条件
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { reactive } from 'vue'
import { ElMessage } from 'element-plus'
import PluginConfigStatus from './PluginConfigStatus.vue'
export default
{
  name: 'PluginConfigDialog',
  emits: ['update:modelValue', 'submit'],
  components:
  {
    PluginConfigStatus,
  },
  props:
  {
    pluginId: { type: String, default: '' },
    refreshKey: { type: Number, default: 0 },
    modelValue: { type: Boolean, default: false },
    title: { type: String, default: '插件配置' },
    /**
     * 默认
     * @returns {Array} 处理后得到的列表
     */
    items: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
    formatConfigDefaultValue: { type: Function, required: true },
    formatConfigConstraint: { type: Function, required: true },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.configForm = {
      values: {},
    }
    return componentData
  },
  computed:
  {
    /**
     * 配置Groups
     * @returns {unknown} 当前处理结果
     */
    configGroups()
    {
      const groups = new Map()
      const sortedItems = [...this.$props.items].sort((left, right) =>
      {
        const leftGroup = left.group || 'default'
        const rightGroup = right.group || 'default'
        if (leftGroup !== rightGroup)
        {
          return leftGroup.localeCompare(rightGroup)
        }
        const leftOrder = Number(left.order || 0)
        const rightOrder = Number(right.order || 0)
        if (leftOrder !== rightOrder)
        {
          return leftOrder - rightOrder
        }
        return String(left.key || '').localeCompare(String(right.key || ''))
      })
      sortedItems.forEach((item) =>
      {
        const groupName = item.group || 'default'
        if (!groups.has(groupName))
        {
          groups.set(groupName, [])
        }
        groups.get(groupName).push(item)
      })
      return Array.from(groups, ([name, items]) => ({
        name,
        items,
      }))
    },
    /**
     * 提供 $props.items 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource1()
    {
      return this.$props.items
    },
    /**
     * 计算plugin-配置-状态的显示条件
     * @returns {unknown} 模板绑定结果
     */
    modelValuePluginIdVisible()
    {
      return this.modelValue && this.pluginId
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 $props.items 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return ((items) =>
        {
          this.configForm.values = {}
          items.forEach((item) =>
          {
            this.configForm.values[item.key] = this.normalizeConfigValueForForm(item)
          })
        })(newValue, oldValue, onCleanup)
      },
      immediate: true,
    },
  },
  methods:
  {
    /**
     * 提交
     */
    submit()
    {
      this.$refs.configRef?.validate((valid) =>
      {
        if (!valid)
        {
          return
        }
        let values
        try
        {
          values = this.buildConfigSubmitValues()
        }
        catch (error)
        {
          ElMessage.error(error.message || '配置格式不正确')
          return
        }
        this.$emit('submit', values)
      })
    },
    /**
     * 规范化配置值用于表单
     * @param {unknown} item - 项
     * @returns {unknown} 当前处理结果
     */
    normalizeConfigValueForForm(item)
    {
      if (item.type !== 'json')
      {
        return item.value
      }
      if (item.value === null || item.value === undefined || item.value === '')
      {
        return ''
      }
      if (typeof item.value === 'string')
      {
        return item.value
      }
      return JSON.stringify(item.value, null, 2)
    },
    /**
     * 构建配置提交值集合
     * @returns {unknown} 当前处理结果
     */
    buildConfigSubmitValues()
    {
      return this.$props.items.reduce((values, item) =>
      {
        const value = this.configForm.values[item.key]
        if (item.type === 'json' && typeof value === 'string' && value.trim())
        {
          try
          {
            values[item.key] = JSON.parse(value)
          }
          catch
          {
            throw new Error(`${item.label || item.key} 不是合法 JSON`)
          }
          return values
        }
        values[item.key] = value
        return values
      }, {})
    },
    /**
     * 获取配置项规则
     * @param {unknown} item - 项
     * @returns {Array} 处理后得到的列表
     */
    getConfigItemRules(item)
    {
      const rules = []
      if (item.required)
      {
        rules.push({
          required: true,
          message: '不能为空',
          trigger: item.type === 'select' ? 'change' : 'blur',
        })
      }
      if (item.type === 'number')
      {
        rules.push({
          validator: this.buildNumberConfigValidator(item),
          trigger: 'change',
        })
      }
      if (item.pattern && ['string', 'textarea', 'password'].includes(item.type))
      {
        rules.push({
          validator: this.buildPatternConfigValidator(item),
          trigger: 'blur',
        })
      }
      if (item.type === 'json')
      {
        rules.push({
          validator: this.validateJsonConfig,
          trigger: 'blur',
        })
      }
      return rules
    },
    /**
     * 判断密钥配置项
     * @param {unknown} item - 项
     * @returns {unknown} 当前处理结果
     */
    isSecretConfigItem(item)
    {
      return item.type === 'password' || item.secret
    },
    /**
     * 构建编号配置校验器
     * @param {unknown} item - 项
     * @returns {Function} 当前处理结果
     */
    buildNumberConfigValidator(item)
    {
      return (_rule, value, callback) =>
      {
        if (value === undefined || value === null || value === '')
        {
          callback()
          return
        }
        const numberValue = Number(value)
        if (Number.isNaN(numberValue))
        {
          callback(new Error('请输入数字'))
          return
        }
        if (item.min !== undefined && item.min !== null && numberValue < Number(item.min))
        {
          callback(new Error(`不能小于 ${item.min}`))
          return
        }
        if (item.max !== undefined && item.max !== null && numberValue > Number(item.max))
        {
          callback(new Error(`不能大于 ${item.max}`))
          return
        }
        callback()
      }
    },
    /**
     * 构建匹配模式配置校验器
     * @param {unknown} item - 项
     * @returns {Function} 当前处理结果
     */
    buildPatternConfigValidator(item)
    {
      return (_rule, value, callback) =>
      {
        if (value === undefined || value === null || value === '')
        {
          callback()
          return
        }
        try
        {
          if (!new RegExp(item.pattern).test(String(value)))
          {
            callback(new Error('格式不符合要求'))
            return
          }
        }
        catch
        {
          callback(new Error('配置正则表达式无效'))
          return
        }
        callback()
      }
    },
    /**
     * 校验JSON配置
     * @param {Object} _rule - 规则
     * @param {unknown} value - 值
     * @param {Function} callback - 回调
     */
    validateJsonConfig(_rule, value, callback)
    {
      if (value === undefined || value === null || value === '')
      {
        callback()
        return
      }
      try
      {
        JSON.parse(value)
        callback()
      }
      catch
      {
        callback(new Error('请输入合法 JSON'))
      }
    },
    /**
     * 格式化配置JSON值
     * @param {unknown} item - 项
     */
    formatConfigJsonValue(item)
    {
      const value = this.configForm.values[item.key]
      if (value === undefined || value === null || value === '')
      {
        return
      }
      try
      {
        this.configForm.values[item.key] = JSON.stringify(
          typeof value === 'string' ? JSON.parse(value) : value,
          null,
          2
        )
      }
      catch
      {
        ElMessage.error(`${item.label || item.key} 不是合法 JSON`)
      }
    },
    /**
     * 获取配置输入占位提示
     * @param {unknown} item - 项
     * @returns {unknown} 当前处理结果
     */
    getConfigInputPlaceholder(item)
    {
      return item.placeholder || item.description || ''
    },
    /**
     * 判断配置Meta
     * @param {unknown} item - 项
     * @returns {Boolean} 是否满足对应条件
     */
    hasConfigMeta(item)
    {
      return Boolean(
        item.key ||
          item.required ||
          item.secret ||
          this.$props.formatConfigDefaultValue(item) !== '-' ||
          this.$props.formatConfigConstraint(item) !== '-'
      )
    },
    /**
     * 格式化配置分组标签
     * @param {unknown} groupName - 分组名称
     * @returns {unknown} 当前处理结果
     */
    formatConfigGroupLabel(groupName)
    {
      const groupMap = {
        default: '基础配置',
        model: '模型配置',
        security: '安全配置',
        advanced: '高级配置',
      }
      return groupMap[groupName] || groupName
    },
    /**
     * 计算plugin-配置-section-title的显示条件
     * @param {unknown} group - 模板作用域中的分组
     * @returns {unknown} 模板绑定结果
     */
    getPluginConfigSectionTitleVisible(group)
    {
      return this.configGroups.length > 1 || group.name !== 'default'
    },
    /**
     * 计算模板的显示条件
     * @param {unknown} item - 模板作用域中的项目
     * @returns {unknown} 模板绑定结果
     */
    getItemVisible(item)
    {
      return item.type === 'textarea' || item.type === 'json'
    },
  },
}
</script>
