<style lang="scss" scoped>
.timezone-settings { max-width: 560px; }
.timezone-settings__select { width: 100%; }
.timezone-settings__preview { overflow-wrap: anywhere; padding: 12px 16px; background: var(--el-fill-color-light); color: var(--el-text-color-primary); border-radius: 4px; line-height: 1.8; }
.timezone-settings__hint, .timezone-settings__fallback { font-size: 13px; color: var(--el-text-color-regular); line-height: 1.7; }
.timezone-settings__notice { margin-bottom: 16px; }
.timezone-settings__error { color: var(--el-color-danger); }
</style>

<template>
  <el-form
    class="timezone-settings"
    label-position="top"
    @submit.prevent="save">
    <el-form-item label="时间显示方式">
      <el-radio-group v-model="mode" :disabled="saving">
        <el-radio value="auto">自动跟随设备</el-radio>
        <el-radio value="custom">手动选择</el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item
      v-if="mode === 'custom'"
      label="显示时区"
      :error="fieldError">
      <el-select
        class="timezone-settings__select"
        v-model="selectedZone"
        filterable
        :disabled="saving"
        :loading="loading"
        placeholder="搜索时区，例如 Asia/Shanghai"
        aria-label="显示时区"
        @change="fieldError = ''">
        <el-option
          :key="zone"
          v-for="zone in timezones"
          :label="zone"
          :value="zone" />
      </el-select>
    </el-form-item>
    <el-alert
      class="timezone-settings__notice"
      v-if="loadError"
      type="warning"
      :closable="false">
      <template #title>
        时区列表加载失败，仍可使用当前时区。
        <el-button
          link
          type="primary"
          :loading="loading"
          @click="loadOptions">重试</el-button>
      </template>
    </el-alert>
    <div class="timezone-settings__preview" aria-live="polite">
      <div>预览时区：<strong>{{ previewZone }}</strong></div>
      <div>时间预览：{{ previewTime }}</div>
      <div class="timezone-settings__fallback" v-if="timezoneSettings__fallbackVisible">
        当前设备无法识别时区，已使用系统时区；你也可以手动选择。
      </div>
    </div>
    <p class="timezone-settings__hint">
      用于时间显示、日期筛选和导出。定时任务和业务统计使用各自配置的时区。
    </p>
    <p
      class="timezone-settings__error"
      v-if="saveError"
      role="alert">
      {{ saveError }}
    </p>
    <el-button
      type="primary"
      native-type="submit"
      :loading="saving">保存时区</el-button>
  </el-form>
</template>

<script>
/**
 * 组件名称：timezoneSettings
 * 功能说明：页面 / 系统管理 / 用户 / 个人资料 / 时区设置组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Object} user - 用户
 *
 * 变量说明：
 * @data {Object}  userStore    - 用户状态仓库
 * @data {String}  mode         - 模式
 * @data {unknown} selectedZone - 选中时区
 * @data {unknown} timezones    - Timezones
 * @data {Boolean} loading      - 加载状态
 * @data {Boolean} loadError    - 加载错误
 * @data {Boolean} saving       - 保存中
 * @data {String}  saveError    - 保存错误
 * @data {String}  fieldError   - 字段错误
 * @data {Date}    now          - 当前时间
 *
 * 事件说明：
 * @event loadOptions - 加载当前浏览器支持的时区选项。
 * @event save        - 保存账号时区，并同步当前页面展示。
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { getTimezoneOptions, updateUserTimezone } from '@/api/system/user'
import useUserStore from '@/store/modules/user'
import {
  formatBusinessTime,
  getBusinessTimezone,
  getDeviceTimezone,
  getDisplayTimezone,
  getSupportedTimezones,
} from '@/utils/time'
export default
{
  emits: ['saved'],
  props:
  {
    user: Object,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.userStore = useUserStore()
    componentData.mode = componentData.userStore.timeZone === 'auto' ? 'auto' : 'custom'
    componentData.selectedZone = getDisplayTimezone()
    componentData.timezones = getSupportedTimezones()
    componentData.loading = false
    componentData.loadError = false
    componentData.saving = false
    componentData.saveError = ''
    componentData.fieldError = ''
    componentData.now = new Date()
    return componentData
  },
  computed:
  {
    /**
     * 设备类型时区
     */
    deviceZone()
    {
      return
    },
    /**
     * 预览时区
     * @returns {unknown} 当前处理结果
     */
    previewZone()
    {
      return this.mode === 'auto' ? this.deviceZone || getBusinessTimezone() : this.selectedZone
    },
    /**
     * 预览时间
     * @returns {unknown} 当前处理结果
     */
    previewTime()
    {
      return formatBusinessTime(this.now, 'YYYY-MM-DD HH:mm:ss', this.previewZone)
    },
    /**
     * 提供 $props.user?.timeZone 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource1()
    {
      return this.$props.user?.timeZone
    },
    /**
     * 计算时区-settings__fallback的显示条件
     * @returns {unknown} 模板绑定结果
     */
    timezoneSettings__fallbackVisible()
    {
      return this.mode === 'auto' && !this.deviceZone
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 $props.user?.timeZone 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return ((value) =>
        {
          if (!value)
          {
            return
          }
          this.mode = value === 'auto' ? 'auto' : 'custom'
          this.selectedZone = value === 'auto' ? getDisplayTimezone() : value
        })(newValue, oldValue, onCleanup)
      },
    },
  },
  /**
   * 处理组件挂载
   */
  mounted()
  {
    this.loadOptions()
  },
  methods:
  {
    /**
     * 加载当前浏览器支持的时区选项。
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async loadOptions()
    {
      this.loading = true
      this.loadError = false
      try
      {
        const response = await getTimezoneOptions()
        this.timezones = getSupportedTimezones(response.data)
      }
      catch
      {
        this.loadError = true
      }
      finally
      {
        this.loading = false
      }
    },
    /**
     * 保存账号时区，并同步当前页面展示。
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async save()
    {
      if (this.saving)
      {
        return
      }
      if (this.mode === 'custom' && !this.selectedZone)
      {
        this.fieldError = '请选择显示时区'
        return
      }
      this.saving = true
      this.saveError = ''
      const preference = this.mode === 'auto' ? 'auto' : this.selectedZone
      try
      {
        await updateUserTimezone(preference)
        this.userStore.applyTimezone(preference)
        this.$emit('saved', preference)
        this.now = new Date()
        this.$modal.msgSuccess('时区设置已保存')
      }
      catch (error)
      {
        this.saveError = error.message || '保存失败，请重试'
      }
      finally
      {
        this.saving = false
      }
    },
  },
}
</script>
