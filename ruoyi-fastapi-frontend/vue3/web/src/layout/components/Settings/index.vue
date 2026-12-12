<style lang="scss" scoped>
.setting-drawer-title { margin-bottom: 12px; font-weight: bold; color: var(--el-text-color-primary, rgba(0, 0, 0, 0.85)); line-height: 22px; }
.setting-drawer-title .drawer-title { font-size: 14px; }
.setting-drawer-block-checbox { display: flex; margin-top: 10px; margin-bottom: 20px; justify-content: flex-start; align-items: center; }
.setting-drawer-block-checbox .setting-drawer-block-checbox-item { position: relative; margin-right: 16px; border-radius: 2px; cursor: pointer; }
.setting-drawer-block-checbox .setting-drawer-block-checbox-item img { width: 48px; height: 48px; }
.setting-drawer-block-checbox .setting-drawer-block-checbox-item .setting-drawer-block-checbox-selectIcon { position: absolute; right: 0; top: 0; width: 100%; height: 100%; padding-top: 15px; padding-left: 24px; font-weight: 700; font-size: 14px; color: #1890ff; }
.drawer-item { padding: 12px 0; font-size: 14px; color: var(--el-text-color-regular, rgba(0, 0, 0, 0.65)); }
.drawer-item .comp-style { float: right; margin: -3px 8px 0px 0px; }
.nav-wrap { display: flex; margin-top: 10px; margin-bottom: 20px; justify-content: flex-start; align-items: center; }
.nav-wrap .activeItem { border: 2px solid var(--el-color-primary) !important; }
.nav-wrap .item { position: relative; width: 56px; height: 48px; border: 2px solid transparent; margin-right: 16px; background: #f0f2f5; border-radius: 4px; cursor: pointer; }
.nav-wrap .left b:first-child { display: block; height: 30%; background: #fff; }
.nav-wrap .left b:last-child { position: absolute; top: 0; width: 30%; height: 100%; background: #1b2a47; border-radius: 4px 0 0 4px; }
.nav-wrap .mix b:first-child { display: block; height: 30%; background: #1b2a47; border-radius: 4px 4px 0 0; }
.nav-wrap .mix b:last-child { position: absolute; width: 30%; height: 70%; background: #1b2a47; border-radius: 0 0 0 4px; }
.nav-wrap .top b:first-child { display: block; height: 30%; background: #1b2a47; border-radius: 4px 4px 0 0; }
</style>

<template>
  <!-- 抽屉详情与操作 -->
  <el-drawer
    v-model="showSettings"
    :withHeader="false"
    :lock-scroll="false"
    direction="rtl"
    size="300px">
    <div class="setting-drawer-title">
      <h3 class="drawer-title">菜单导航设置</h3>
    </div>
    <div class="nav-wrap">
      <el-tooltip content="左侧菜单" placement="bottom">
        <div
          class="item left"
          :class="itemClass"
          @click="handleNavType(1)">
          <b></b><b></b>
        </div>
      </el-tooltip>

      <el-tooltip content="混合菜单" placement="bottom">
        <div
          class="item mix"
          :class="itemClass2"
          @click="handleNavType(2)">
          <b></b><b></b>
        </div>
      </el-tooltip>
      <el-tooltip content="顶部菜单" placement="bottom">
        <div
          class="item top"
          :class="itemClass3"
          @click="handleNavType(3)">
          <b></b><b></b>
        </div>
      </el-tooltip>
    </div>
    <div class="setting-drawer-title">
      <h3 class="drawer-title">主题风格设置</h3>
    </div>
    <div class="setting-drawer-block-checbox">
      <div class="setting-drawer-block-checbox-item" @click="handleTheme('theme-dark')">
        <img src="@/assets/images/dark.svg" alt="dark" />
        <div
          class="setting-drawer-block-checbox-selectIcon"
          v-if="sideTheme === 'theme-dark'"
          style="display: block">
          <i class="anticon anticon-check" aria-label="图标: check">
            <svg
              class
              viewBox="64 64 896 896"
              data-icon="check"
              width="1em"
              height="1em"
              :fill="theme"
              aria-hidden="true"
              focusable="false">
              <path
                d="M912 190h-69.9c-9.8 0-19.1 4.5-25.1 12.2L404.7 724.5 207 474a32 32 0 0 0-25.1-12.2H112c-6.7 0-10.4 7.7-6.3 12.9l273.9 347c12.8 16.2 37.4 16.2 50.3 0l488.4-618.9c4.1-5.1.4-12.8-6.3-12.8z" />
            </svg>
          </i>
        </div>
      </div>
      <div class="setting-drawer-block-checbox-item" @click="handleTheme('theme-light')">
        <img src="@/assets/images/light.svg" alt="light" />
        <div
          class="setting-drawer-block-checbox-selectIcon"
          v-if="sideTheme === 'theme-light'"
          style="display: block">
          <i class="anticon anticon-check" aria-label="图标: check">
            <svg
              class
              viewBox="64 64 896 896"
              data-icon="check"
              width="1em"
              height="1em"
              :fill="theme"
              aria-hidden="true"
              focusable="false">
              <path
                d="M912 190h-69.9c-9.8 0-19.1 4.5-25.1 12.2L404.7 724.5 207 474a32 32 0 0 0-25.1-12.2H112c-6.7 0-10.4 7.7-6.3 12.9l273.9 347c12.8 16.2 37.4 16.2 50.3 0l488.4-618.9c4.1-5.1.4-12.8-6.3-12.8z" />
            </svg>
          </i>
        </div>
      </div>
    </div>
    <div class="drawer-item">
      <span>主题颜色</span>
      <span class="comp-style">
        <el-color-picker
          v-model="theme"
          :predefine="predefineColors"
          @change="themeChange" />
      </span>
    </div>
    <el-divider />

    <h3 class="drawer-title">系统布局配置</h3>

    <div class="drawer-item">
      <span>开启页签</span>
      <span class="comp-style">
        <el-switch class="drawer-switch" v-model="settingsStore.tagsView" />
      </span>
    </div>

    <div class="drawer-item">
      <span>持久化标签页</span>
      <span class="comp-style">
        <el-switch
          class="drawer-switch"
          v-model="settingsStore.tagsViewPersist"
          :disabled="!settingsStore.tagsView"
          @change="tagsViewPersistChange" />
      </span>
    </div>

    <div class="drawer-item">
      <span>显示页签图标</span>
      <span class="comp-style">
        <el-switch
          class="drawer-switch"
          v-model="settingsStore.tagsIcon"
          :disabled="!settingsStore.tagsView" />
      </span>
    </div>

    <div class="drawer-item">
      <span>标签页样式</span>
      <span class="comp-style">
        <el-radio-group
          v-model="settingsStore.tagsViewStyle"
          :disabled="!settingsStore.tagsView"
          size="small">
          <el-radio-button label="card">卡片</el-radio-button>
          <el-radio-button label="chrome">谷歌</el-radio-button>
        </el-radio-group>
      </span>
    </div>

    <div class="drawer-item">
      <span>固定 Header</span>
      <span class="comp-style">
        <el-switch class="drawer-switch" v-model="settingsStore.fixedHeader" />
      </span>
    </div>

    <div class="drawer-item">
      <span>显示 Logo</span>
      <span class="comp-style">
        <el-switch class="drawer-switch" v-model="settingsStore.sidebarLogo" />
      </span>
    </div>

    <div class="drawer-item">
      <span>动态标题</span>
      <span class="comp-style">
        <el-switch
          class="drawer-switch"
          v-model="settingsStore.dynamicTitle"
          @change="dynamicTitleChange" />
      </span>
    </div>

    <div class="drawer-item">
      <span>底部版权</span>
      <span class="comp-style">
        <el-switch class="drawer-switch" v-model="settingsStore.footerVisible" />
      </span>
    </div>

    <el-divider />

    <el-button
      type="primary"
      plain
      icon="DocumentAdd"
      @click="saveSetting">保存配置</el-button>
    <el-button
      plain
      icon="Refresh"
      @click="resetSetting">重置配置</el-button>
  </el-drawer>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：布局 / 组件 / 设置 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Object}  appStore        - 应用状态仓库
 * @data {Object}  settingsStore   - 设置状态仓库
 * @data {Object}  permissionStore - 权限状态仓库
 * @data {Boolean} showSettings    - 显示设置
 * @data {unknown} navType         - 导航类型
 * @data {unknown} theme           - 主题
 * @data {unknown} sideTheme       - 侧边主题
 * @data {unknown} tagsViewPersist - 页签查看持久化
 * @data {Array}   predefineColors - PredefineColors
 *
 * 事件说明：
 * @event dynamicTitleChange    - 是否需要dynamic标题
 * @event tagsViewPersistChange - 页签查看持久化变更
 * @event themeChange           - 主题变更
 * @event handleTheme           - 处理主题
 * @event handleNavType         - 处理导航类型
 * @event saveSetting           - 保存设置
 * @event resetSetting          - 重置设置
 * @event openSetting           - 打开设置
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import useAppStore from '@/store/modules/app'
import useSettingsStore from '@/store/modules/settings'
import usePermissionStore from '@/store/modules/permission'
import { handleThemeStyle } from '@/utils/theme'
export default
{
  expose: ['openSetting'],
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.appStore = useAppStore()
    componentData.settingsStore = useSettingsStore()
    componentData.permissionStore = usePermissionStore()
    componentData.showSettings = false
    componentData.navType = componentData.settingsStore.navType
    componentData.theme = componentData.settingsStore.theme
    componentData.sideTheme = componentData.settingsStore.sideTheme
    componentData.tagsViewPersist = componentData.settingsStore.tagsViewPersist
    componentData.predefineColors = [
      '#409EFF',
      '#ff4500',
      '#ff8c00',
      '#ffd700',
      '#90ee90',
      '#00ced1',
      '#1e90ff',
      '#c71585',
    ]
    return componentData
  },
  computed:
  {
    /**
     * 状态仓库设置
     * @returns {Object} 处理后得到的对象
     */
    storeSettings()
    {
      return this.settingsStore
    },
    /**
     * 提供 toRef(this, 'navType') 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource1()
    {
      return toRef(this, 'navType')
    },
    /**
     * 计算项目的动态类名
     * @returns {Object} 模板绑定结果
     */
    itemClass()
    {
      return {
        activeItem: this.navType == 1,
      }
    },
    /**
     * 计算项目的动态类名
     * @returns {Object} 模板绑定结果
     */
    itemClass2()
    {
      return {
        activeItem: this.navType == 2,
      }
    },
    /**
     * 计算项目的动态类名
     * @returns {Object} 模板绑定结果
     */
    itemClass3()
    {
      return {
        activeItem: this.navType == 3,
      }
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 toRef(this, 'navType') 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return ((val) =>
        {
          if (val.value == 1)
          {
            this.appStore.sidebar.opened = true
            this.appStore.toggleSideBarHide(false)
          }
          if (val.value == 2)
          {
            this.appStore.sidebar.opened = true
          }
          if (val.value == 3)
          {
            this.appStore.sidebar.opened = false
            this.appStore.toggleSideBarHide(true)
          }
          if ([1, 3].includes(val.value))
          {
            this.permissionStore.setSidebarRouters(this.permissionStore.defaultRoutes)
          }
        })(newValue, oldValue, onCleanup)
      },
      immediate: true,
      deep: true,
    },
  },
  methods:
  {
    /**
     * 是否需要dynamic标题
     */
    dynamicTitleChange()
    {
      useSettingsStore().setTitle(useSettingsStore().title)
    },
    /**
     * 页签查看持久化变更
     * @param {unknown} val - 值
     */
    tagsViewPersistChange(val)
    {
      this.settingsStore.tagsViewPersist = val
      this.tagsViewPersist = val
    },
    /**
     * 主题变更
     * @param {unknown} val - 值
     */
    themeChange(val)
    {
      this.settingsStore.theme = val
      handleThemeStyle(val)
    },
    /**
     * 处理主题
     * @param {unknown} val - 值
     */
    handleTheme(val)
    {
      this.settingsStore.sideTheme = val
      this.sideTheme = val
    },
    /**
     * 处理导航类型
     * @param {unknown} val - 值
     */
    handleNavType(val)
    {
      this.settingsStore.navType = val
      this.navType = val
    },
    /**
     * 保存设置
     */
    saveSetting()
    {
      this.$modal.loading('正在保存到本地，请稍候...')
      if (!this.tagsViewPersist)
      {
        this.$cache.local.remove('tags-view-visited')
      }
      const layoutSetting = {
        navType: this.storeSettings.navType,
        tagsView: this.storeSettings.tagsView,
        tagsIcon: this.storeSettings.tagsIcon,
        tagsViewStyle: this.storeSettings.tagsViewStyle,
        tagsViewPersist: this.storeSettings.tagsViewPersist,
        fixedHeader: this.storeSettings.fixedHeader,
        sidebarLogo: this.storeSettings.sidebarLogo,
        dynamicTitle: this.storeSettings.dynamicTitle,
        footerVisible: this.storeSettings.footerVisible,
        sideTheme: this.storeSettings.sideTheme,
        theme: this.storeSettings.theme,
      }
      localStorage.setItem('layout-setting', JSON.stringify(layoutSetting))
      setTimeout(this.$modal.closeLoading(), 1000)
    },
    /**
     * 重置设置
     */
    resetSetting()
    {
      this.$cache.local.remove('tags-view-visited')
      this.$modal.loading('正在清除设置缓存并刷新，请稍候...')
      localStorage.removeItem('layout-setting')
      setTimeout('window.location.reload()', 1000)
    },
    /**
     * 打开设置
     */
    openSetting()
    {
      this.showSettings = true
    },
  },
}
</script>
