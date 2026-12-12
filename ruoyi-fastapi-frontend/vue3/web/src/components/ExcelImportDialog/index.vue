<style lang="scss" scoped>
</style>

<template>
  <el-dialog
    v-model="visible"
    :title="title"
    :width="width"
    append-to-body
    @close="handleClose">
    <el-upload
      ref="uploadRef"
      :limit="1"
      accept=".xlsx, .xls"
      :headers="headers"
      :action="uploadUrl"
      :disabled="isUploading"
      :on-progress="handleProgress"
      :on-change="handleFileChange"
      :on-remove="handleFileRemove"
      :on-success="handleSuccess"
      :auto-upload="false"
      drag>
      <el-icon class="el-icon--upload"><upload-filled /></el-icon>
      <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
      <template #tip>
        <div class="el-upload__tip text-center">
          <div class="el-upload__tip">
            <el-checkbox v-model="updateSupport"> {{ updateSupportLabel }} </el-checkbox>
          </div>
          <span>仅允许导入xls、xlsx格式文件。</span>
          <el-link
            v-if="templateUrl"
            style="font-size: 12px; vertical-align: baseline"
            type="primary"
            underline="never"
            @click="handleDownloadTemplate">下载模板</el-link>
        </div>
      </template>
    </el-upload>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="handleSubmit">确 定</el-button>
        <el-button @click="visible = false">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：导入 Excel 数据并提供模板下载入口
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {String} title              - 对话框标题
 * @prop {String} width              - 对话框宽度
 * @prop {String} action             - 上传接口地址（必传）
 * @prop {String} templateAction     - 模板下载接口地址，不传则不显示下载模板链接
 * @prop {String} templateFileName   - 模板文件名前缀
 * @prop {String} updateSupportLabel - 覆盖更新勾选框的说明文字
 *
 * 变量说明：
 * @data {Boolean} visible       - 显示状态
 * @data {null}    selectedFile  - 选中文件
 * @data {Boolean} isUploading   - 是否Uploading
 * @data {Boolean} updateSupport - 更新Support
 * @data {Object}  headers       - 请求头
 *
 * 事件说明：
 * @event open                   - 打开对话框（供父组件通过 ref 调用） 打开对话框（供父组件通过 ref 调用）
 * @event handleClose            - 关闭时清理 关闭时清理
 * @event handleDownloadTemplate - 下载模板 下载模板
 * @event handleProgress         - 上传进度 上传进度
 * @event handleFileChange       - 文件选择处理
 * @event handleFileRemove       - 文件删除处理
 * @event handleSuccess          - 上传成功 上传成功
 * @event handleSubmit           - 提交上传 提交上传
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { getToken } from '@/utils/auth'
export default
{
  emits: ['success'],
  expose: ['open'],
  props:
  {
    // 对话框标题
    title: { type: String, default: '数据导入' },
    // 对话框宽度
    width: { type: String, default: '400px' },
    // 上传接口地址（必传）
    action: { type: String, required: true },
    // 模板下载接口地址，不传则不显示下载模板链接
    templateAction: { type: String, default: '' },
    // 模板文件名前缀
    templateFileName: { type: String, default: 'template' },
    // 覆盖更新勾选框的说明文字
    updateSupportLabel: { type: String, default: '是否更新已经存在的数据' },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.visible = false
    componentData.selectedFile = null
    componentData.isUploading = false
    componentData.updateSupport = false
    componentData.headers = markRaw({
      Authorization: `Bearer ${getToken()}`,
    })
    return componentData
  },
  computed:
  {
    /**
     * 上传地址
     * @returns {String} 处理后得到的文本
     */
    uploadUrl()
    {
      return `${import.meta.env.VITE_APP_BASE_API + this.$props.action}?updateSupport=${this.updateSupport ? 1 : 0}`
    },
    /**
     * 模板地址
     * @returns {Boolean} 是否满足对应条件
     */
    templateUrl()
    {
      return !!this.$props.templateAction
    },
  },
  methods:
  {
    /**
     * 打开对话框（供父组件通过 ref 调用）
     */
    open()
    {
      this.updateSupport = false
      this.isUploading = false
      this.visible = true
      nextTick(() =>
      {
        this.selectedFile = null
        this.$refs.uploadRef?.clearFiles()
      })
    },
    /**
     * 关闭时清理
     */
    handleClose()
    {
      this.isUploading = false
      this.selectedFile = null
      this.$refs.uploadRef?.clearFiles()
    },
    /**
     * 下载模板
     */
    handleDownloadTemplate()
    {
      this.download(
        this.$props.templateAction,
        {},
        `${this.$props.templateFileName}_${new Date().getTime()}.xlsx`
      )
    },
    /**
     * 上传进度
     */
    handleProgress()
    {
      this.isUploading = true
    },
    /**
     * 文件选择处理
     * @param {File|Object} file - 文件
     * @param {Array} fileList - 文件列表
     */
    handleFileChange(file, fileList)
    {
      this.selectedFile = file
    },
    /**
     * 文件删除处理
     * @param {File|Object} file - 文件
     * @param {Array} fileList - 文件列表
     */
    handleFileRemove(file, fileList)
    {
      this.selectedFile = null
    },
    /**
     * 上传成功
     * @param {unknown} response - 响应
     */
    handleSuccess(response)
    {
      this.visible = false
      this.isUploading = false
      this.selectedFile = null
      this.$refs.uploadRef?.clearFiles()
      this.$alert(
        `<div style='overflow:auto;overflow-x:hidden;max-height:70vh;padding:10px 20px 0;'>${response.msg}</div>`,
        '导入结果',
        {
          dangerouslyUseHTMLString: true,
        }
      )
      this.$emit('success')
    },
    /**
     * 提交上传
     */
    handleSubmit()
    {
      const file = this.selectedFile
      if (
        !file ||
        file.length === 0 ||
        (!file.name.toLowerCase().endsWith('.xls') && !file.name.toLowerCase().endsWith('.xlsx'))
      )
      {
        this.$modal.msgError('请选择后缀为 “xls”或“xlsx”的文件。')
        return
      }
      this.$refs.uploadRef.submit()
    },
  },
}
</script>
