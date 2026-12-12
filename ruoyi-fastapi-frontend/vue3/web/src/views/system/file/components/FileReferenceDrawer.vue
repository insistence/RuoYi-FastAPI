<style lang="scss" scoped>
</style>

<template>
  <el-drawer
    v-model="visible"
    :title="`业务引用 - ${fileName}`"
    size="55%"
    append-to-body>
    <el-alert
      class="mb8"
      title="存在业务引用时文件不能移入回收站，请先在对应业务中解除文件引用。"
      type="warning"
      :closable="false"
      show-icon />
    <el-table v-loading="loading" :data="referenceList">
      <el-table-column
        label="业务类型"
        align="center"
        prop="businessType"
        width="130"
        :show-overflow-tooltip="true" />
      <el-table-column
        label="业务名称"
        align="left"
        prop="businessName"
        min-width="180"
        :show-overflow-tooltip="true">
        <template #default="scope">{{ scope.row.businessName || '-' }}</template>
      </el-table-column>
      <el-table-column
        label="业务ID"
        align="center"
        prop="businessId"
        min-width="160"
        :show-overflow-tooltip="true" />
      <el-table-column
        label="保留到期"
        align="center"
        prop="retentionExpireTime"
        width="180">
        <template #default="scope">
          {{ scope.row.retentionExpireTime ? parseTime(scope.row.retentionExpireTime) : '永久保留' }}
        </template>
      </el-table-column>
      <el-table-column
        label="来源"
        align="center"
        width="100">
        <template #default="scope">
          <el-tag
            v-if="scope.row.legacy"
            type="info"
            effect="plain">
            兼容字段
          </el-tag>
          <el-tag
            v-else
            type="success"
            effect="plain">引用关系</el-tag>
        </template>
      </el-table-column>
      <el-table-column
        label="登记人"
        align="center"
        prop="createBy"
        width="110"
        :show-overflow-tooltip="true">
        <template #default="scope">{{ scope.row.createBy || '-' }}</template>
      </el-table-column>
      <el-table-column
        label="登记时间"
        align="center"
        prop="createTime"
        width="180">
        <template #default="scope"> {{ parseTime(scope.row.createTime) || '-' }} </template>
      </el-table-column>
    </el-table>
  </el-drawer>
</template>

<script>
/**
 * 组件名称：FileReferenceDrawer
 * 功能说明：页面 / 系统管理 / 文件 / 组件 / 文件引用抽屉组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Boolean} visible       - 显示状态
 * @data {Boolean} loading       - 加载状态
 * @data {String}  fileName      - 文件名称
 * @data {Array}   referenceList - 引用列表
 *
 * 事件说明：
 * @event open - 打开
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { listFileReference } from '@/api/system/file'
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
    componentData.fileName = ''
    componentData.referenceList = []
    return componentData
  },
  methods:
  {
    /**
     * 打开
     * @param {Object} row - 行
     */
    open(row)
    {
      this.fileName = row.originalName
      this.visible = true
      this.loading = true
      listFileReference(row.fileId)
        .then((response) =>
        {
          this.referenceList = response.data
        })
        .finally(() =>
        {
          this.loading = false
        })
    },
  },
}
</script>
