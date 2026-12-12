<style lang="scss" scoped>
.file-descriptions :deep(.el-descriptions__label) { white-space: nowrap; }
.file-descriptions :deep(.el-descriptions__content) { overflow-wrap: anywhere; word-break: break-word; }
.file-hash { font-family: monospace; word-break: break-all; }
</style>

<template>
  <!-- 文件详细信息 -->
  <el-dialog
    v-model="open"
    title="文件详细信息"
    width="820px"
    append-to-body>
    <el-descriptions
      class="file-descriptions"
      :column="2"
      border
      label-width="110px">
      <!-- 文件ID -->
      <el-descriptions-item label="文件ID" :span="2">
        {{ detail.fileId }}
      </el-descriptions-item>
      <!-- 原始文件名 -->
      <el-descriptions-item label="原始文件名"> {{ detail.originalName }} </el-descriptions-item>
      <!-- 存储文件名 -->
      <el-descriptions-item label="存储文件名"> {{ detail.storedName }} </el-descriptions-item>
      <!-- 访问类型 -->
      <el-descriptions-item label="访问类型">
        {{ accessTypeLabel(detail.accessType) }}
      </el-descriptions-item>
      <!-- 文件状态 -->
      <el-descriptions-item label="文件状态"> {{ statusLabel(detail.status) }} </el-descriptions-item>
      <!-- 上传用户 -->
      <el-descriptions-item label="上传用户"> {{ detail.createBy || '-' }} </el-descriptions-item>
      <!-- 上传用户ID -->
      <el-descriptions-item label="上传用户ID">
        {{ detail.uploadUserId || '-' }}
      </el-descriptions-item>
      <!-- 上传人权限 -->
      <el-descriptions-item label="上传人权限">
        <el-tag
          v-if="detailVisible"
          :type="uploaderPermissionTagType(detail)"
          effect="plain">
          {{ uploaderPermissionLabel(detail) }}
        </el-tag>
        <span v-else>{{ uploaderPermissionLabel(detail) }}</span>
      </el-descriptions-item>
      <!-- 所有者 -->
      <el-descriptions-item label="所有者">
        {{ detail.ownerName || detail.ownerUserId || '-' }}
      </el-descriptions-item>
      <!-- 所属部门 -->
      <el-descriptions-item label="所属部门">
        {{ detail.deptName || detail.deptId || '-' }}
      </el-descriptions-item>
      <!-- 存储状态 -->
      <el-descriptions-item label="存储状态">
        {{ storageStatusLabel(detail.storageStatus) }}
      </el-descriptions-item>
      <!-- ACL数量 -->
      <el-descriptions-item label="ACL数量"> {{ detail.aclEntryCount || 0 }} </el-descriptions-item>
      <!-- 业务引用 -->
      <el-descriptions-item label="业务引用">
        <el-button
          v-if="detail.referenceCount"
          link
          type="primary"
          @click="$emit('reference', detail)">
          {{ detail.referenceCount }} 项
        </el-button>
        <span v-else>0 项</span>
      </el-descriptions-item>
      <!-- 权限版本 -->
      <el-descriptions-item label="权限版本"> {{ detail.aclVersion ?? '-' }} </el-descriptions-item>
      <!-- 文件大小 -->
      <el-descriptions-item label="文件大小">
        {{ formatFileSize(detail.fileSize) }}
      </el-descriptions-item>
      <!-- 内容类型 -->
      <el-descriptions-item label="内容类型"> {{ detail.contentType || '-' }} </el-descriptions-item>
      <!-- 扩展名 -->
      <el-descriptions-item label="扩展名"> {{ detail.extension || '-' }} </el-descriptions-item>
      <!-- 上传时间 -->
      <el-descriptions-item label="上传时间">
        {{ parseTime(detail.createTime) }}
      </el-descriptions-item>
      <!-- 过期时间 -->
      <el-descriptions-item label="过期时间">
        {{ parseTime(detail.expireTime) || '-' }}
      </el-descriptions-item>
      <!-- 移入回收站 -->
      <el-descriptions-item label="移入回收站">
        {{ parseTime(detail.deletedTime) || '-' }}
      </el-descriptions-item>
      <!-- 存储相对路径 -->
      <el-descriptions-item label="存储相对路径" :span="2">
        {{ detail.storageKey }}
      </el-descriptions-item>
      <!-- SHA-256 -->
      <el-descriptions-item label="SHA-256" :span="2">
        <span class="file-hash">{{ detail.fileHash }}</span>
      </el-descriptions-item>
    </el-descriptions>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="open = false">关 闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
/**
 * 组件名称：FileDetailDialog
 * 功能说明：页面 / 系统管理 / 文件 / 组件 / 文件详情对话框组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Object}  detail     - 详情
 * @prop {Boolean} modelValue - 模型值
 *
 * 变量说明：
 * @data {Function} accessTypeLabel    - 模板使用的访问类型标签
 * @data {Function} formatFileSize     - 模板使用的格式化文件大小
 * @data {Function} statusLabel        - 模板使用的状态标签
 * @data {Function} storageStatusLabel - 模板使用的存储状态标签
 *
 * 事件说明：
 * @event uploaderPermissionLabel   - 上传人权限标签
 * @event uploaderPermissionTagType - 上传人权限标签类型
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { accessTypeLabel, formatFileSize, statusLabel, storageStatusLabel } from './fileFormatters'
export default
{
  emits: ['reference', 'update:modelValue'],
  props:
  {
    /**
     * 默认
     * @returns {Object} 处理后得到的对象
     */
    detail: { type: Object, default: () => ({}) },
    modelValue: { type: Boolean, default: false },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.accessTypeLabel = accessTypeLabel
    componentData.formatFileSize = formatFileSize
    componentData.statusLabel = statusLabel
    componentData.storageStatusLabel = storageStatusLabel
    return componentData
  },
  computed:
  {
    open:
    {
      /**
       * 读取 open 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.$props.modelValue
      },
      /**
       * 更新 open 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.$emit('update:modelValue', value)
      },
    },
    /**
     * 计算组件-标签的显示条件
     * @returns {unknown} 模板绑定结果
     */
    detailVisible()
    {
      return this.detail.accessType === 'private' && this.detail.uploadUserId
    },
  },
  methods:
  {
    /**
     * 上传人权限标签
     * @param {File|Object} file - 文件
     * @returns {String} 处理后得到的文本
     */
    uploaderPermissionLabel(file)
    {
      if (file.accessType !== 'private')
      {
        return '公开文件无需单独授权'
      }
      if (!file.uploadUserId)
      {
        return '未记录上传人'
      }
      const accessEnabled =
        file.uploaderAccessEnabled === '1' || file.uploaderAccessEnabled === true
      if (file.uploadUserId === file.ownerUserId)
      {
        return accessEnabled ? '兼容访问已保留；同时为所有者' : '兼容访问已移除；仍通过所有者访问'
      }
      return accessEnabled ? '已保留，显式拒绝可覆盖' : '已移除，不再因上传身份放行'
    },
    /**
     * 上传人权限标签类型
     * @param {File|Object} file - 文件
     * @returns {String} 处理后得到的文本
     */
    uploaderPermissionTagType(file)
    {
      if (file.uploaderAccessEnabled !== '1' && file.uploaderAccessEnabled !== true)
      {
        return 'info'
      }
      return file.uploadUserId === file.ownerUserId ? 'primary' : 'warning'
    },
  },
}
</script>
