<style lang="scss" scoped>
.file-action-disabled-wrapper { display: inline-flex; margin-left: 12px; vertical-align: middle; align-items: center; }
</style>

<template>
  <!-- 列表与表格数据 -->
  <el-table
    v-loading="loading"
    :data="fileList"
    @selection-change="$emit('selection-change', $event)">
    <el-table-column
      type="selection"
      width="50"
      align="center" />
    <!-- 原始文件名 -->
    <el-table-column
      label="原始文件名"
      align="left"
      prop="originalName"
      min-width="200"
      :show-overflow-tooltip="true" />
    <!-- 访问类型 -->
    <el-table-column
      label="访问类型"
      align="center"
      prop="accessType"
      width="110">
      <template #default="scope">
        <el-tag v-if="scope.row.accessType === 'public'" type="success">公开</el-tag>
        <el-tag v-else type="warning">受保护</el-tag>
      </template>
    </el-table-column>
    <!-- 扩展名 -->
    <el-table-column
      label="扩展名"
      align="center"
      prop="extension"
      width="90" />
    <!-- 文件大小 -->
    <el-table-column
      label="文件大小"
      align="right"
      prop="fileSize"
      width="120">
      <template #default="scope">{{ formatFileSize(scope.row.fileSize) }}</template>
    </el-table-column>
    <!-- 上传用户 -->
    <el-table-column
      label="上传用户"
      align="center"
      prop="createBy"
      width="120"
      :show-overflow-tooltip="true" />
    <!-- 所有者 -->
    <el-table-column
      label="所有者"
      align="center"
      prop="ownerName"
      width="120"
      :show-overflow-tooltip="true">
      <template #default="scope">
        {{ scope.row.ownerName || scope.row.ownerUserId || '-' }}
      </template>
    </el-table-column>
    <!-- 所属部门 -->
    <el-table-column
      label="所属部门"
      align="center"
      prop="deptName"
      width="140"
      :show-overflow-tooltip="true">
      <template #default="scope"> {{ scope.row.deptName || scope.row.deptId || '-' }} </template>
    </el-table-column>
    <!-- 文件有效期 -->
    <el-table-column
      label="文件有效期"
      align="center"
      prop="expireTime"
      width="150">
      <template #default="scope">
        <el-tag :type="expirationTagType(scope.row.expireTime)" effect="plain">
          {{ expirationLabel(scope.row.expireTime) }}
        </el-tag>
      </template>
    </el-table-column>
    <!-- ACL -->
    <el-table-column
      label="ACL"
      align="center"
      width="130">
      <template #default="scope">
        <el-tooltip
          v-if="scope.row.aclNearestExpireTime"
          :content="`最近过期：${parseTime(scope.row.aclNearestExpireTime)}`"
          placement="top">
          <el-tag
            :type="isAclExpiring(scope.row.aclNearestExpireTime) ? 'warning' : 'info'"
            effect="plain">
            {{ scope.row.aclEntryCount }} 项<span
                                             v-if="isAclExpiring(scope.row.aclNearestExpireTime)">
              · 即将过期</span>
          </el-tag>
        </el-tooltip>
        <span v-else>{{ scope.row.aclEntryCount || 0 }} 项</span>
      </template>
    </el-table-column>
    <!-- 业务引用 -->
    <el-table-column
      label="业务引用"
      align="center"
      prop="referenceCount"
      width="100">
      <template #default="scope">
        <el-button
          v-if="scope.row.referenceCount"
          link
          type="primary"
          @click="$emit('reference', scope.row)">
          {{ scope.row.referenceCount }} 项
        </el-button>
        <span v-else>0 项</span>
      </template>
    </el-table-column>
    <!-- 存储状态 -->
    <el-table-column
      label="存储状态"
      align="center"
      prop="storageStatus"
      width="110">
      <template #default="scope">
        <el-tag :type="storageStatusTagType(scope.row.storageStatus)" effect="plain">
          {{ storageStatusLabel(scope.row.storageStatus) }}
        </el-tag>
      </template>
    </el-table-column>
    <!-- 上传时间 -->
    <el-table-column
      label="上传时间"
      align="center"
      prop="createTime"
      width="180">
      <template #default="scope">{{ parseTime(scope.row.createTime) }}</template>
    </el-table-column>
    <!-- 状态 -->
    <el-table-column
      label="状态"
      align="center"
      prop="status"
      width="90">
      <template #default="scope">
        <el-tag v-if="scope.row.status === 'active'" type="success">正常</el-tag>
        <el-tag v-else-if="scope.row.status === 'deleted'" type="info">
          已删除
        </el-tag>
        <el-tag v-else type="warning">清理中</el-tag>
      </template>
    </el-table-column>
    <!-- 操作 -->
    <el-table-column
      label="操作"
      align="center"
      class-name="small-padding fixed-width"
      width="250"
      fixed="right">
      <template #default="scope">
        <el-tooltip content="详细" placement="top">
          <el-button
            link
            type="primary"
            icon="View"
            v-hasPermi="['system:file:query']"
            @click="$emit('view', scope.row)" />
        </el-tooltip>
        <el-tooltip
          v-if="scope.row.status === 'active'"
          content="下载"
          placement="top">
          <el-button
            link
            type="primary"
            icon="Download"
            v-hasPermi="['system:file:download']"
            @click="$emit('download', scope.row)" />
        </el-tooltip>
        <el-tooltip
          v-if="getScopeVisible(scope)"
          content="授权"
          placement="top">
          <el-button
            link
            type="primary"
            icon="Lock"
            v-hasPermi="['system:file:edit']"
            @click="$emit('acl', scope.row)" />
        </el-tooltip>
        <el-tooltip
          v-if="scope.row.status === 'active'"
          content="转移"
          placement="top">
          <el-button
            link
            type="primary"
            icon="Switch"
            v-hasPermi="['system:file:transfer']"
            @click="$emit('transfer', scope.row)" />
        </el-tooltip>
        <el-tooltip content="审计" placement="top">
          <el-button
            link
            type="primary"
            icon="Tickets"
            v-hasPermi="['system:file:query']"
            @click="$emit('audit', scope.row)" />
        </el-tooltip>
        <el-tooltip
          v-if="getScopeVisible2(scope)"
          content="存在业务引用，无法删除"
          placement="top">
          <span class="file-action-disabled-wrapper">
            <el-button
              link
              type="danger"
              icon="Delete"
              disabled
              v-hasPermi="['system:file:remove']" />
          </span>
        </el-tooltip>
        <el-tooltip
          v-else-if="scope.row.status === 'active'"
          content="删除"
          placement="top">
          <el-button
            link
            type="danger"
            icon="Delete"
            v-hasPermi="['system:file:remove']"
            @click="$emit('delete', scope.row)" />
        </el-tooltip>
        <el-tooltip
          v-if="scope.row.status === 'deleted'"
          content="恢复"
          placement="top">
          <el-button
            link
            type="success"
            icon="RefreshLeft"
            v-hasPermi="['system:file:restore']"
            @click="$emit('restore', scope.row)" />
        </el-tooltip>
        <el-tooltip
          v-if="scope.row.status !== 'active'"
          :content="scope.row.status === 'purging' ? '重试永久清理' : '永久清理'"
          placement="top">
          <el-button
            link
            type="danger"
            icon="DeleteFilled"
            v-hasPermi="['system:file:purge']"
            @click="$emit('purge', scope.row)" />
        </el-tooltip>
      </template>
    </el-table-column>
  </el-table>
