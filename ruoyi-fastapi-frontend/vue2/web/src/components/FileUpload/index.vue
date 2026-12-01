<template>
  <div class="upload-file">
    <el-upload
      multiple
      :action="uploadFileUrl"
      :before-upload="handleBeforeUpload"
      :file-list="fileList"
      :data="data"
      :limit="limit"
      :on-error="handleUploadError"
      :on-exceed="handleExceed"
      :on-success="handleUploadSuccess"
      :show-file-list="false"
      :headers="headers"
      class="upload-file-uploader"
      ref="fileUpload"
      v-if="!disabled"
    >
      <!-- 上传按钮 -->
      <el-button
        size="mini"
        type="primary"
        >{{ $t('file:upload.select') }}</el-button
      >
      <!-- 上传提示 -->
      <div
        class="el-upload__tip"
        slot="tip"
        v-if="showTip"
      >
        <span v-if="fileSize">{{ $t('file:upload.maxSize', { size: fileSize }) }}</span>
        <span v-if="fileType && fileType.length">{{
          $t('file:upload.acceptedFormats', { formats: fileType.join('/') })
        }}</span>
      </div>
    </el-upload>

    <!-- 文件列表 -->
    <transition-group
      ref="uploadFileList"
      class="upload-file-list el-upload-list el-upload-list--text"
      name="el-fade-in-linear"
      tag="ul"
    >
      <li
        :key="file.url"
        class="el-upload-list__item ele-upload-list__item-content"
        v-for="(file, index) in fileList"
      >
        <el-link
          :href="`${baseUrl}${file.url}`"
          :underline="false"
          target="_blank"
          @click="handleFileDownload($event, file)"
        >
          <span class="el-icon-document"> {{ getFileName(file.name) }} </span>
        </el-link>
        <div class="ele-upload-list__item-content-action">
          <el-link
            :underline="false"
            @click="handleDelete(index)"
            type="danger"
            v-if="!disabled"
            >{{ $t('common:delete') }}</el-link
          >
        </div>
      </li>
    </transition-group>
  </div>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue'
interface FileItem {
  name: string
  url: string
  uid?: number
}
type FileValue = string | FileItem | (string | FileItem)[]
import type Vue from 'vue'
interface UploadControl extends Vue {
  $el: HTMLElement
  handleRemove(file: FileItem): void
}
import { t } from '@/i18n/adapter'
import { i18n } from '@/i18n'

import { getToken } from '@/utils/auth'
import Sortable from 'sortablejs'

