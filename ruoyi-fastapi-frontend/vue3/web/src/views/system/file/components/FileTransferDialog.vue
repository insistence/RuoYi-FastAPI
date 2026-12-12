<style lang="scss" scoped>
.form-tip { width: 100%; margin-top: 4px; font-size: 12px; color: var(--el-text-color-secondary); line-height: 20px; }
</style>

<template>
  <el-dialog
    v-model="visible"
    :title="`转移文件 - ${fileName}`"
    width="620px"
    append-to-body>
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="100px">
      <el-form-item label="新所有者" prop="ownerUserId">
        <el-select
          v-model="form.ownerUserId"
          style="width: 100%"
          filterable
          remote
          clearable
          :loading="userLoading"
          :remote-method="searchUsers"
          placeholder="输入用户名称搜索"
          @visible-change="(visible) => visible && searchUsers('')"
          @change="handleUserChange">
          <el-option
            :key="item.subjectId"
            v-for="item in userOptions"
            :label="item.subjectName"
            :value="item.subjectId" />
        </el-select>
      </el-form-item>
      <el-form-item label="所属部门" prop="deptId">
        <el-tree-select
          v-model="form.deptId"
          style="width: 100%"
          :data="deptOptions"
          :props="{ value: 'id', label: 'label', children: 'children' }"
          value-key="id"
          placeholder="请选择所属部门"
          filterable
          clearable
          check-strictly
          :render-after-expand="false" />
      </el-form-item>
      <el-form-item label="上传人权限">
        <el-switch
          v-model="form.retainUploaderAccess"
          active-text="保留"
          inactive-text="移除" />
        <div class="form-tip">
          {{ form.retainUploaderAccess ? '原上传人继续拥有内置下载权限，匹配的显式拒绝仍可覆盖。' :
          '原上传人不再因上传身份获得下载权限，上传记录仍会保留。' }}
        </div>
      </el-form-item>
      <el-form-item label="转移原因" prop="reason">
        <el-input
          v-model="form.reason"
          type="textarea"
          :rows="3"
          maxlength="500"
          show-word-limit
          placeholder="请输入转移原因" />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button
          type="primary"
          :loading="saving"
          @click="submit">
          确 定
        </el-button>
        <el-button @click="visible = false">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
/**
 * 组件名称：FileTransferDialog
 * 功能说明：页面 / 系统管理 / 文件 / 组件 / 文件转移对话框组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Boolean} visible     - 显示状态
 * @data {Boolean} saving      - 保存中
 * @data {Boolean} userLoading - 用户加载状态
 * @data {String}  fileIds     - 文件标识集合
 * @data {String}  fileName    - 文件名称
 * @data {Array}   userOptions - 用户选项
 * @data {Array}   deptOptions - 部门选项
 * @data {Object}  form        - 表单
 * @data {Object}  rules       - 规则
 *
 * 事件说明：
 * @event open             - 打开
 * @event searchUsers      - 搜索用户集合
 * @event handleUserChange - 处理用户变更
 * @event submit           - 提交
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { getFileAclDeptTree, searchFileAclSubjects, transferFile } from '@/api/system/file'
export default
{
  emits: ['refresh'],
  expose: ['open'],
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.visible = false
    componentData.saving = false
    componentData.userLoading = false
    componentData.fileIds = ''
    componentData.fileName = ''
    componentData.userOptions = []
    componentData.deptOptions = []
    componentData.form = {
      ownerUserId: undefined,
      deptId: undefined,
      retainUploaderAccess: true,
      reason: undefined,
    }
    componentData.rules = markRaw({
      ownerUserId: [
        {
          required: true,
          message: '请选择新所有者',
          trigger: 'change',
        },
      ],
      deptId: [
        {
          required: true,
          message: '请选择所属部门',
          trigger: 'change',
        },
      ],
      reason: [
        {
          required: true,
          message: '请输入转移原因',
          trigger: 'blur',
        },
      ],
    })
    return componentData
  },
  methods:
  {
    /**
     * 打开
     * @param {Object} row - 行
     * @param {Array} selectedIds - 选中标识集合
     */
    open(row, selectedIds)
    {
      const isSingle = row?.fileId
      this.fileIds = isSingle ? row.fileId : selectedIds.join(',')
      this.fileName = isSingle ? row.originalName : `${selectedIds.length}个文件`
      Object.assign(this.form, {
        ownerUserId: undefined,
        deptId: undefined,
        retainUploaderAccess: true,
        reason: undefined,
      })
      this.userOptions = []
      this.visible = true
      nextTick(() => this.$refs.formRef?.clearValidate())
      getFileAclDeptTree().then((response) =>
      {
        this.deptOptions = response.data
      })
      this.searchUsers('')
    },
    /**
     * 搜索用户集合
     * @param {String} keyword - 关键词
     */
    searchUsers(keyword)
    {
      this.userLoading = true
      searchFileAclSubjects({
        subjectType: 'user',
        keyword,
      })
        .then((response) =>
        {
          this.userOptions = response.data
        })
        .finally(() =>
        {
          this.userLoading = false
        })
    },
    /**
     * 处理用户变更
     * @param {String|Number} userId - 用户标识
     */
    handleUserChange(userId)
    {
      const targetUser = this.userOptions.find((item) => item.subjectId === userId)
      if (targetUser?.deptId)
      {
        this.form.deptId = targetUser.deptId
      }
    },
    /**
     * 提交
     */
    submit()
    {
      this.$refs.formRef.validate((valid) =>
      {
        if (!valid) return
        this.saving = true
        transferFile(this.fileIds, this.form)
          .then(() =>
          {
            this.visible = false
            this.$emit('refresh')
            this.$modal.msgSuccess('文件转移成功')
          })
          .finally(() =>
          {
            this.saving = false
          })
      })
    },
  },
}
</script>
