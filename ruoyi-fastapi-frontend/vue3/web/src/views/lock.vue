<style lang="scss" scoped>
@charset "UTF-8";
.lock-container { position: fixed; display: flex; overflow: hidden; z-index: 9999; background: linear-gradient(135deg, #0f0c29, #302b63, #24243e); font-family: "PingFang SC", "Microsoft YaHei", sans-serif; inset: 0; flex-direction: column; align-items: center; justify-content: center; }
.particle-bg { position: absolute; z-index: 0; inset: 0; }
.lock-time { position: relative; z-index: 1; margin-bottom: 8px; font-size: 72px; font-weight: 200; font-variant-numeric: tabular-nums; color: #fff; letter-spacing: 4px; text-shadow: 0 0 40px rgba(255, 255, 255, 0.3); }
.lock-date { position: relative; z-index: 1; margin-bottom: 48px; font-size: 15px; color: rgba(255, 255, 255, 0.6); letter-spacing: 2px; }
.lock-card { position: relative; display: flex; z-index: 1; width: 360px; padding: 40px 48px; border: 1px solid rgba(255, 255, 255, 0.15); background: rgba(255, 255, 255, 0.08); box-shadow: 0 25px 60px rgba(0, 0, 0, 0.4); border-radius: 24px; backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); flex-direction: column; align-items: center; }
.avatar-wrap { position: relative; margin-bottom: 16px; }
.lock-avatar { display: block; width: 80px; height: 80px; border: 3px solid rgba(255, 255, 255, 0.3); border-radius: 50%; object-fit: cover; }
.lock-icon { position: absolute; display: flex; right: -4px; bottom: -4px; width: 26px; height: 26px; background: rgba(255, 255, 255, 0.15); font-size: 13px; border-radius: 50%; align-items: center; justify-content: center; backdrop-filter: blur(8px); }
.lock-username { margin-bottom: 6px; font-size: 18px; font-weight: 600; color: #fff; letter-spacing: 1px; }
.lock-hint { margin-bottom: 28px; font-size: 13px; color: rgba(255, 255, 255, 0.5); }
.input-wrap { display: flex; width: 100%; padding: 4px 4px 4px 20px; border: 1px solid rgba(255, 255, 255, 0.2); background: rgba(255, 255, 255, 0.1); border-radius: 50px; align-items: center; transition: border-color 0.3s; }
.input-wrap:focus-within { border-color: rgba(255, 255, 255, 0.6); background: rgba(255, 255, 255, 0.13); }
.input-wrap.shake { animation: shake 0.5s ease; }
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-8px); }
  40% { transform: translateX(8px); }
  60% { transform: translateX(-6px); }
  80% { transform: translateX(6px); }
}
.lock-input { padding: 10px 0; border: none; background: transparent; font-size: 15px; color: #fff; flex: 1; outline: none; }
.lock-input::placeholder { color: rgba(255, 255, 255, 0.35); }
.unlock-btn { display: flex; width: 42px; height: 42px; border: none; background: linear-gradient(135deg, #667eea, #764ba2); font-size: 18px; color: #fff; border-radius: 50%; cursor: pointer; transition: transform 0.2s, opacity 0.2s; align-items: center; justify-content: center; flex-shrink: 0; }
.unlock-btn:hover:not(:disabled) { transform: scale(1.08); }
.unlock-btn:disabled { opacity: 0.6; cursor: not-allowed; }
.loading-dot { font-size: 13px; letter-spacing: 1px; }
.error-msg { margin-top: 14px; font-size: 13px; color: #ff7675; text-align: center; animation: fadeIn 0.3s ease; }
@keyframes fadeIn {
  from { transform: translateY(-4px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
.lock-footer { margin-top: 24px; }
.lock-footer a { font-size: 13px; color: rgba(255, 255, 255, 0.4); text-decoration: none; transition: color 0.2s; }
.lock-footer a:hover { color: rgba(255, 255, 255, 0.8); }
</style>

<template>
  <div class="lock-container">
    <!-- 动态粒子背景 -->
    <canvas ref="particleCanvas" class="particle-bg"></canvas>

    <!-- 时钟 -->
    <div class="lock-time">{{ currentTime }}</div>
    <div class="lock-date">{{ currentDate }}</div>

    <!-- 锁屏卡片 -->
    <div class="lock-card">
      <div class="avatar-wrap">
        <img
          class="lock-avatar"
          :src="userStore.avatar"
          @error="onAvatarError" />
        <div class="lock-icon">🔒</div>
      </div>
      <div class="lock-username">{{ userStore.nickName }}</div>
      <div class="lock-hint">系统已锁定，请输入密码解锁</div>

      <div class="input-wrap" :class="inputWrapClass">
        <input
          ref="passwordInput"
          class="lock-input"
          v-model="password"
          type="password"
          placeholder="请输入登录密码"
          autocomplete="off"
          @keydown.enter="handleUnlock" />
        <button
          class="unlock-btn"
          :disabled="loading"
          @click="handleUnlock">
          <span v-if="!loading">→</span>
          <span class="loading-dot" v-else>···</span>
        </button>
      </div>

      <div class="error-msg" v-if="errorMsg">
        {{ errorMsg }}
      </div>

      <div class="lock-footer">
        <a href="javascript:;" @click="goLogin">退出重新登录</a>
      </div>
    </div>
  </div>
</template>

<script>
/**
 * 组件名称：lock
 * 功能说明：页面 / 锁屏组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Object}  runtimeState - 保存定时器、外部实例等无需响应式代理的运行资源
 * @data {Object}  userStore    - 用户状态仓库
 * @data {Object}  lockStore    - 锁屏状态仓库
 * @data {String}  password     - 密码
 * @data {Boolean} loading      - 加载状态
 * @data {String}  errorMsg     - 错误Msg
 * @data {Boolean} isShaking    - 是否Shaking
 * @data {String}  currentTime  - 当前时间
 * @data {String}  currentDate  - 当前日期
 *
 * 事件说明：
 * @event onAvatarError - 处理头像错误
 * @event startClock    - 启动Clock
 * @event handleUnlock  - 处理Unlock
 * @event showError     - 显示错误
 * @event goLogin       - 跳转登录
 * @event initParticles - 初始化粒子
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { useRouter } from 'vue-router'
import useUserStore from '@/store/modules/user'
import useLockStore from '@/store/modules/lock'
import { unlockScreen } from '@/api/login'
import { formatBusinessTime } from '@/utils/time'
import defAva from '@/assets/images/profile.jpg'
export default
{
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.runtimeState = markRaw({})
    componentData.userStore = useUserStore()
    componentData.lockStore = useLockStore()
    componentData.password = ''
    componentData.loading = false
    componentData.errorMsg = ''
    componentData.isShaking = false
    componentData.currentTime = ''
    componentData.currentDate = ''
    componentData.runtimeState.timer = null
    componentData.runtimeState.animationId = null
    componentData.runtimeState.particles = []
    return componentData
  },
  computed:
  {
    /**
     * 计算input-wrap的动态类名
     * @returns {Object} 模板绑定结果
     */
    inputWrapClass()
    {
      return {
        shake: this.isShaking,
      }
    },
  },
  /**
   * 处理组件挂载
   */
  mounted()
  {
    this.startClock()
    this.initParticles()
    nextTick(() => this.$refs.passwordInput?.focus())
  },
  /**
   * 在组件卸载前清理资源
   */
  beforeUnmount()
  {
    clearInterval(this.runtimeState.timer)
    cancelAnimationFrame(this.runtimeState.animationId)
  },
  methods:
  {
    /**
     * 处理头像错误
     * @param {unknown} e - E
     */
    onAvatarError(e)
    {
      e.target.src = defAva
    },
    /**
     * 启动Clock
     */
    startClock()
    {
      /**
       * 更新
       */
      const update = () =>
      {
        const now = new Date()
        this.currentTime = formatBusinessTime(now, 'HH:mm:ss')
        this.currentDate = formatBusinessTime(now, 'YYYY年M月D日 星期{a}')
      }
      update()
      this.runtimeState.timer = setInterval(update, 1000)
    },
    /**
     * 处理Unlock
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async handleUnlock()
    {
      if (!this.password)
      {
        this.showError('请输入密码')
        return
      }
      this.loading = true
      this.errorMsg = ''
      try
      {
        await unlockScreen(this.password)
        const lockPath = this.lockStore.lockPath
        this.lockStore.unlockScreen()
        this.$router.replace(lockPath)
      }
      catch (err)
      {
        const msg = err.message || err.toString()
        this.showError(msg)
        this.password = ''
        nextTick(() => this.$refs.passwordInput?.focus())
      }
      finally
      {
        this.loading = false
      }
    },
    /**
     * 显示错误
     * @param {unknown} msg - Msg
     */
    showError(msg)
    {
      this.errorMsg = msg
      this.isShaking = true
      setTimeout(() =>
      {
        this.isShaking = false
      }, 600)
    },
    /**
     * 跳转登录
     */
    goLogin()
    {
      this.lockStore.unlockScreen()
      this.userStore.logOut().then(() =>
      {
        this.$router.push('/login')
      })
    },
    /**
     * 初始化粒子
     */
    initParticles()
    {
      const canvas = this.$refs.particleCanvas
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      /**
       * 调整大小
       */
      const resize = () =>
      {
        canvas.width = window.innerWidth
        canvas.height = window.innerHeight
      }
      resize()
      window.addEventListener('resize', resize)
      this.runtimeState.particles = Array.from(
        {
          length: 80,
        },
        () => ({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          r: Math.random() * 2 + 1,
          dx: (Math.random() - 0.5) * 0.6,
          dy: (Math.random() - 0.5) * 0.6,
          alpha: Math.random() * 0.5 + 0.2,
        })
      )
      /**
       * Draw
       */
      const draw = () =>
      {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        this.runtimeState.particles.forEach((p) =>
        {
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(255,255,255,${p.alpha})`
          ctx.fill()
          p.x += p.dx
          p.y += p.dy
          if (p.x < 0 || p.x > canvas.width) p.dx *= -1
          if (p.y < 0 || p.y > canvas.height) p.dy *= -1
        })
        for (let i = 0; i < this.runtimeState.particles.length; i++)
        {
          for (let j = i + 1; j < this.runtimeState.particles.length; j++)
          {
            const a = this.runtimeState.particles[i],
              b = this.runtimeState.particles[j]
            const dist = Math.hypot(a.x - b.x, a.y - b.y)
            if (dist < 120)
            {
              ctx.beginPath()
              ctx.moveTo(a.x, a.y)
              ctx.lineTo(b.x, b.y)
              ctx.strokeStyle = `rgba(255,255,255,${0.15 * (1 - dist / 120)})`
              ctx.lineWidth = 0.5
              ctx.stroke()
            }
          }
        }
        this.runtimeState.animationId = requestAnimationFrame(draw)
      }
      draw()
    },
  },
}
</script>