export default defineComponent({
  name: 'FileUpload',
  props: {
    // 值
    value: [String, Object, Array] as PropType<FileValue>,
    // 上传接口地址
    action: {
      type: String,
      default: '/common/upload',
    },
    // 是否上传受保护文件
    isPrivate: {
      type: Boolean,
      default: false,
    },
    // 上传携带的参数
    data: {
      type: Object,
    },
    // 数量限制
    limit: {
      type: Number,
      default: 5,
    },
    // 大小限制(MB)
    fileSize: {
      type: Number,
      default: 5,
    },
    // 文件类型, 例如['png', 'jpg', 'jpeg']
    fileType: {
      type: Array as PropType<string[]>,
      default: () => ['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'pdf'],
    },
    // 是否显示提示
    isShowTip: {
      type: Boolean,
      default: true,
    },
    // 禁用组件（仅查看文件）
    disabled: {
      type: Boolean,
      default: false,
    },
    // 拖动排序
    drag: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    const uploadAction =
      this.isPrivate && this.action === '/common/upload' ? '/common/files/upload' : this.action
    return {
      number: 0,
      uploadList: [] as FileItem[],
      baseUrl: process.env.VUE_APP_BASE_API ?? '',
      uploadFileUrl: process.env.VUE_APP_BASE_API + uploadAction, // 上传文件服务器地址
      fileList: [] as FileItem[],
    }
  },
  mounted() {
    if (this.drag && !this.disabled) {
      this.$nextTick(() => {
        const list = this.$refs.uploadFileList
        const element =
          list instanceof HTMLElement ? list : (list as UploadControl | undefined)?.$el
        if (!element) return
        Sortable.create(element, {
          ghostClass: 'file-upload-darg',
          onEnd: (evt) => {
            if (evt.oldIndex == null || evt.newIndex == null) return
            const movedItem = this.fileList.splice(evt.oldIndex, 1)[0]
            this.fileList.splice(evt.newIndex, 0, movedItem)
            this.$emit('input', this.listToString(this.fileList))
          },
        })
      })
    }
  },
  watch: {
    value: {
      handler(val: FileValue | undefined) {
        if (val) {
          let temp = 1
          // 首先将值转为数组
          const list = Array.isArray(val) ? val : typeof val === 'string' ? val.split(',') : [val]
          // 然后将数组转为对象数组
          this.fileList = list.map((item) => {
            if (typeof item === 'string') {
              item = { name: item, url: item }
            }
            item.uid = item.uid || new Date().getTime() + temp++
            return item
          })
        } else {
          this.fileList = []
          return []
        }
      },
      deep: true,
      immediate: true,
    },
  },
  computed: {
    headers() {
      void this.$locale.locale
      return { Authorization: 'Bearer ' + getToken(), ...i18n.headers }
    },

    // 是否显示提示
    showTip() {
      return this.isShowTip && (this.fileType || this.fileSize)
    },
  },
  methods: {
    // 上传前校检格式和大小
    handleBeforeUpload(file: File) {
      // 校检文件类型
      if (this.fileType) {
        const fileName = file.name.split('.')
        const fileExt = fileName[fileName.length - 1]
        const isTypeOk = this.fileType.indexOf(fileExt) >= 0
        if (!isTypeOk) {
          this.$modal.msgError(
            t('file:interface.invalidFormatUploadAFileInValueFormat', {
              value0: this.fileType.join('/'),
            })
          )
          return false
        }
      }
      // 校检文件名是否包含特殊字符
      if (file.name.includes(',')) {
        this.$modal.msgError(t('file:interface.fileNamesMustNotContainCommas'))
        return false
      }
      // 校检文件大小
      if (this.fileSize) {
        const isLt = file.size / 1024 / 1024 < this.fileSize
        if (!isLt) {
          this.$modal.msgError(
            t('file:interface.filesMustNotExceedValueMB.index', { value0: this.fileSize })
          )
          return false
        }
      }
      this.$modal.loading(t('file:upload.uploading'))
      this.number++
      return true
    },
    // 文件个数超出
    handleExceed() {
      this.$modal.msgError(
        t('file:interface.youCanUploadAtMostValueFiles.index', { value0: this.limit })
      )
    },
    // 上传失败
    handleUploadError() {
      this.$modal.msgError(t('file:interface.fileUploadFailedTryAgain'))
      this.$modal.closeLoading()
    },
    // 上传成功回调
    handleUploadSuccess(res: { code: number; fileName: string; msg: string }, file: FileItem) {
      if (res.code === 200) {
        this.uploadList.push({ name: res.fileName, url: res.fileName })
        this.uploadedSuccessfully()
      } else {
        this.number--
        this.$modal.closeLoading()
        this.$modal.msgError(res.msg)
        ;(this.$refs.fileUpload as UploadControl).handleRemove(file)
        this.uploadedSuccessfully()
      }
    },
    // 下载受保护文件
    handleFileDownload(event: MouseEvent, file: FileItem) {
      if (typeof file.url === 'string' && file.url.startsWith('/common/files/')) {
        event.preventDefault()
        this.$download.file(file.url)
      }
    },
    // 删除文件
    handleDelete(index: number) {
      this.fileList.splice(index, 1)
      this.$emit('input', this.listToString(this.fileList))
    },
    // 上传结束处理
    uploadedSuccessfully() {
      if (this.number > 0 && this.uploadList.length === this.number) {
        this.fileList = this.fileList.concat(this.uploadList)
        this.uploadList = []
        this.number = 0
        this.$emit('input', this.listToString(this.fileList))
        this.$modal.closeLoading()
      }
    },
    // 获取文件名称
    getFileName(name: string) {
      // 如果是url那么取最后的名字 如果不是直接返回
      if (name.lastIndexOf('/') > -1) {
        return name.slice(name.lastIndexOf('/') + 1)
      } else {
        return name
      }
    },
    // 对象转成指定字符串分隔
    listToString(list: FileItem[], separator = ',') {
      let strs = ''
      separator = separator || ','
      for (let i in list) {
        strs += list[i].url + separator
      }
      return strs != '' ? strs.substr(0, strs.length - 1) : ''
    },
  },
})
</script>

<style scoped lang="scss">
.file-upload-darg {
  opacity: 0.5;
  background: #c8ebfb;
}
.upload-file-uploader {
  margin-bottom: 5px;
}
.upload-file-list .el-upload-list__item {
  border: 1px solid #e4e7ed;
  line-height: 2;
  margin-bottom: 10px;
  position: relative;
}
.upload-file-list .ele-upload-list__item-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: inherit;
}
.ele-upload-list__item-content-action .el-link {
  margin-right: 10px;
}
</style>
