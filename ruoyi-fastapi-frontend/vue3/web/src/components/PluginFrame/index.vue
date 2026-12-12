<style lang="scss" scoped>
.plugin-frame { display: flex; height: calc(100dvh - 130px); min-height: 360px; background: var(--el-bg-color); flex-direction: column; }
.plugin-frame__toolbar { display: flex; padding: 8px 16px; border-bottom: 1px solid var(--el-border-color-lighter); color: var(--el-text-color-regular); align-items: center; justify-content: space-between; gap: 16px; }
.plugin-frame__toolbar span { overflow-wrap: anywhere; }
.plugin-frame__content { width: 100%; min-height: 0; border: 0; flex: 1; }
</style>

<template>
  <section
    class="plugin-frame"
    v-loading="loading"
    :aria-busy="loading"
    element-loading-text="正在加载插件，请稍候…">
    <el-result
      v-if="error"
      icon="warning"
      title="插件暂时无法打开"
      :sub-title="error"
      role="alert">
      <template #extra>
        <el-button
          type="primary"
          :disabled="!userStore.token"
          @click="openPlugin">重新加载</el-button>
      </template>
    </el-result>
    <template v-else>
      <div class="plugin-frame__toolbar">
        <span>{{ title }}</span>
        <el-button
          size="small"
          :disabled="loading || !frameSrc"
          @click="runtimeState.bridge?.refresh()">刷新插件</el-button>
      </div>
      <iframe
        ref="frameRef"
        class="plugin-frame__content"
        :key="frameKey"
        v-if="frameSrc"
        :src="frameSrc"
        :title="title"
        referrerpolicy="same-origin"
        @error="fail('插件页面加载失败，请重试')" />
    </template>
  </section>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：组件 / 插件框架 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Object}  runtimeState  - 保存定时器、外部实例等无需响应式代理的运行资源
 * @data {Object}  userStore     - 用户状态仓库
 * @data {Object}  settingsStore - 设置状态仓库
 * @data {String}  frameSrc      - 框架来源地址
 * @data {Number}  frameKey      - 框架键
 * @data {Boolean} loading       - 加载状态
 * @data {String}  error         - 错误
 *
 * 事件说明：
 * @event preferences        - 偏好设置
 * @event currentPluginRoute - 当前插件路由
 * @event cleanup            - 清理
 * @event fail               - 失败处理
 * @event scheduleRenewal    - Schedule续期
 * @event loadSession        - 加载会话
 * @event openPlugin         - 打开插件
 * @event activate           - 激活
 * @event deactivate         - 停用
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import useUserStore from '@/store/modules/user'
import useSettingsStore from '@/store/modules/settings'
import request from '@/utils/request'
import { getDisplayTimezone } from '@/utils/time'
import { tansParams } from '@/utils/ruoyi'
import { createPluginSseTransport } from '@/utils/pluginSse'
import {
  ensureTransportCryptoPolicyLoaded,
  shouldEncryptRequest,
} from '@/utils/transportCryptoPolicy'
import {
  createPluginHostBridge,
  normalizePluginBase,
  validatePluginId,
  validatePluginRoute,
  validatePluginSession,
} from '@/utils/pluginBridge'
export default
{
  name: 'PluginFrame',
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.runtimeState = markRaw({})
    componentData.userStore = useUserStore()
    componentData.settingsStore = useSettingsStore()
    componentData.frameSrc = ''
    componentData.frameKey = 0
    componentData.loading = false
    componentData.error = ''
    componentData.runtimeState.bridge = null
    componentData.runtimeState.session = null
    componentData.runtimeState.generation = 0
    componentData.runtimeState.active = false
    componentData.runtimeState.renewalTimer = null
    componentData.runtimeState.expiryTimer = null
    componentData.runtimeState.handshakeTimer = null
    componentData.runtimeState.sessionRequest = null
    // 宿主可能直接修改页面语言，通过 DOM 监听同步这类偏好变化。

    componentData.runtimeState.languageObserver = undefined
    return componentData
  },
  computed:
  {
    /**
     * 标题
     * @returns {String} 处理后得到的文本
     */
    title()
    {
      return String(this.$route.meta.title || '插件应用')
    },
    /**
     * 提供 [(() => $route.meta.pluginId)(), (() => userStore.token)()] 的监听值
     * @returns {Array} 处理后得到的列表
     */
    watchSource1()
    {
      return [(() => this.$route.meta.pluginId)(), (() => this.userStore.token)()]
    },
    /**
     * 提供 preferences() 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource2()
    {
      return this.preferences()
    },
    /**
     * 提供 $route.query.pluginRoute 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource3()
    {
      return this.$route.query.pluginRoute
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 [(() => $route.meta.pluginId)(), (() => userStore.token)()] 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        if (oldValue && newValue.every((value, index) => Object.is(value, oldValue[index]))) return
        return (() =>
        {
          if (!this.userStore.token)
          {
            this.cleanup(true)
            this.error = '登录状态已失效，请重新登录'
          }
          else if (this.runtimeState.active) this.openPlugin()
        })(newValue, oldValue, onCleanup)
      },
    },
    watchSource2:
    {
      /**
       * 响应 preferences() 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return (() => this.runtimeState.bridge?.updatePreferences())(newValue, oldValue, onCleanup)
      },
    },
    watchSource3:
    {
      /**
       * 响应 $route.query.pluginRoute 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return (() => this.runtimeState.bridge?.updateRoute(this.currentPluginRoute()))(
          newValue,
          oldValue,
          onCleanup
        )
      },
    },
  },
  /**
   * 处理组件挂载
   */
  mounted()
  {
    this.activate()
  },
  /**
   * 在组件卸载前清理资源
   */
  beforeUnmount()
  {
    this.deactivate()
  },
  /**
   * 恢复缓存页面
   */
  activated()
  {
    this.activate()
  },
  /**
   * 暂停缓存页面
   */
  deactivated()
  {
    this.deactivate()
  },
  methods:
  {
    /**
     * 偏好设置
     * @returns {Object} 处理后得到的对象
     */
    preferences()
    {
      return {
        theme: {
          mode: this.settingsStore.isDark ? 'dark' : 'light',
          primary: this.settingsStore.theme,
        },
        language: document.documentElement.lang || 'zh-CN',
        timeZone: getDisplayTimezone(),
      }
    },
    /**
     * 当前插件路由
     * @returns {unknown} 当前处理结果
     */
    currentPluginRoute()
    {
      try
      {
        return validatePluginRoute(this.$route.query.pluginRoute || '/')
      }
      catch
      {
        return '/'
      }
    },
    /**
     * 清理
     * @param {Boolean} logout - 退出登录
     */
    cleanup(logout = false)
    {
      this.runtimeState.generation += 1
      clearTimeout(this.runtimeState.renewalTimer)
      clearTimeout(this.runtimeState.expiryTimer)
      clearTimeout(this.runtimeState.handshakeTimer)
      this.runtimeState.sessionRequest?.abort()
      this.runtimeState.sessionRequest = null
      this.runtimeState.bridge?.destroy({
        logout,
      })
      this.runtimeState.bridge = null
      this.runtimeState.session = null
      this.frameSrc = ''
      this.loading = false
    },
    /**
     * 失败处理
     * @param {String} message - 消息
     */
    fail(message)
    {
      this.cleanup()
      this.error = message
    },
    /**
     * Schedule续期
     * @param {Number} ticket - 请求序号
     */
    scheduleRenewal(ticket)
    {
      clearTimeout(this.runtimeState.renewalTimer)
      clearTimeout(this.runtimeState.expiryTimer)
      const remaining = this.runtimeState.session.expiresAt - Date.now()
      // 续期请求挂起或标签页休眠时，仍按会话过期时间销毁页面。

      this.runtimeState.expiryTimer = setTimeout(
        () =>
        {
          if (ticket === this.runtimeState.generation) this.fail('插件会话已过期，请重新加载')
        },
        Math.max(0, remaining)
      )
      this.runtimeState.renewalTimer = setTimeout(
        () =>
        {
          if (ticket === this.runtimeState.generation) void this.loadSession(ticket, true)
        },
        Math.max(500, remaining - Math.min(30000, remaining / 5))
      )
    },
    /**
     * 加载会话
     * @param {Number} ticket - 请求序号
     * @param {Boolean} renew - 续期
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async loadSession(ticket, renew = false)
    {
      const controller = new AbortController()
      this.runtimeState.sessionRequest = controller
      try
      {
        const pluginId = validatePluginId(this.$route.meta.pluginId)
        const base = normalizePluginBase(import.meta.env.VITE_APP_PLUGIN_BASE || '')
        const response = await request({
          url: `${base}/plugin/runtime/${pluginId}/session`,
          baseURL: '',
          method: 'post',
          headers: {
            repeatSubmit: false,
          },
          signal: controller.signal,
          skipErrorMessage: true,
          pluginBridge: true,
        })
        if (
          !this.runtimeState.active ||
          ticket !== this.runtimeState.generation ||
          !this.userStore.token ||
          controller.signal.aborted
        )
          return
        const nextSession = validatePluginSession(response.data, pluginId, base)
        if (renew)
        {
          if (!this.runtimeState.session || this.runtimeState.session.expiresAt <= Date.now())
            throw new Error('插件会话已过期')
          this.runtimeState.bridge?.setSession(nextSession)
          this.runtimeState.session = nextSession
        }
        else
        {
          this.runtimeState.session = nextSession
          this.frameKey += 1
          // 创建 iframe 后立即注册监听，确保能收到子页面的 ready 消息。

          this.frameSrc = this.runtimeState.session.uiBase
          await nextTick()
          if (
            !this.runtimeState.active ||
            ticket !== this.runtimeState.generation ||
            !this.$refs.frameRef
          )
            return
          this.runtimeState.bridge = createPluginHostBridge({
            pluginId,
            session: this.runtimeState.session,
            /**
             * 获取目标
             * @returns {unknown} 当前处理结果
             */
            getTarget: () => this.$refs.frameRef?.contentWindow,
            request,
            stream: createPluginSseTransport({
              loadPolicy: ensureTransportCryptoPolicyLoaded,
              shouldEncryptRequest,
              serializeParams: tansParams,
              getTimezone: getDisplayTimezone,
            }),
            /**
             * 获取上下文
             * @returns {Object} 处理后得到的对象
             */
            getContext: () => ({
              ...this.preferences(),
              route: this.currentPluginRoute(),
            }),
            /**
             * 处理就绪
             */
            onReady: () =>
            {
              if (ticket !== this.runtimeState.generation) return
              clearTimeout(this.runtimeState.handshakeTimer)
              this.loading = false
            },
            onDisconnect: this.fail,
            /**
             * 处理路由
             * @param {unknown} pluginRoute - 插件路由
             */
            onRoute: (pluginRoute) =>
            {
              if (
                ticket !== this.runtimeState.generation ||
                pluginRoute === this.currentPluginRoute()
              )
                return
              void this.$router.replace({
                path: this.$route.path,
                query: {
                  ...this.$route.query,
                  pluginRoute,
                },
              })
            },
          })
          this.runtimeState.handshakeTimer = setTimeout(() =>
          {
            if (ticket === this.runtimeState.generation) this.fail('插件连接超时，请重新加载')
          }, 15000)
        }
        this.scheduleRenewal(ticket)
      }
      catch
      {
        if (ticket === this.runtimeState.generation && !controller.signal.aborted)
        {
          this.fail(renew ? '插件会话续期失败，请重新加载' : '无法建立插件会话，请确认权限后重试')
        }
      }
      finally
      {
        if (this.runtimeState.sessionRequest === controller) this.runtimeState.sessionRequest = null
      }
    },
    /**
     * 打开插件
     */
    openPlugin()
    {
      this.cleanup()
      this.error = ''
      if (!this.runtimeState.active) return
      if (!this.userStore.token)
      {
        this.error = '登录状态已失效，请重新登录'
        return
      }
      this.loading = true
      void this.loadSession(this.runtimeState.generation)
    },
    /**
     * 激活
     */
    activate()
    {
      if (this.runtimeState.active) return
      this.runtimeState.active = true
      this.runtimeState.languageObserver = new MutationObserver(() =>
        this.runtimeState.bridge?.updatePreferences()
      )
      this.runtimeState.languageObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['lang'],
      })
      this.openPlugin()
    },
    /**
     * 停用
     */
    deactivate()
    {
      this.runtimeState.active = false
      this.runtimeState.languageObserver?.disconnect()
      this.cleanup()
    },
  },
}
</script>
