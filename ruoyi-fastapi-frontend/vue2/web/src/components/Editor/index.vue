<template>
  <div :style="editorLocaleStyles">
    <el-upload
      :action="uploadUrl"
      :before-upload="handleBeforeUpload"
      :on-success="handleUploadSuccess"
      :on-error="handleUploadError"
      name="file"
      :show-file-list="false"
      :headers="headers"
      style="display: none"
      ref="upload"
      v-if="type == 'url'"
    >
    </el-upload>
    <div
      class="editor"
      ref="editor"
      :style="styles"
    ></div>
  </div>
</template>

<script lang="ts">
import Vue, { defineComponent, markRaw } from 'vue'
import { t } from '@/i18n/adapter'
import { i18n } from '@/i18n'

import axios from 'axios'
import Quill from 'quill'
import 'quill/dist/quill.core.css'
import 'quill/dist/quill.snow.css'
import 'quill/dist/quill.bubble.css'
import { getToken } from '@/utils/auth'

export default defineComponent({
  name: 'Editor',
  props: {
    /* 编辑器的内容 */
    value: {
      type: String,
      default: '',
    },
    /* 高度 */
    height: {
      type: Number,
      default: null,
    },
    /* 最小高度 */
    minHeight: {
      type: Number,
      default: null,
    },
    /* 只读 */
    readOnly: {
      type: Boolean,
      default: false,
    },
    /* 上传文件大小限制(MB) */
    fileSize: {
      type: Number,
      default: 5,
    },
    /* 类型（base64格式、url格式） */
    type: {
      type: String,
      default: 'url',
    },
  },
  data() {
    return {
      uploadUrl: process.env.VUE_APP_BASE_API + '/common/upload', // 上传的图片服务器地址
      Quill: null as Quill | null,
      currentValue: '',
      options: {
        theme: 'snow',
        bounds: document.body,
        debug: 'warn' as const,
        modules: {
          // 工具栏配置
          toolbar: [
            ['bold', 'italic', 'underline', 'strike'], // 加粗 斜体 下划线 删除线
            ['blockquote', 'code-block'], // 引用  代码块
            [{ list: 'ordered' }, { list: 'bullet' }], // 有序、无序列表
            [{ indent: '-1' }, { indent: '+1' }], // 缩进
            [{ size: ['small', false, 'large', 'huge'] }], // 字体大小
            [{ header: [1, 2, 3, 4, 5, 6, false] }], // 标题
            [{ color: [] }, { background: [] }], // 字体颜色、字体背景颜色
            [{ align: [] }], // 对齐方式
            ['clean'], // 清除文本格式
            ['link', 'image', 'video'], // 链接、图片、视频
          ],
        },
        get placeholder() {
          return t('common:contentPlaceholder')
        },
        readOnly: this.readOnly,
      },
    }
  },
  computed: {
    headers() {
      void this.$locale.locale
      return { Authorization: 'Bearer ' + getToken(), ...i18n.headers }
    },

    editorLocaleStyles() {
      return {
        '--editor-linkPrompt': JSON.stringify(t('components:editor.linkPrompt')),
        '--editor-save': JSON.stringify(t('components:editor.save')),
        '--editor-videoPrompt': JSON.stringify(t('components:editor.videoPrompt')),
        '--editor-text': JSON.stringify(t('components:editor.text')),
        '--editor-heading1': JSON.stringify(t('components:editor.heading1')),
        '--editor-heading2': JSON.stringify(t('components:editor.heading2')),
        '--editor-heading3': JSON.stringify(t('components:editor.heading3')),
        '--editor-heading4': JSON.stringify(t('components:editor.heading4')),
        '--editor-heading5': JSON.stringify(t('components:editor.heading5')),
        '--editor-heading6': JSON.stringify(t('components:editor.heading6')),
        '--editor-standardFont': JSON.stringify(t('components:editor.standardFont')),
        '--editor-serifFont': JSON.stringify(t('components:editor.serifFont')),
        '--editor-monospaceFont': JSON.stringify(t('components:editor.monospaceFont')),
        '--editor-visitLink': JSON.stringify(t('components:editor.visitLink')),
        '--editor-editLink': JSON.stringify(t('components:editor.editLink')),
        '--editor-removeLink': JSON.stringify(t('components:editor.removeLink')),
      }
    },
    styles() {
      let style: { minHeight?: string; height?: string } = {}
      if (this.minHeight) {
        style.minHeight = `${this.minHeight}px`
      }
      if (this.height) {
        style.height = `${this.height}px`
      }
      return style
    },
  },
  watch: {
    '$locale.locale'() {
      if (this.Quill) this.Quill.root.dataset.placeholder = t('common:contentPlaceholder')
    },
    value: {
      handler(val: string | null) {
        if (val !== this.currentValue) {
          this.currentValue = val === null ? '' : val
          if (this.Quill) {
            this.Quill.clipboard.dangerouslyPasteHTML(this.currentValue)
          }
        }
      },
      immediate: true,
    },
  },
  mounted() {
    this.init()
  },
  beforeDestroy() {
    this.Quill = null
  },
  methods: {
    init() {
      const editor = this.$refs.editor
      if (!(editor instanceof HTMLElement)) return
      const quill = (this.Quill = markRaw(new Quill(editor, this.options)))
      // 如果设置了上传地址则自定义图片上传事件
      if (this.type == 'url') {
        const toolbar = quill.getModule('toolbar') as {
          addHandler(name: string, fn: (value: boolean) => void): void
        }
        toolbar.addHandler('image', (value) => {
          if (value) {
            ;(this.$refs.upload as Vue & { $el: HTMLElement }).$el
              .querySelector<HTMLInputElement>('input[type=file]')
              ?.click()
          } else {
            quill.format('image', false)
          }
        })
        this.Quill.root.addEventListener('paste', this.handlePasteCapture, true)
      }
      this.Quill.clipboard.dangerouslyPasteHTML(this.currentValue)
      this.Quill.on('text-change', (delta, oldDelta, source) => {
        const html = quill.root.innerHTML
        const text = quill.getText()
        this.currentValue = html
        this.$emit('input', html)
        this.$emit('on-change', { html, text, quill })
      })
      this.Quill.on('text-change', (delta, oldDelta, source) => {
        this.$emit('on-text-change', delta, oldDelta, source)
      })
      this.Quill.on('selection-change', (range, oldRange, source) => {
        this.$emit('on-selection-change', range, oldRange, source)
      })
      this.Quill.on('editor-change', (eventName, ...args) => {
        this.$emit('on-editor-change', eventName, ...args)
      })
    },
    // 上传前校检格式和大小
    handleBeforeUpload(file: File) {
      const type = ['image/jpeg', 'image/jpg', 'image/png', 'image/svg']
      const isJPG = type.includes(file.type)
      // 检验文件格式
      if (!isJPG) {
        this.$message.error(t('file:interface.invalidImageFormat', {}))
        return false
      }
      // 校检文件大小
      if (this.fileSize) {
        const isLt = file.size / 1024 / 1024 < this.fileSize
        if (!isLt) {
          this.$message.error(
            t('file:interface.filesMustNotExceedValueMB.index', { value0: this.fileSize })
          )
          return false
        }
      }
      return true
    },
    handleUploadSuccess(res: { code: number; fileName: string }) {
      // 如果上传成功
      if (res.code == 200) {
        // 获取富文本组件实例
        let quill = this.Quill
        // 获取光标所在位置
        if (!quill) return
        const length = quill.getSelection()?.index ?? quill.getLength()
        // 插入图片  res.url为服务器返回的图片地址
        quill.insertEmbed(length, 'image', process.env.VUE_APP_BASE_API + res.fileName)
        // 调整光标到最后
        quill.setSelection(length + 1)
      } else {
        this.$message.error(t('file:interface.failedToInsertImage'))
      }
    },
    handleUploadError() {
      this.$message.error(t('file:interface.failedToInsertImage'))
    },
    // 复制粘贴图片处理
    handlePasteCapture(e: ClipboardEvent) {
      const clipboard = e.clipboardData
      if (clipboard && clipboard.items) {
        for (let i = 0; i < clipboard.items.length; i++) {
          const item = clipboard.items[i]
          if (item.type.indexOf('image') !== -1) {
            e.preventDefault()
            const file = item.getAsFile()
            if (file) this.insertImage(file)
          }
        }
      }
    },
    insertImage(file: File) {
      const formData = new FormData()
      formData.append('file', file)
      axios
        .post(this.uploadUrl, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: this.headers.Authorization,
            ...i18n.headers,
          },
        })
        .then((res) => {
          this.handleUploadSuccess(res.data)
        })
    },
  },
})
</script>

