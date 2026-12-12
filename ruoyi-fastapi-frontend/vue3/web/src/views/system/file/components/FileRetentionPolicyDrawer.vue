<style lang="scss" scoped>
</style>

<template>
  <!-- 文件保留策略 -->
  <el-drawer
    v-model="visible"
    title="文件保留策略"
    size="900px"
    append-to-body>
    <!-- 策略仅应用于后续新建或重建的业务引用；未配置或已停用的业务类型永久保留，既有引用不会被追溯修改。 -->
    <el-alert
      class="mb8"
      title="策略仅应用于后续新建或重建的业务引用；未配置或已停用的业务类型永久保留，既有引用不会被追溯修改。"
      type="info"
      :closable="false"
      show-icon />
    <!-- 布局与操作区域 -->
    <el-row class="mb8" :gutter="10">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="Plus"
          @click="handleAdd">
          新增
        </el-button>
      </el-col>
    </el-row>
    <!-- 列表与表格数据 -->
    <el-table v-loading="loading" :data="policyList">
      <!-- 业务类型 -->
      <el-table-column
        label="业务类型"
        align="center"
        prop="businessType"
        min-width="140"
        :show-overflow-tooltip="true" />
      <!-- 保留天数 -->
      <el-table-column
        label="保留天数"
        align="center"
        prop="retentionDays"
        width="100" />
      <!-- 状态 -->
      <el-table-column
        label="状态"
        align="center"
        prop="status"
        width="90">
        <template #default="scope">
          <el-tag :type="scope.row.status === '0' ? 'success' : 'info'">
            {{ scope.row.status === '0' ? '启用' : '停用' }}
          </el-tag>
        </template>
      </el-table-column>
      <!-- 备注 -->
      <el-table-column
        label="备注"
        align="left"
        prop="remark"
        min-width="160"
        :show-overflow-tooltip="true">
        <template #default="scope">{{ scope.row.remark || '-' }}</template>
      </el-table-column>
      <!-- 更新时间 -->
      <el-table-column
        label="更新时间"
        align="center"
        prop="updateTime"
        width="180">
        <template #default="scope"> {{ parseTime(scope.row.updateTime) || '-' }} </template>
      </el-table-column>
      <!-- 操作 -->
      <el-table-column
        label="操作"
        align="center"
        width="90"
        fixed="right">
        <template #default="scope">
          <el-tooltip content="修改" placement="top">
            <el-button
              link
              type="primary"
              icon="Edit"
              @click="handleEdit(scope.row)" />
          </el-tooltip>
          <el-tooltip content="删除" placement="top">
            <el-button
              link
              type="danger"
              icon="Delete"
              @click="handleDelete(scope.row)" />
          </el-tooltip>
        </template>
      </el-table-column>
    </el-table>
  </el-drawer>

  <!-- 弹窗与表单操作 -->
  <el-dialog
    v-model="formOpen"
    :title="formTitle"
    width="520px"
    append-to-body>
    <!-- 表单与查询条件 -->
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="90px">
      <!-- 业务类型 -->
      <el-form-item label="业务类型" prop="businessType">
        <el-input
          v-model="form.businessType"
          :disabled="editing"
          maxlength="50"
          placeholder="请输入业务类型" />
      </el-form-item>
      <!-- 保留天数 -->
      <el-form-item label="保留天数" prop="retentionDays">
        <el-input-number
          v-model="form.retentionDays"
          style="width: 100%"
          controls-position="right"
          :min="1"
          :max="36500"
          :precision="0" />
      </el-form-item>
      <!-- 状态 -->
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="form.status">
          <el-radio value="0">启用</el-radio>
          <el-radio value="1">停用</el-radio>
        </el-radio-group>
      </el-form-item>
      <!-- 备注 -->
      <el-form-item label="备注" prop="remark">
        <el-input
          v-model="form.remark"
          type="textarea"
          :rows="3"
          maxlength="500"
          show-word-limit
          placeholder="请输入备注" />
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
        <el-button @click="formOpen = false">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
