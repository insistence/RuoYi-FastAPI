<style lang="scss" scoped>
@charset "UTF-8";
:global(.editor-img-uploader) { display: none; }
:global(.editor),:global( .ql-toolbar) { white-space: pre-wrap !important; line-height: normal !important; }
:global(.quill-img) { display: none; }
:global(.ql-snow .ql-tooltip[data-mode=link]::before) { content: "请输入链接地址:"; }
:global(.ql-snow .ql-tooltip.ql-editing a.ql-action::after) { padding-right: 0px; border-right: 0px; content: "保存"; }
:global(.ql-snow .ql-tooltip[data-mode=video]::before) { content: "请输入视频地址:"; }
:global(.ql-snow .ql-picker.ql-size .ql-picker-label::before),:global( .ql-snow .ql-picker.ql-size .ql-picker-item::before) { content: "14px"; }
:global(.ql-snow .ql-picker.ql-size .ql-picker-label[data-value=small]::before),:global( .ql-snow .ql-picker.ql-size .ql-picker-item[data-value=small]::before) { content: "10px"; }
:global(.ql-snow .ql-picker.ql-size .ql-picker-label[data-value=large]::before),:global( .ql-snow .ql-picker.ql-size .ql-picker-item[data-value=large]::before) { content: "18px"; }
:global(.ql-snow .ql-picker.ql-size .ql-picker-label[data-value=huge]::before),:global( .ql-snow .ql-picker.ql-size .ql-picker-item[data-value=huge]::before) { content: "32px"; }
:global(.ql-snow .ql-picker.ql-header .ql-picker-label::before),:global( .ql-snow .ql-picker.ql-header .ql-picker-item::before) { content: "文本"; }
:global(.ql-snow .ql-picker.ql-header .ql-picker-label[data-value="1"]::before),:global( .ql-snow .ql-picker.ql-header .ql-picker-item[data-value="1"]::before) { content: "标题1"; }
:global(.ql-snow .ql-picker.ql-header .ql-picker-label[data-value="2"]::before),:global( .ql-snow .ql-picker.ql-header .ql-picker-item[data-value="2"]::before) { content: "标题2"; }
:global(.ql-snow .ql-picker.ql-header .ql-picker-label[data-value="3"]::before),:global( .ql-snow .ql-picker.ql-header .ql-picker-item[data-value="3"]::before) { content: "标题3"; }
:global(.ql-snow .ql-picker.ql-header .ql-picker-label[data-value="4"]::before),:global( .ql-snow .ql-picker.ql-header .ql-picker-item[data-value="4"]::before) { content: "标题4"; }
:global(.ql-snow .ql-picker.ql-header .ql-picker-label[data-value="5"]::before),:global( .ql-snow .ql-picker.ql-header .ql-picker-item[data-value="5"]::before) { content: "标题5"; }
:global(.ql-snow .ql-picker.ql-header .ql-picker-label[data-value="6"]::before),:global( .ql-snow .ql-picker.ql-header .ql-picker-item[data-value="6"]::before) { content: "标题6"; }
:global(.ql-snow .ql-picker.ql-font .ql-picker-label::before),:global( .ql-snow .ql-picker.ql-font .ql-picker-item::before) { content: "标准字体"; }
:global(.ql-snow .ql-picker.ql-font .ql-picker-label[data-value=serif]::before),:global( .ql-snow .ql-picker.ql-font .ql-picker-item[data-value=serif]::before) { content: "衬线字体"; }
:global(.ql-snow .ql-picker.ql-font .ql-picker-label[data-value=monospace]::before),:global( .ql-snow .ql-picker.ql-font .ql-picker-item[data-value=monospace]::before) { content: "等宽字体"; }
</style>

