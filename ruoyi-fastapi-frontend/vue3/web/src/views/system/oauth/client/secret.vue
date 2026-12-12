<style lang="scss" scoped>
@media (max-width: 640px) {
  .secret-form :deep(.el-form-item) { display: block; }
  .secret-form :deep(.el-form-item__label) { width: auto !important; margin-bottom: 6px; }
  .secret-form :deep(.el-form-item__content) { margin-left: 0 !important; }
}
</style>

<template>
  <el-dialog
    v-model="visible"
    title="保存应用密钥"
    width="min(680px, calc(100vw - 48px))"
    append-to-body
    :close-on-click-modal="false">
    <el-form class="secret-form" label-width="160px">
      <el-form-item>
        <template #label><field-label label="应用编号" help="系统生成的应用编号，复制后用于配置外部应用。" /></template>
        <el-input :model-value="secret.clientId" readonly />
      </el-form-item>
      <el-form-item>
        <template #label><field-label label="应用密钥" help="应用密钥相当于应用密码，只显示这一次；请复制后保存在安全的密钥管理系统中。" /></template>
        <el-input :model-value="secret.clientSecret" readonly>
          <template #append>
            <el-button icon="CopyDocument" @click="copySecret">复制</el-button>
          </template>
        </el-input>
      </el-form-item>
    </el-form>
    <el-checkbox v-model="confirmed">我已将密钥保存到安全位置</el-checkbox>
    <template #footer>
      <el-button
        type="primary"
        :disabled="!confirmed"
        @click="close">完成</el-button>
    </template>
  </el-dialog>
</template>

<script>
/**
 * 组件名称：secret
 * 功能说明：页面 / 系统管理 / OAuth / 客户端 / 密钥组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Boolean} modelValue - 模型值
 * @prop {Object}  secret     - 密钥
 *
 * 变量说明：
 * @data {Boolean} confirmed - Confirmed
 *
 * 事件说明：
 * @event copySecret - 复制本次生成的客户端密钥
 * @event close      - 关闭密钥展示对话框
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import FieldLabel from '@/components/OAuthWorkspace/FieldLabel.vue'
export default
{
  emits: ['update:modelValue'],
  components:
  {
    FieldLabel,
  },
  props:
  {
    modelValue: { type: Boolean, default: false },
    /**
     * 默认
     * @returns {Object} 处理后得到的对象
     */
    secret: { type: Object, default: () => ({}) },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.confirmed = false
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
       * @returns {void} 操作完成，无返回值
       */
      set(value)
      {
        return this.$emit('update:modelValue', value)
      },
    },
    /**
     * 提供 $props.modelValue 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource1()
    {
      return this.$props.modelValue
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 $props.modelValue 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return ((value) =>
        {
          if (value)
          {
            this.confirmed = false
          }
        })(newValue, oldValue, onCleanup)
      },
    },
  },
  methods:
  {
    /**
     * 复制本次生成的客户端密钥
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async copySecret()
    {
      if (!this.$props.secret.clientSecret)
      {
        return
      }
      try
      {
        await navigator.clipboard.writeText(this.$props.secret.clientSecret)
        this.$modal.msgSuccess('密钥已复制')
      }
      catch
      {
        this.$modal.msgError('浏览器拒绝访问剪贴板，请手动复制')
      }
    },
    /**
     * 关闭密钥展示对话框
     */
    close()
    {
      this.visible = false
    },
  },
}
</script>
