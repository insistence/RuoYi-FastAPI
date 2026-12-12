<style lang="scss" scoped>
</style>

<template>
  <!-- 用户信息详情 -->
  <el-drawer
    class="detail-drawer"
    v-model="visible"
    title="用户信息详情"
    direction="rtl"
    size="68%"
    append-to-body
    :before-close="handleClose">
    <div class="drawer-content" v-loading="loading">
      <!-- 基本信息 -->
      <h4 class="section-header">基本信息</h4>
      <!-- 布局与操作区域 -->
      <el-row class="mb8" :gutter="20">
        <el-col :span="12">
          <div class="info-item">
            <label class="info-label">用户名称：</label>
            <span class="info-value plaintext">{{ info.nickName }}</span>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="info-item">
            <label class="info-label">归属部门：</label>
            <span class="info-value plaintext">{{ info.dept && info.dept.deptName }}</span>
          </div>
        </el-col>
      </el-row>
      <!-- 布局与操作区域 -->
      <el-row class="mb8" :gutter="20">
        <el-col :span="12">
          <div class="info-item">
            <label class="info-label">手机号码：</label>
            <span class="info-value plaintext">{{ info.phonenumber }}</span>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="info-item">
            <label class="info-label">邮箱：</label>
            <span class="info-value plaintext">{{ info.email }}</span>
          </div>
        </el-col>
      </el-row>
      <!-- 布局与操作区域 -->
      <el-row class="mb8" :gutter="20">
        <el-col :span="12">
          <div class="info-item">
            <label class="info-label">登录账号：</label>
            <span class="info-value plaintext">{{ info.userName }}</span>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="info-item">
            <label class="info-label">用户状态：</label>
            <span class="info-value plaintext">
              <el-tag size="small" :type="info.status === '0' ? 'success' : 'danger'">{{ info.status === '0' ? '正常' : '停用' }}</el-tag>
            </span>
          </div>
        </el-col>
      </el-row>
      <!-- 布局与操作区域 -->
      <el-row class="mb8" :gutter="20">
        <el-col :span="12">
          <div class="info-item">
            <label class="info-label">岗位：</label>
            <span class="info-value plaintext">{{ postNames || '无岗位' }}</span>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="info-item">
            <label class="info-label">用户性别：</label>
            <span class="info-value plaintext">{{ sexLabel }}</span>
          </div>
        </el-col>
      </el-row>
      <!-- 布局与操作区域 -->
      <el-row class="mb8" :gutter="20">
        <el-col :span="24">
          <div class="info-item full-width">
            <label class="info-label">角色：</label>
            <span class="info-value plaintext">{{ roleNames || '无角色' }}</span>
          </div>
        </el-col>
      </el-row>
      <!-- 其他信息 -->
      <h4 class="section-header">其他信息</h4>
      <!-- 布局与操作区域 -->
      <el-row class="mb8" :gutter="20">
        <el-col :span="12">
          <div class="info-item">
            <label class="info-label">创建者：</label>
            <span class="info-value plaintext">{{ info.createBy }}</span>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="info-item">
            <label class="info-label">创建时间：</label>
            <span class="info-value plaintext">{{ parseTime(info.createTime) }}</span>
          </div>
        </el-col>
      </el-row>
      <!-- 布局与操作区域 -->
      <el-row class="mb8" :gutter="20">
        <el-col :span="12">
          <div class="info-item">
            <label class="info-label">更新者：</label>
            <span class="info-value plaintext">{{ info.updateBy }}</span>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="info-item">
            <label class="info-label">更新时间：</label>
            <span class="info-value plaintext">{{ parseTime(info.updateTime) }}</span>
          </div>
        </el-col>
      </el-row>
      <!-- 布局与操作区域 -->
      <el-row class="mb8" :gutter="20">
        <el-col :span="12">
          <div class="info-item">
            <label class="info-label">最后登录IP：</label>
            <span class="info-value plaintext">{{ info.loginIp }}</span>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="info-item">
            <label class="info-label">最后登录时间：</label>
            <span class="info-value plaintext">{{ parseTime(info.loginDate) }}</span>
          </div>
        </el-col>
      </el-row>
      <!-- 布局与操作区域 -->
      <el-row class="mb8" :gutter="20">
        <el-col :span="24">
          <div class="info-item full-width">
            <label class="info-label">备注：</label>
            <span class="info-value plaintext">{{ info.remark }}</span>
          </div>
        </el-col>
      </el-row>
    </div>
  </el-drawer>
</template>

<script>
/**
 * 组件名称：view
 * 功能说明：页面 / 系统管理 / 用户 / 查看组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Boolean} visible     - 显示状态
 * @data {Boolean} loading     - 加载状态
 * @data {Object}  info        - 信息
 * @data {Array}   postOptions - 岗位选项
 * @data {Array}   roleOptions - 角色选项
 * @data {Array}   sysUserSex  - 用户性别字典
 *
 * 事件说明：
 * @event open        - 打开
 * @event handleClose - 处理关闭
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { getUser } from '@/api/system/user'
export default
{
  expose: ['open'],
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.visible = false
    componentData.loading = false
    componentData.info = {}
    componentData.postOptions = []
    componentData.roleOptions = []
    const { sys_user_sex: sysUserSex } = this.useDict('sys_user_sex')
    componentData.sysUserSex = sysUserSex
    return componentData
  },
  computed:
  {
    /**
     * 性别标签
     * @returns {unknown} 当前处理结果
     */
    sexLabel()
    {
      return this.selectDictLabel(this.sysUserSex, this.info.sex) || '-'
    },
    /**
     * 岗位名称集合
     * @returns {unknown} 当前处理结果
     */
    postNames()
    {
      if (!this.postOptions.length || !this.info.postIds) return ''
      return (
        this.postOptions
          .filter((p) => this.info.postIds?.includes(p.postId))
          .map((p) => p.postName)
          .join('、') || ''
      )
    },
    /**
     * 角色名称集合
     * @returns {unknown} 当前处理结果
     */
    roleNames()
    {
      if (!this.roleOptions.length || !this.info.roleIds) return ''
      return (
        this.roleOptions
          .filter((r) => this.info.roleIds?.includes(r.roleId))
          .map((r) => r.roleName)
          .join('、') || ''
      )
    },
  },
  methods:
  {
    /**
     * 打开
     * @param {String|Number} userId - 用户标识
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async open(userId)
    {
      this.visible = true
      this.loading = true
      try
      {
        const res = await getUser(userId)
        Object.assign(this.info, res.data || {})
        this.postOptions = res.posts || []
        this.roleOptions = res.roles || []
        this.info.postIds = res.postIds || []
        this.info.roleIds = res.roleIds || []
      }
      catch (error)
      {
        console.error('获取用户信息失败:', error)
      }
      finally
      {
        this.loading = false
      }
    },
    /**
     * 处理关闭
     */
    handleClose()
    {
      this.visible = false
    },
  },
}
</script>
