<style lang="scss" scoped>
</style>

<template>
  <el-form
    ref="userRef"
    :model="form"
    :rules="rules"
    label-width="80px">
    <el-form-item label="用户昵称" prop="nickName">
      <el-input v-model="form.nickName" maxlength="30" />
    </el-form-item>
    <el-form-item label="手机号码" prop="phonenumber">
      <el-input v-model="form.phonenumber" maxlength="11" />
    </el-form-item>
    <el-form-item label="邮箱" prop="email">
      <el-input v-model="form.email" maxlength="50" />
    </el-form-item>
    <el-form-item label="性别">
      <el-radio-group v-model="form.sex">
        <el-radio value="0">男</el-radio>
        <el-radio value="1">女</el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item>
      <el-button type="primary" @click="submit">保存</el-button>
      <el-button type="danger" @click="close">关闭</el-button>
    </el-form-item>
  </el-form>
</template>

<script>
/**
 * 组件名称：userInfo
 * 功能说明：页面 / 系统管理 / 用户 / 个人资料 / 用户信息组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Object} user - 用户
 *
 * 变量说明：
 * @data {Object} form  - 表单
 * @data {Object} rules - 规则
 *
 * 事件说明：
 * @event submit - 提交按钮
 * @event close  - 关闭按钮
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { updateUserProfile } from '@/api/system/user'
export default
{
  props:
  {
    user: { type: Object },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.form = {}
    componentData.rules = {
      nickName: [
        {
          required: true,
          message: '用户昵称不能为空',
          trigger: 'blur',
        },
      ],
      email: [
        {
          required: true,
          message: '邮箱地址不能为空',
          trigger: 'blur',
        },
        {
          type: 'email',
          message: '请输入正确的邮箱地址',
          trigger: ['blur', 'change'],
        },
      ],
      phonenumber: [
        {
          required: true,
          message: '手机号码不能为空',
          trigger: 'blur',
        },
        {
          pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
          message: '请输入正确的手机号码',
          trigger: 'blur',
        },
      ],
    }
    return componentData
  },
  computed:
  {
    /**
     * 提供 $props.user 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource1()
    {
      return this.$props.user
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 $props.user 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return ((user) =>
        {
          if (user)
          {
            this.form = {
              nickName: user.nickName,
              phonenumber: user.phonenumber,
              email: user.email,
              sex: user.sex,
            }
          }
        })(newValue, oldValue, onCleanup)
      },
      immediate: true,
    },
  },
  methods:
  {
    /**
     * 提交按钮
     */
    submit()
    {
      this.$refs.userRef.validate((valid) =>
      {
        if (valid)
        {
          updateUserProfile(this.form).then(() =>
          {
            this.$modal.msgSuccess('修改成功')
            this.$props.user.phonenumber = this.form.phonenumber
            this.$props.user.email = this.form.email
          })
        }
      })
    },
    /**
     * 关闭按钮
     */
    close()
    {
      this.$tab.closePage()
    },
  },
}
</script>
