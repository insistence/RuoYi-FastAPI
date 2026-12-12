<style lang="scss" scoped>
.permission-section { margin-bottom: 20px; }
.permission-section__header { display: flex; margin: 18px 0 8px; align-items: center; justify-content: space-between; }
.permission-section__title { font-size: 15px; font-weight: 600; color: var(--el-text-color-primary); }
</style>

<template>
  <!-- 抽屉详情与操作 -->
  <el-drawer
    v-model="visible"
    :title="drawerTitle"
    size="70%"
    append-to-body
    :close-on-click-modal="!saving">
    <el-alert
      class="mb8"
      :title=" batchMode ? '批量操作仅覆盖所选文件的显式授权；内置权限仍按各文件规则生效。' : '内置权限只读展示；管理员和所有者不可被拒绝，启用的上传人权限可被匹配的显式拒绝覆盖。' "
      type="info"
      :closable="false"
      show-icon />
    <div class="permission-section" v-if="!batchMode">
      <div class="permission-section__title">内置权限</div>
      <!-- 列表与表格数据 -->
      <el-table
        v-loading="loading"
        :data="builtinPermissions"
        border>
        <el-table-column
          label="权限来源"
          align="center"
          width="110">
          <template #default="scope">
            <el-tag :type="builtinSourceType(scope.row.source)" effect="plain">
              {{ builtinSourceLabel(scope.row.source) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
          label="权限主体"
          align="center"
          min-width="180">
          <template #default="scope">
            {{ scope.row.subjectName || scope.row.subjectId || '-' }}
          </template>
        </el-table-column>
        <el-table-column
          label="规则"
          align="center"
          width="110">
          <template #default="scope">
            <el-tag :type="scope.row.enabled ? 'success' : 'info'" effect="plain">
              {{ scope.row.enabled ? '允许下载' : '已移除' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
          label="拒绝覆盖"
          align="center"
          width="135">
          <template #default="scope">
            <el-tag
              v-if="scope.row.enabled"
              :type="scope.row.denyOverridable ? 'warning' : 'info'"
              effect="plain">
              {{ scope.row.denyOverridable ? '可以覆盖' : '不可覆盖' }}
            </el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="description"
          label="权限说明"
          align="left"
          min-width="320"
          show-overflow-tooltip />
      </el-table>
    </div>
    <div class="permission-section__header">
      <span class="permission-section__title">显式授权</span>
      <el-button
        type="primary"
        plain
        icon="Plus"
        @click="addEntry">
        添加授权
      </el-button>
    </div>
    <!-- 列表与表格数据 -->
    <el-table v-loading="loading" :data="entries">
      <!-- 主体类型 -->
      <el-table-column
        label="主体类型"
        align="center"
        width="125">
        <template #default="scope">
          <el-select v-model="scope.row.subjectType" @change="handleSubjectTypeChange(scope.row)">
            <el-option label="用户" value="user" />
            <el-option label="角色" value="role" />
            <el-option label="部门" value="dept" />
          </el-select>
        </template>
      </el-table-column>
      <!-- 授权主体 -->
      <el-table-column
        label="授权主体"
        align="center"
        min-width="230">
        <template #default="scope">
          <el-tree-select
            v-model="scope.row.subjectId"
            v-if="scope.row.subjectType === 'dept'"
            style="width: 100%"
            :data="deptOptions"
            :props="{ value: 'id', label: 'label', children: 'children' }"
            value-key="id"
            placeholder="请选择部门"
            filterable
            clearable
            check-strictly
            :render-after-expand="false" />
          <el-select
            v-model="scope.row.subjectId"
            v-else
            style="width: 100%"
            filterable
            remote
            clearable
            :loading="scope.row.subjectLoading"
            :remote-method="(keyword) => searchSubjectOptions(scope.row, keyword)"
            placeholder="输入名称搜索"
            @visible-change="(visible) => handleSubjectVisible(scope.row, visible)">
            <el-option
              :key="item.subjectId"
              v-for="item in scope.row.subjectOptions"
              :label="item.subjectName"
              :value="item.subjectId" />
          </el-select>
        </template>
      </el-table-column>
      <!-- 规则 -->
      <el-table-column
        label="规则"
        align="center"
        width="120">
        <template #default="scope">
          <el-select v-model="scope.row.effect">
            <el-option label="允许下载" value="allow" />
            <el-option label="拒绝下载" value="deny" />
          </el-select>
        </template>
      </el-table-column>
      <!-- 包含下级部门 -->
      <el-table-column
        label="包含下级部门"
        align="center"
        width="125">
        <template #default="scope">
          <el-switch v-model="scope.row.includeChildren" v-if="scope.row.subjectType === 'dept'" />
          <span v-else>-</span>
        </template>
      </el-table-column>
      <!-- 有效期至 -->
      <el-table-column
        label="有效期至"
        align="center"
        width="310">
        <template #default="scope">
          <business-date-time-picker v-model="scope.row.expireTime" label="有效期至，留空为永久有效" />
        </template>
      </el-table-column>
      <!-- 操作 -->
      <el-table-column
        label="操作"
        align="center"
        width="70">
        <template #default="scope">
          <el-tooltip content="删除" placement="top">
            <el-button
              link
              type="danger"
              icon="Delete"
              @click="removeEntry(scope.$index)" />
          </el-tooltip>
        </template>
      </el-table-column>
    </el-table>
    <template #footer>
      <div class="dialog-footer">
        <el-button
          type="primary"
          :loading="saving"
          @click="submit">
          保 存
        </el-button>
        <el-button @click="visible = false">取 消</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script>
/**
 * 组件名称：FileAclDrawer
 * 功能说明：页面 / 系统管理 / 文件 / 组件 / 文件访问权限抽屉组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Boolean} visible            - 显示状态
 * @data {Boolean} loading            - 加载状态
 * @data {Boolean} saving             - 保存中
 * @data {String}  fileId             - 文件标识
 * @data {String}  fileName           - 文件名称
 * @data {String}  fileIds            - 文件标识集合
 * @data {Boolean} batchMode          - 批量模式
 * @data {Number}  batchCount         - 批量数量
 * @data {Number}  aclVersion         - 访问权限版本
 * @data {Array}   builtinPermissions - 内置权限
 * @data {Array}   entries            - Entries
 * @data {Array}   deptOptions        - 部门选项
 *
 * 事件说明：
 * @event open                    - 打开
 * @event builtinSourceLabel      - 内置来源标签
 * @event builtinSourceType       - 内置来源类型
 * @event addEntry                - 添加入口
 * @event removeEntry             - 移除入口
 * @event handleSubjectTypeChange - 处理主体类型变更
 * @event handleSubjectVisible    - 处理主体显示状态
 * @event searchSubjectOptions    - 搜索主体选项
 * @event submit                  - 提交
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import {
  batchSaveFileAcl,
  getFileAclDeptTree,
  listFileAcl,
  saveFileAcl,
  searchFileAclSubjects,
} from '@/api/system/file'
import { prepareTimeFields, serializeTimeFieldsForSubmit } from '@/utils/time'
import BusinessDateTimePicker from '@/components/BusinessDateTimePicker'
export default
{
  emits: ['refresh'],
  expose: ['open'],
  components:
  {
    BusinessDateTimePicker,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.visible = false
    componentData.loading = false
    componentData.saving = false
    componentData.fileId = ''
    componentData.fileName = ''
    componentData.fileIds = ''
    componentData.batchMode = false
    componentData.batchCount = 0
    componentData.aclVersion = 0
    componentData.builtinPermissions = []
    componentData.entries = []
    componentData.deptOptions = []
    return componentData
  },
  computed:
  {
    /**
     * 抽屉标题
     * @returns {String} 处理后得到的文本
     */
    drawerTitle()
    {
      return this.batchMode ? `批量授权 - ${this.batchCount}个文件` : `访问权限 - ${this.fileName}`
    },
  },
  methods:
  {
    /**
     * 打开
     * @param {Object} row - 行
     * @param {Array} selectedIds - 选中标识集合
     * @param {Array} selectedPrivateIds - 选中Private标识集合
     */
    open(row, selectedIds, selectedPrivateIds)
    {
      this.batchMode = !row?.fileId
      if (this.batchMode && !selectedPrivateIds.length)
      {
        this.$modal.msgWarning('请选择正常状态的受保护文件')
        return
      }
      this.fileId = row?.fileId || ''
      this.fileIds = this.batchMode ? selectedPrivateIds.join(',') : row.fileId
      this.batchCount = this.batchMode ? selectedPrivateIds.length : 0
      this.fileName = row?.originalName || ''
      if (this.batchMode && selectedPrivateIds.length < selectedIds.length)
      {
        this.$modal.msgWarning(
          `已忽略${selectedIds.length - selectedPrivateIds.length}个公开或非正常状态的文件`
        )
      }
      this.visible = true
      this.loading = true
      this.builtinPermissions = []
      if (this.batchMode)
      {
        this.aclVersion = 0
        this.entries = []
        getFileAclDeptTree()
          .then((response) =>
          {
            this.deptOptions = response.data
          })
          .finally(() =>
          {
            this.loading = false
          })
        return
      }
      Promise.all([listFileAcl(row.fileId), getFileAclDeptTree()])
        .then(([aclResponse, deptResponse]) =>
        {
          this.deptOptions = deptResponse.data
          this.aclVersion = aclResponse.data.aclVersion
          this.builtinPermissions = aclResponse.data.builtinPermissions || []
          this.entries = aclResponse.data.entries.map((item) =>
            prepareTimeFields(
              {
                subjectType: item.subjectType,
                subjectId: item.subjectId,
                effect: item.effect,
                includeChildren: item.includeChildren,
                expireTime: item.expireTime,
                subjectLoading: false,
                subjectOptions: [
                  {
                    subjectId: item.subjectId,
                    subjectName: item.subjectName,
                  },
                ],
              },
              ['expireTime']
            )
          )
        })
        .finally(() =>
        {
          this.loading = false
        })
    },
    /**
     * 内置来源标签
     * @param {unknown} source - 来源
     * @returns {unknown} 当前处理结果
     */
    builtinSourceLabel(source)
    {
      return (
        {
          admin: '平台管理员',
          owner: '文件所有者',
          uploader: '文件上传人',
        }[source] || source
      )
    },
    /**
     * 内置来源类型
     * @param {unknown} source - 来源
     * @returns {unknown} 当前处理结果
     */
    builtinSourceType(source)
    {
      return (
        {
          admin: 'danger',
          owner: 'primary',
          uploader: 'warning',
        }[source] || 'info'
      )
    },
    /**
     * 添加入口
     */
    addEntry()
    {
      this.entries.push({
        subjectType: 'user',
        subjectId: undefined,
        effect: 'allow',
        includeChildren: false,
        expireTime: undefined,
        subjectLoading: false,
        subjectOptions: [],
      })
    },
    /**
     * 移除入口
     * @param {Number} index - 索引
     */
    removeEntry(index)
    {
      this.entries.splice(index, 1)
    },
    /**
     * 处理主体类型变更
     * @param {Object} row - 行
     */
    handleSubjectTypeChange(row)
    {
      row.subjectId = undefined
      row.includeChildren = false
      row.subjectOptions = []
    },
    /**
     * 处理主体显示状态
     * @param {Object} row - 行
     * @param {Boolean} visible - 显示状态
     */
    handleSubjectVisible(row, visible)
    {
      if (visible && !row.subjectOptions.length)
      {
        this.searchSubjectOptions(row, '')
      }
    },
    /**
     * 搜索主体选项
     * @param {Object} row - 行
     * @param {String} keyword - 关键词
     */
    searchSubjectOptions(row, keyword)
    {
      const subjectType = row.subjectType
      row.subjectLoading = true
      searchFileAclSubjects({
        subjectType,
        keyword,
      })
        .then((response) =>
        {
          if (row.subjectType === subjectType)
          {
            row.subjectOptions = response.data
          }
          row.subjectLoading = false
        })
        .catch(() =>
        {
          row.subjectLoading = false
        })
    },
    /**
     * 提交
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async submit()
    {
      if (this.entries.some((item) => !item.subjectId))
      {
        this.$modal.msgError('请选择完整的授权主体')
        return
      }
      const convertedEntries = []
      for (const item of this.entries)
      {
        const converted = await serializeTimeFieldsForSubmit(item, ['expireTime'])
        if (!converted) return
        convertedEntries.push(converted)
      }
      const aclEntries = convertedEntries.map((item) => ({
        subjectType: item.subjectType,
        subjectId: item.subjectId,
        effect: item.effect,
        includeChildren: item.subjectType === 'dept' && item.includeChildren,
        expireTime: item.expireTime,
      }))
      /**
       * 保存访问权限
       */
      const saveAcl = () =>
      {
        this.saving = true
        const saveRequest = this.batchMode
          ? batchSaveFileAcl({
              fileIds: this.fileIds,
              entries: aclEntries,
            })
          : saveFileAcl(this.fileId, {
              aclVersion: this.aclVersion,
              entries: aclEntries,
            })
        saveRequest
          .then(() =>
          {
            this.$modal.msgSuccess(this.batchMode ? '文件权限批量保存成功' : '文件权限保存成功')
            this.visible = false
            this.$emit('refresh')
          })
          .finally(() =>
          {
            this.saving = false
          })
      }
      if (this.batchMode)
      {
        this.$modal
          .confirm(`将覆盖所选${this.batchCount}个文件的全部授权，是否继续?`)
          .then(saveAcl)
          .catch(() =>
          {
          })
      }
      else
      {
        saveAcl()
      }
    },
  },
}
</script>
