<style lang="scss" scoped>
</style>

<template>
  <el-form
    ref="pwdRef"
    :model="user"
    :rules="rules"
    label-width="80px">
    <el-form-item label="旧密码" prop="oldPassword">
      <el-input
        v-model="user.oldPassword"
        placeholder="请输入旧密码"
        type="password"
        show-password />
    </el-form-item>
    <el-form-item
      label="新密码"
      prop="newPassword"
      :rules="infoPwdValidator">
      <el-input
        v-model="user.newPassword"
        placeholder="请输入新密码"
        type="password"
        show-password />
    </el-form-item>
    <el-form-item label="确认密码" prop="confirmPassword">
      <el-input
        v-model="user.confirmPassword"
        placeholder="请确认新密码"
        type="password"
        show-password />
    </el-form-item>
    <el-form-item>
      <el-button type="primary" @click="submit">保存</el-button>
      <el-button type="danger" @click="close">关闭</el-button>
    </el-form-item>
  </el-form>
</template>

<script>
/**
 * 组件名称：resetPwd
 * 功能说明：页面 / 系统管理 / 用户 / 个人资料 / 重置密码组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Array}  infoPwdValidator - 信息密码校验器
 * @data {Object} user             - 用户
 * @data {Object} rules            - 规则
 *
 * 事件说明：
 * @event equalToPassword - 校验两次密码是否一致
 * @event submit          - 提交按钮
 * @event close           - 关闭按钮
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { usePasswordRule } from '@/utils/passwordRule'
import { updateUserPwd } from '@/api/system/user'
export default
{
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    const { infoPwdValidator } = usePasswordRule()
    componentData.infoPwdValidator = infoPwdValidator
    componentData.user = {
      oldPassword: undefined,
      newPassword: undefined,
      confirmPassword: undefined,
    }
    componentData.rules = {
      oldPassword: [
        {
          required: true,
          message: '旧密码不能为空',
          trigger: 'blur',
        },
      ],
      confirmPassword: [
        {
          required: true,
          message: '确认密码不能为空',
          trigger: 'blur',
        },
        {
          required: true,
          validator: this.equalToPassword,
          trigger: 'blur',
        },
      ],
    }
    return componentData
  },
  methods:
  {
    /**
     * 校验两次密码是否一致
     * @param {Object} rule - 规则
     * @param {unknown} value - 值
     * @param {Function} callback - 回调
     */
    equalToPassword(rule, value, callback)
    {
      if (this.user.newPassword !== value)
      {
        callback(new Error('两次输入的密码不一致'))
      }
      else
      {
        callback()
      }
    },
    /**
     * 提交按钮
     */
    submit()
    {
      this.$refs.pwdRef.validate((valid) =>
      {
        if (valid)
        {
          updateUserPwd(this.user.oldPassword, this.user.newPassword).then(() =>
          {
            this.$modal.msgSuccess('修改成功')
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