</template>

<script>
/**
 * 组件名称：FileTable
 * 功能说明：页面 / 系统管理 / 文件 / 组件 / 文件表格组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Array}   fileList - 文件列表
 * @prop {Boolean} loading  - 加载状态
 *
 * 变量说明：
 * @data {Function} expirationLabel      - 模板使用的Expiration标签
 * @data {Function} expirationTagType    - 模板使用的Expiration标签类型
 * @data {Function} formatFileSize       - 模板使用的格式化文件大小
 * @data {Function} isAclExpiring        - 模板使用的是否访问权限Expiring
 * @data {Function} storageStatusLabel   - 模板使用的存储状态标签
 * @data {Function} storageStatusTagType - 模板使用的存储状态标签类型
 *
 * 事件说明：
 * @event getScopeVisible  - 计算组件-tooltip的显示条件
 * @event getScopeVisible2 - 计算组件-tooltip的显示条件
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import {
  expirationLabel,
  expirationTagType,
  formatFileSize,
  isAclExpiring,
  storageStatusLabel,
  storageStatusTagType,
} from './fileFormatters'
export default
{
  emits: [
    'selection-change',
    'view',
    'download',
    'reference',
    'acl',
    'transfer',
    'audit',
    'delete',
    'restore',
    'purge',
  ],
  props:
  {
    /**
     * 默认
     * @returns {Array} 处理后得到的列表
     */
    fileList: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.expirationLabel = expirationLabel
    componentData.expirationTagType = expirationTagType
    componentData.formatFileSize = formatFileSize
    componentData.isAclExpiring = isAclExpiring
    componentData.storageStatusLabel = storageStatusLabel
    componentData.storageStatusTagType = storageStatusTagType
    return componentData
  },
  methods:
  {
    /**
     * 计算组件-tooltip的显示条件
     * @param {unknown} scope - 模板作用域中的范围
     * @returns {unknown} 模板绑定结果
     */
    getScopeVisible(scope)
    {
      return scope.row.accessType === 'private' && scope.row.status === 'active'
    },
    /**
     * 计算组件-tooltip的显示条件
     * @param {unknown} scope - 模板作用域中的范围
     * @returns {unknown} 模板绑定结果
     */
    getScopeVisible2(scope)
    {
      return scope.row.status === 'active' && scope.row.referenceCount
    },
  },
}
</script>
