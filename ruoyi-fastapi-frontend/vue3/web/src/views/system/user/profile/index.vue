<style lang="scss" scoped>
</style>

<template>
  <div class="app-container">
    <el-row :gutter="20">
      <el-col :span="6" :xs="24">
        <el-card class="box-card">
          <template v-slot:header>
            <div class="clearfix">
              <span>个人信息</span>
            </div>
          </template>
          <div>
            <div class="text-center">
              <user-avatar />
            </div>
            <ul class="list-group list-group-striped">
              <li class="list-group-item">
                <svg-icon icon-class="user" />用户名称
                <div class="pull-right">{{ state.user.userName }}</div>
              </li>
              <li class="list-group-item">
                <svg-icon icon-class="phone" />手机号码
                <div class="pull-right">{{ state.user.phonenumber }}</div>
              </li>
              <li class="list-group-item">
                <svg-icon icon-class="email" />用户邮箱
                <div class="pull-right">{{ state.user.email }}</div>
              </li>
              <li class="list-group-item">
                <svg-icon icon-class="tree" />所属部门
                <div class="pull-right" v-if="state.user.dept">
                  {{ state.user.dept.deptName }} / {{ state.postGroup }}
                </div>
              </li>
              <li class="list-group-item">
                <svg-icon icon-class="peoples" />所属角色
                <div class="pull-right">{{ state.roleGroup }}</div>
              </li>
              <li class="list-group-item">
                <svg-icon icon-class="date" />创建日期
                <div class="pull-right">{{ parseTime(state.user.createTime) || '-' }}</div>
              </li>
            </ul>
          </div>
        </el-card>
      </el-col>
      <el-col :span="18" :xs="24">
        <el-card>
          <template v-slot:header>
            <div class="clearfix">
              <span>基本资料</span>
            </div>
          </template>
          <el-tabs v-model="selectedTab">
            <el-tab-pane label="基本资料" name="userinfo">
              <user-info :user="state.user" />
            </el-tab-pane>
            <el-tab-pane label="修改密码" name="resetPwd">
              <reset-pwd />
            </el-tab-pane>
            <el-tab-pane label="时区设置" name="timezone">
              <timezone-settings :user="state.user" @saved="state.user.timeZone = $event" />
            </el-tab-pane>
          </el-tabs>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：页面 / 系统管理 / 用户 / 个人资料 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {String} selectedTab - 选中页签
 * @data {Object} state       - 状态
 *
 * 事件说明：
 * @event getUser - 获取用户
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import userAvatar from './userAvatar'
import userInfo from './userInfo'
import resetPwd from './resetPwd'
import timezoneSettings from './timezoneSettings.vue'
import useUserStore from '@/store/modules/user'
import { getUserProfile } from '@/api/system/user'
export default
{
  name: 'Profile',
  components:
  {
    userAvatar,
    userInfo,
    resetPwd,
    timezoneSettings,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.selectedTab = 'userinfo'
    componentData.state = {
      user: {},
      roleGroup: {},
      postGroup: {},
    }
    return componentData
  },
  /**
   * 处理组件挂载
   */
  mounted()
  {
    const activeTab = this.$route.params && this.$route.params.activeTab
    if (activeTab)
    {
      this.selectedTab = activeTab
    }
    this.getUser()
  },
  methods:
  {
    /**
     * 获取用户
     */
    getUser()
    {
      getUserProfile().then((response) =>
      {
        this.state.user = response.data
        useUserStore().applyTimezone(response.data.timeZone)
        this.state.roleGroup = response.roleGroup
        this.state.postGroup = response.postGroup
      })
    },
  },
}
</script>