/**
 * 组件名称：FileRetentionPolicyDrawer
 * 功能说明：页面 / 系统管理 / 文件 / 组件 / 文件保留策略策略抽屉组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Boolean} visible    - 显示状态
 * @data {Boolean} loading    - 加载状态
 * @data {Array}   policyList - 策略列表
 * @data {Boolean} formOpen   - 表单打开状态
 * @data {Boolean} editing    - Editing
 * @data {Boolean} saving     - 保存中
 * @data {Object}  form       - 表单
 * @data {Object}  rules      - 规则
 *
 * 事件说明：
 * @event open         - 打开
 * @event getList      - 查询列表数据
 * @event resetForm    - 重置表单
 * @event handleAdd    - 处理新增
 * @event handleEdit   - 处理编辑
 * @event submit       - 提交
 * @event handleDelete - 处理删除
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import {
  addFileRetentionPolicy,
  delFileRetentionPolicy,
  listFileRetentionPolicy,
  updateFileRetentionPolicy,
} from '@/api/system/file'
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
    componentData.policyList = []
    componentData.formOpen = false
    componentData.editing = false
    componentData.saving = false
    componentData.form = {
      businessType: undefined,
      retentionDays: 30,
      status: '0',
      remark: undefined,
    }
    componentData.rules = markRaw({
      businessType: [
        {
          required: true,
          message: '请输入业务类型',
          trigger: 'blur',
        },
      ],
      retentionDays: [
        {
          required: true,
          message: '请输入保留天数',
          trigger: 'blur',
        },
      ],
    })
    return componentData
  },
  computed:
  {
    /**
     * 表单标题
     * @returns {String} 处理后得到的文本
     */
    formTitle()
    {
      return this.editing ? '修改文件保留策略' : '新增文件保留策略'
    },
  },
  methods:
  {
    /**
     * 打开
     */
    open()
    {
      this.visible = true
      this.getList()
    },
    /**
     * 查询列表数据
     */
    getList()
    {
      this.loading = true
      listFileRetentionPolicy()
        .then((response) =>
        {
          this.policyList = response.data
        })
        .finally(() =>
        {
          this.loading = false
        })
    },
    /**
     * 重置表单
     */
    resetForm()
    {
      Object.assign(this.form, {
        businessType: undefined,
        retentionDays: 30,
        status: '0',
        remark: undefined,
      })
      nextTick(() => this.$refs.formRef?.clearValidate())
    },
    /**
     * 处理新增
     */
    handleAdd()
    {
      this.editing = false
      this.resetForm()
      this.formOpen = true
    },
    /**
     * 处理编辑
     * @param {Object} row - 行
     */
    handleEdit(row)
    {
      this.editing = true
      Object.assign(this.form, {
        businessType: row.businessType,
        retentionDays: row.retentionDays,
        status: row.status,
        remark: row.remark,
      })
      this.formOpen = true
      nextTick(() => this.$refs.formRef?.clearValidate())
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
        const submitRequest = this.editing
          ? updateFileRetentionPolicy(this.form)
          : addFileRetentionPolicy(this.form)
        submitRequest
          .then(() =>
          {
            this.$modal.msgSuccess(this.editing ? '修改成功' : '新增成功')
            this.formOpen = false
            this.getList()
          })
          .finally(() =>
          {
            this.saving = false
          })
      })
    },
    /**
     * 处理删除
     * @param {Object} row - 行
     */
    handleDelete(row)
    {
      this.$modal
        .confirm(`是否确认删除业务类型“${row.businessType}”的保留策略?`)
        .then(() => delFileRetentionPolicy(row.businessType))
        .then(() =>
        {
          this.$modal.msgSuccess('删除成功')
          this.getList()
        })
        .catch(() =>
        {
        })
    },
  },
}
</script>
