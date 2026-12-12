<style lang="scss" scoped>
.business-file-upload { width: 100%; }
.upload-tip-emphasis { color: #f56c6c; }
.business-file-list { padding: 0; margin: 8px 0 0; }
.business-file-item { display: flex; min-height: 36px; padding: 0 10px; border: 1px solid var(--el-border-color-lighter); border-radius: 4px; align-items: center; justify-content: space-between; transition: none !important; }
.business-file-main { display: flex; min-width: 0; align-items: center; gap: 8px; }
.business-file-name { overflow: hidden; color: var(--el-text-color-regular); white-space: nowrap; text-overflow: ellipsis; }
.business-file-actions { display: flex; margin-left: 12px; flex-shrink: 0; gap: 12px; }
.business-file-drag { background: var(--el-color-primary-light-9); opacity: 0.6; }
</style>

<template>
  <div class="business-file-upload">
    <!-- 文件上传 -->
    <el-upload
      ref="fileUploadRef"
      v-if="!disabled"
      multiple
      :show-file-list="false"
      :before-upload="handleBeforeUpload"
      :http-request="handleUploadRequest"
      :on-success="handleUploadSuccess"
      :on-error="handleUploadError">
      <el-button type="primary">选择文件</el-button>
    </el-upload>
    <div class="el-upload__tip" v-if="elUpload__tipVisible">
      请上传
      <template v-if="fileSize">
        大小不超过 <b class="upload-tip-emphasis">{{ fileSize }}MB</b>
      </template>
      <template v-if="fileType.length">
        格式为 <b class="upload-tip-emphasis">{{ fileType.join('/') }}</b>
      </template>
      的文件，最多上传 {{ limit }} 个
    </div>

    <ul
      ref="uploadFileListRef"
      class="business-file-list el-upload-list el-upload-list--text"
      v-if="fileList.length">
      <li
        class="el-upload-list__item business-file-item"
        :key="file.fileId"
        v-for="file in fileList">
        <div class="business-file-main">
          <span class="business-file-name" :title="file.name">{{ file.name }}</span>
          <el-tag size="small" type="success">已上传</el-tag>
        </div>
        <div class="business-file-actions">
          <el-link
            :underline="false"
            type="primary"
            @click="handleDownload(file)">
            下载
          </el-link>
          <el-link
            v-if="!disabled"
            :underline="false"
            type="danger"
            @click="handleDelete(file.fileId)">
            删除
          </el-link>
        </div>
      </li>
    </ul>

    <ul
      class="business-file-list el-upload-list el-upload-list--text"
      v-if="pendingFileList.length">
      <li
        class="el-upload-list__item business-file-item"
        :key="file.uid"
        v-for="file in pendingFileList">
        <div class="business-file-main">
          <span class="business-file-name" :title="file.name">{{ file.name }}</span>
          <el-tag v-if="file.status === 'uploading'" size="small">上传中</el-tag>
          <el-tooltip
            v-else
            :content="file.error"
            placement="top">
            <el-tag size="small" type="danger">上传失败</el-tag>
          </el-tooltip>
        </div>
        <div class="business-file-actions" v-if="file.status === 'failed'">
          <el-link
            v-if="!disabled"
            :underline="false"
            type="primary"
            @click="handleRetry(file)">
            重试
          </el-link>
          <el-link
            v-if="!disabled"
            :underline="false"
            type="danger"
            @click="handleRemoveFailed(file.uid)">
            删除
          </el-link>
        </div>
      </li>
    </ul>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：上传、下载及维护结构化业务附件列表
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Array}   modelValue - 模型值
 * @prop {String}  action     - 上传接口必须返回文件标识、originalFilename和下载地址
 * @prop {Object}  data       - 上传携带的额外参数
 * @prop {Number}  limit      - 文件数量限制
 * @prop {Number}  fileSize   - 文件大小限制(MB)
 * @prop {Array}   fileType   - 文件类型，例如["doc", "docx", "pdf"]
 * @prop {Boolean} isShowTip  - 是否显示上传提示
 * @prop {Boolean} disabled   - 禁用组件，仅保留文件下载
 * @prop {Boolean} drag       - 是否允许拖动排序
 *
 * 变量说明：
 * @data {Object} runtimeState    - 保存定时器、外部实例等无需响应式代理的运行资源
 * @data {Array}  fileList        - 文件列表
 * @data {Array}  pendingFileList - 待处理文件列表
 *
 * 事件说明：
 * @event handleBeforeUpload  - 校验待上传文件。
 * @event handleUploadRequest - 使用项目请求封装上传文件。
 * @event uploadFile          - 上传原始文件。
 * @event appendUploadData    - 追加上传接口的扩展参数。
 * @event handleUploadSuccess - 处理上传成功。
 * @event handleUploadError   - 处理上传失败。
 * @event handleRetry         - 重试失败文件。
 * @event handleDownload      - 下载受保护文件。
 * @event handleDelete        - 删除已上传文件。
 * @event handleRemoveFailed  - 移除上传失败文件。
 * @event updateModel         - 更新结构化文件列表。
 * @event getFileIds          - 获取文件ID列表。
 * @event initSortable        - 初始化文件拖动排序。
 * @event clearInternalFiles  - 清理Element Plus内部文件，数量限制由结构化列表统一控制。
 * @event uploadingCount      - 获取正在上传的文件数。
 * @event normalizeFileList   - 标准化外部传入的结构化文件列表。
 * @event toModelFile         - 转换为业务表单保存的数据结构。
 * @event getFileExtension    - 获取文件扩展名。
 * @event getFileName         - 从路径获取文件名称。
 * @event getErrorMessage     - 获取可展示的上传错误。
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import request from '@/utils/request'
import Sortable from 'sortablejs'
export default
{
  emits: ['update:modelValue', 'change'],
  expose: ['getFileIds'],
  props:
  {
    /**
     * 默认
     * @returns {Array} 处理后得到的列表
     */
    modelValue: { type: Array, default: () => [] },
    // 上传接口必须返回fileId、originalFilename和downloadUrl
    action: { type: String, default: '/common/files/upload' },
    // 上传携带的额外参数
    /**
     * 默认
     * @returns {Object} 处理后得到的对象
     */
    data: { type: Object, default: () => ({}) },
    // 文件数量限制
    limit: { type: Number, default: 5 },
    // 文件大小限制(MB)
    fileSize: { type: Number, default: 5 },
    // 文件类型，例如["doc", "docx", "pdf"]
    /**
     * 默认
     * @returns {Array} 处理后得到的列表
     */
    fileType: { type: Array, default: () => ['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'pdf'] },
    // 是否显示上传提示
    isShowTip: { type: Boolean, default: true },
    // 禁用组件，仅保留文件下载
    disabled: { type: Boolean, default: false },
    // 是否允许拖动排序
    drag: { type: Boolean, default: true },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.runtimeState = markRaw({})
    componentData.fileList = []
    componentData.pendingFileList = []
    componentData.runtimeState.sortable = undefined
    return componentData
  },
  computed:
  {
    /**
     * 显示提示
     * @returns {unknown} 当前处理结果
     */
    showTip()
    {
      return this.$props.isShowTip && (this.$props.fileType.length > 0 || this.$props.fileSize)
    },
    /**
     * 提供 $props.modelValue 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource1()
    {
      return this.$props.modelValue
    },
    /**
     * 计算组件-upload__tip的显示条件
     * @returns {unknown} 模板绑定结果
     */
    elUpload__tipVisible()
    {
      return this.showTip && !this.disabled
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 $props.modelValue 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return ((value) =>
        {
          this.fileList = this.normalizeFileList(value)
          nextTick(this.initSortable)
        })(newValue, oldValue, onCleanup)
      },
      deep: true,
      immediate: true,
    },
  },
  /**
   * 处理组件挂载
   */
  mounted()
  {
    nextTick(this.initSortable)
  },
  /**
   * 在组件卸载前清理资源
   */
  beforeUnmount()
  {
    this.runtimeState.sortable?.destroy()
  },
  methods:
  {
    /**
     * 校验待上传文件。
     * @param {File} file - 待上传文件
     * @returns {boolean} 是否允许上传
     */
    handleBeforeUpload(file)
    {
      if (this.fileList.length + this.uploadingCount() >= this.$props.limit)
      {
        this.$modal.msgError(`上传文件数量不能超过 ${this.$props.limit} 个`)
        return false
      }
      const extension = this.getFileExtension(file.name)
      const allowedTypes = this.$props.fileType.map((type) => String(type).toLowerCase())
      if (allowedTypes.length && !allowedTypes.includes(extension))
      {
        this.$modal.msgError(`文件格式不正确，请上传 ${this.$props.fileType.join('/')} 格式文件`)
        return false
      }
      if (file.name.includes(','))
      {
        this.$modal.msgError('文件名称不能包含英文逗号')
        return false
      }
      if (this.$props.fileSize && file.size / 1024 / 1024 > this.$props.fileSize)
      {
        this.$modal.msgError(`上传文件大小不能超过 ${this.$props.fileSize} MB`)
        return false
      }
      this.pendingFileList.push({
        uid: file.uid,
        name: file.name,
        raw: file,
        status: 'uploading',
        error: '',
      })
      return true
    },
    /**
     * 使用项目请求封装上传文件。
     * @param {Object} options - Element Plus上传参数
     * @returns {Promise<Object>} 上传响应
     */
    handleUploadRequest(options)
    {
      return this.uploadFile(options.file, options.onProgress)
    },
    /**
     * 上传原始文件。
     * @param {File} file - 原始文件
     * @param {Function} onProgress - 上传进度回调
     * @returns {Promise<Object>} 上传响应
     */
    async uploadFile(file, onProgress)
    {
      const formData = new FormData()
      formData.append('file', file)
      this.appendUploadData(formData)
      const response = await request({
        url: this.$props.action,
        method: 'post',
        data: formData,
        timeout: 120000,
        headers: {
          'Content-Type': 'multipart/form-data',
          repeatSubmit: false,
        },
        /**
         * 处理上传进度
         * @param {Object} event - 事件
         */
        onUploadProgress: (event) =>
        {
          if (onProgress && event.total)
          {
            onProgress({
              percent: Math.round((event.loaded * 100) / event.total),
            })
          }
        },
      })
      if (!response.fileId || !response.downloadUrl)
      {
        throw new Error('上传响应缺少文件ID或下载地址')
      }
      return response
    },
    /**
     * 追加上传接口的扩展参数。
     * @param {FormData} formData - 表单数据
     */
    appendUploadData(formData)
    {
      Object.entries(this.$props.data).forEach(([key, value]) =>
      {
        if (value === undefined || value === null)
        {
          return
        }
        if (Array.isArray(value))
        {
          value.forEach((item) => formData.append(key, item))
          return
        }
        formData.append(key, value)
      })
    },
    /**
     * 处理上传成功。
     * @param {Object} response - 上传响应
     * @param {Object} uploadFile - Element Plus文件对象
     */
    handleUploadSuccess(response, uploadFile)
    {
      this.pendingFileList = this.pendingFileList.filter((item) => item.uid !== uploadFile.uid)
      const nextFile = {
        fileId: response.fileId,
        name: response.originalFilename || uploadFile.name,
        url: response.downloadUrl,
      }
      this.updateModel([
        ...this.fileList.filter((item) => item.fileId !== nextFile.fileId),
        nextFile,
      ])
      this.clearInternalFiles()
    },
    /**
     * 处理上传失败。
     * @param {Error} error - 上传错误
     * @param {Object} uploadFile - Element Plus文件对象
     */
    handleUploadError(error, uploadFile)
    {
      const pendingFile = this.pendingFileList.find((item) => item.uid === uploadFile.uid)
      if (pendingFile)
      {
        pendingFile.status = 'failed'
        pendingFile.error = this.getErrorMessage(error)
      }
      this.clearInternalFiles()
    },
    /**
     * 重试失败文件。
     * @param {Object} file - 失败文件
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async handleRetry(file)
    {
      file.status = 'uploading'
      file.error = ''
      try
      {
        const response = await this.uploadFile(file.raw)
        this.handleUploadSuccess(response, file)
      }
      catch (error)
      {
        this.handleUploadError(error, file)
      }
    },
    /**
     * 下载受保护文件。
     * @param {Object} file - 文件信息
     */
    handleDownload(file)
    {
      this.$download.file(file.url)
    },
    /**
     * 删除已上传文件。
     * @param {string} fileId - 文件ID
     */
    handleDelete(fileId)
    {
      this.updateModel(this.fileList.filter((item) => item.fileId !== fileId))
    },
    /**
     * 移除上传失败文件。
     * @param {string | number} uid - 上传文件UID
     */
    handleRemoveFailed(uid)
    {
      this.pendingFileList = this.pendingFileList.filter((item) => item.uid !== uid)
    },
    /**
     * 更新结构化文件列表。
     * @param {Array<Object>} value - 文件列表
     */
    updateModel(value)
    {
      const modelValue = value.map(this.toModelFile)
      this.fileList = this.normalizeFileList(modelValue)
      this.$emit('update:modelValue', modelValue)
      this.$emit(
        'change',
        modelValue,
        modelValue.map((item) => item.fileId)
      )
      nextTick(this.initSortable)
    },
    /**
     * 获取文件ID列表。
     * @returns {Array<string>} 文件ID列表
     */
    getFileIds()
    {
      return this.fileList.map((item) => item.fileId)
    },
    /**
     * 初始化文件拖动排序。
     */
    initSortable()
    {
      if (this.runtimeState.sortable)
      {
        this.runtimeState.sortable.destroy()
        this.runtimeState.sortable = undefined
      }
      if (!this.$props.drag || this.$props.disabled || !this.$refs.uploadFileListRef)
      {
        return
      }
      this.runtimeState.sortable = Sortable.create(this.$refs.uploadFileListRef, {
        ghostClass: 'business-file-drag',
        /**
         * 处理结束
         * @param {Object} event - 事件
         */
        onEnd: (event) =>
        {
          const nextList = [...this.fileList]
          const movedFile = nextList.splice(event.oldIndex, 1)[0]
          nextList.splice(event.newIndex, 0, movedFile)
          this.updateModel(nextList)
        },
      })
    },
    /**
     * 清理Element Plus内部文件，数量限制由结构化列表统一控制。
     */
    clearInternalFiles()
    {
      if (this.uploadingCount() === 0)
      {
        nextTick(() => this.$refs.fileUploadRef?.clearFiles())
      }
    },
    /**
     * 获取正在上传的文件数。
     * @returns {number} 正在上传的文件数
     */
    uploadingCount()
    {
      return this.pendingFileList.filter((item) => item.status === 'uploading').length
    },
    /**
     * 标准化外部传入的结构化文件列表。
     * @param {Array<Object>} value - 外部文件列表
     * @returns {Array<Object>} 标准化文件列表
     */
    normalizeFileList(value)
    {
      if (!Array.isArray(value))
      {
        return []
      }
      return value
        .filter((item) => item && typeof item === 'object' && item.fileId)
        .map((item) => ({
          fileId: item.fileId,
          name:
            item.name ||
            item.originalFilename ||
            this.getFileName(item.url || item.downloadUrl || ''),
          url: item.url || item.downloadUrl || item.fileName || '',
        }))
        .filter((item) => item.url)
    },
    /**
     * 转换为业务表单保存的数据结构。
     * @param {Object} file - 文件信息
     * @returns {Object} 业务文件信息
     */
    toModelFile(file)
    {
      return {
        fileId: file.fileId,
        name: file.name,
        url: file.url,
      }
    },
    /**
     * 获取文件扩展名。
     * @param {string} filename - 文件名称
     * @returns {string} 小写扩展名
     */
    getFileExtension(filename)
    {
      const index = filename.lastIndexOf('.')
      return index > -1 ? filename.slice(index + 1).toLowerCase() : ''
    },
    /**
     * 从路径获取文件名称。
     * @param {string} value - 文件路径
     * @returns {string} 文件名称
     */
    getFileName(value)
    {
      const path = value.split('?')[0]
      return decodeURIComponent(path.slice(path.lastIndexOf('/') + 1))
    },
    /**
     * 获取可展示的上传错误。
     * @param {Error} error - 上传错误
     * @returns {string} 错误信息
     */
    getErrorMessage(error)
    {
      return error?.message || '上传失败，请重试'
    },
  },
}
</script>