<style>
.editor,
.ql-toolbar {
  white-space: pre-wrap !important;
  line-height: normal !important;
}
.quill-img {
  display: none;
}
.ql-snow .ql-tooltip::before {
  content: var(--editor-visitLink);
}
.ql-snow .ql-tooltip a.ql-action::after {
  content: var(--editor-editLink);
}
.ql-snow .ql-tooltip a.ql-remove::before {
  content: var(--editor-removeLink);
}
.ql-snow .ql-tooltip[data-mode='link']::before {
  content: var(--editor-linkPrompt);
}
.ql-snow .ql-tooltip.ql-editing a.ql-action::after {
  border-right: 0px;
  content: var(--editor-save);
  padding-right: 0px;
}
.ql-snow .ql-tooltip[data-mode='video']::before {
  content: var(--editor-videoPrompt);
}
.ql-snow .ql-picker.ql-size .ql-picker-label::before,
.ql-snow .ql-picker.ql-size .ql-picker-item::before {
  content: '14px';
}
.ql-snow .ql-picker.ql-size .ql-picker-label[data-value='small']::before,
.ql-snow .ql-picker.ql-size .ql-picker-item[data-value='small']::before {
  content: '10px';
}
.ql-snow .ql-picker.ql-size .ql-picker-label[data-value='large']::before,
.ql-snow .ql-picker.ql-size .ql-picker-item[data-value='large']::before {
  content: '18px';
}
.ql-snow .ql-picker.ql-size .ql-picker-label[data-value='huge']::before,
.ql-snow .ql-picker.ql-size .ql-picker-item[data-value='huge']::before {
  content: '32px';
}
.ql-snow .ql-picker.ql-header .ql-picker-label::before,
.ql-snow .ql-picker.ql-header .ql-picker-item::before {
  content: var(--editor-text);
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value='1']::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value='1']::before {
  content: var(--editor-heading1);
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value='2']::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value='2']::before {
  content: var(--editor-heading2);
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value='3']::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value='3']::before {
  content: var(--editor-heading3);
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value='4']::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value='4']::before {
  content: var(--editor-heading4);
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value='5']::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value='5']::before {
  content: var(--editor-heading5);
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value='6']::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value='6']::before {
  content: var(--editor-heading6);
}
.ql-snow .ql-picker.ql-font .ql-picker-label::before,
.ql-snow .ql-picker.ql-font .ql-picker-item::before {
  content: var(--editor-standardFont);
}
.ql-snow .ql-picker.ql-font .ql-picker-label[data-value='serif']::before,
.ql-snow .ql-picker.ql-font .ql-picker-item[data-value='serif']::before {
  content: var(--editor-serifFont);
}
.ql-snow .ql-picker.ql-font .ql-picker-label[data-value='monospace']::before,
.ql-snow .ql-picker.ql-font .ql-picker-item[data-value='monospace']::before {
  content: var(--editor-monospaceFont);
}
</style>