<template>
  <div>
    <el-upload
      class="editor-img-uploader"
      v-if="type == 'url'"
      :action="uploadUrl"
      :before-upload="handleBeforeUpload"
      :on-success="handleUploadSuccess"
      :on-error="handleUploadError"
      name="file"
      :show-file-list="false"
      :headers="headers">
      <i ref="uploadRef" class="editor-img-uploader"></i>
    </el-upload>
  </div>
  <div class="editor">
    <quill-editor
      ref="quillEditorRef"
      v-model:content="content"
      :style="styles"
      contentType="html"
      :options="options"
      @text-change="(e) => $emit('update:modelValue', content)" />
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：编辑富文本内容并处理图片上传
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {String}  modelValue - 编辑器的内容
 * @prop {Number}  height     - 高度
 * @prop {Number}  minHeight  - 最小高度
 * @prop {Boolean} readOnly   - 只读
 * @prop {Number}  fileSize   - 上传文件大小限制(MB)
 * @prop {String}  type       - 类型（base64格式、地址格式）
 *
 * 变量说明：
 * @data {String} uploadUrl - 上传地址
 * @data {Object} headers   - 上传的图片服务器地址
 * @data {Object} options   - 选项
 * @data {String} content   - 内容
 *
 * 事件说明：
 * @event handleBeforeUpload  - 上传前校检格式和大小 上传前校检格式和大小
 * @event handleUploadSuccess - 上传成功处理 上传成功处理
 * @event handleUploadError   - 上传失败处理 上传失败处理
 * @event handlePasteCapture  - 复制粘贴图片处理 复制粘贴图片处理
 * @event insertImage         - Insert图片
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import axios from 'axios'
import { QuillEditor } from '@vueup/vue-quill'
import '@vueup/vue-quill/dist/vue-quill.snow.css'
import { getToken } from '@/utils/auth'
export default
{
  components:
  {
    QuillEditor,
  },
  props:
  {
    /* 编辑器的内容*/
    modelValue: { type: String },
    /* 高度*/
    height: { type: Number, default: null },
    /* 最小高度*/
    minHeight: { type: Number, default: null },
    /* 只读*/
    readOnly: { type: Boolean, default: false },
    /* 上传文件大小限制(MB)*/
    fileSize: { type: Number, default: 5 },
    /* 类型（base64格式、url格式）*/
    type: { type: String, default: 'url' },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.uploadUrl = `${import.meta.env.VITE_APP_BASE_API}/common/upload`
    // 上传的图片服务器地址

    componentData.headers = {
      Authorization: `Bearer ${getToken()}`,
    }
    componentData.options = {
      theme: 'snow',
      bounds: document.body,
      debug: 'warn',
      modules: {
        // 工具栏配置
        toolbar: [
          ['bold', 'italic', 'underline', 'strike'],
          // 加粗 斜体 下划线 删除线
          ['blockquote', 'code-block'],
          // 引用  代码块
          [
            {
              list: 'ordered',
            },
            {
              list: 'bullet',
            },
          ],
          // 有序、无序列表
          [
            {
              indent: '-1',
            },
            {
              indent: '+1',
            },
          ],
          // 缩进
          [
            {
              size: ['small', false, 'large', 'huge'],
            },
          ],
          // 字体大小
          [
            {
              header: [1, 2, 3, 4, 5, 6, false],
            },
          ],
          // 标题
          [
            {
              color: [],
            },
            {
              background: [],
            },
          ],
          // 字体颜色、字体背景颜色
          [
            {
              align: [],
            },
          ],
          // 对齐方式
          ['clean'],
          // 清除文本格式
          ['link', 'image', 'video'], // 链接、图片、视频
        ],
      },
      placeholder: '请输入内容',
      readOnly: this.$props.readOnly,
    }
    componentData.content = ''
    return componentData
  },
  computed:
  {
    /**
     * Styles
     * @returns {Object} 处理后得到的对象
     */
    styles()
    {
      const style = {}
      if (this.$props.minHeight)
      {
        style.minHeight = `${this.$props.minHeight}px`
      }
      if (this.$props.height)
      {
        style.height = `${this.$props.height}px`
      }
      return style
    },
    /**
     * 提供 $props.modelValue 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource1()
    {
      return this.$props.modelValue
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
        return ((v) =>
        {
          if (v !== this.content)
          {
            this.content = v == undefined ? '<p></p>' : v
          }
        })(newValue, oldValue, onCleanup)
      },
      immediate: true,
    },
  },
  /**
   * 处理组件挂载
   */
  mounted()
  {
    if (this.$props.type == 'url')
    {
      const quill = this.$refs.quillEditorRef.getQuill()
      const toolbar = quill.getModule('toolbar')
      toolbar.addHandler('image', (value) =>
      {
        if (value)
        {
          this.$refs.uploadRef.click()
        }
        else
        {
          quill.format('image', false)
        }
      })
      quill.root.addEventListener('paste', this.handlePasteCapture, true)
    }
  },
  methods:
  {
    /**
     * 上传前校检格式和大小
     * @param {File|Object} file - 文件
     * @returns {Boolean} 是否满足对应条件
     */
    handleBeforeUpload(file)
    {
      const type = ['image/jpeg', 'image/jpg', 'image/png', 'image/svg']
      const isJPG = type.includes(file.type)
      //检验文件格式

      if (!isJPG)
      {
        this.$modal.msgError('图片格式错误!')
        return false
      }
      // 校检文件大小

      if (this.$props.fileSize)
      {
        const isLt = file.size / 1024 / 1024 < this.$props.fileSize
        if (!isLt)
        {
          this.$modal.msgError(`上传文件大小不能超过 ${this.$props.fileSize} MB!`)
          return false
        }
      }
      return true
    },
    /**
     * 上传成功处理
     * @param {unknown} res - Res
     * @param {File|Object} file - 文件
     */
    handleUploadSuccess(res, file)
    {
      // 如果上传成功
      if (res.code == 200)
      {
        // 获取富文本实例
        const quill = toRaw(this.$refs.quillEditorRef).getQuill()
        // 获取光标位置

        const length = quill.selection.savedRange.index
        // 插入图片，res.url为服务器返回的图片链接地址

        quill.insertEmbed(length, 'image', import.meta.env.VITE_APP_BASE_API + res.fileName)
        // 调整光标到最后

        quill.setSelection(length + 1)
      }
      else
      {
        this.$modal.msgError('图片插入失败')
      }
    },
    /**
     * 上传失败处理
     */
    handleUploadError()
    {
      this.$modal.msgError('图片插入失败')
    },
    /**
     * 复制粘贴图片处理
     * @param {unknown} e - E
     */
    handlePasteCapture(e)
    {
      const clipboard = e.clipboardData || window.clipboardData
      if (clipboard && clipboard.items)
      {
        for (let i = 0; i < clipboard.items.length; i++)
        {
          const item = clipboard.items[i]
          if (item.type.indexOf('image') !== -1)
          {
            e.preventDefault()
            const file = item.getAsFile()
            this.insertImage(file)
          }
        }
      }
    },
    /**
     * Insert图片
     * @param {File|Object} file - 文件
     */
    insertImage(file)
    {
      const formData = new FormData()
      formData.append('file', file)
      axios
        .post(this.uploadUrl, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: this.headers.Authorization,
          },
        })
        .then((res) =>
        {
          this.handleUploadSuccess(res.data)
        })
    },
  },
}
</script>
