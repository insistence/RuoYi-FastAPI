<style lang="scss" scoped>
.file-upload-darg { background: #c8ebfb; opacity: 0.5; }
.upload-file-uploader { margin-bottom: 5px; }
.upload-file-list .el-upload-list__item { position: relative; border: 1px solid #e4e7ed; margin-bottom: 10px; line-height: 2; transition: none !important; }
.upload-file-list .ele-upload-list__item-content { display: flex; color: inherit; justify-content: space-between; align-items: center; }
.ele-upload-list__item-content-action .el-link { margin-right: 10px; }
</style>

<template>
  <div class="upload-file">
    <el-upload
      ref="fileUpload"
      class="upload-file-uploader"
      v-if="!disabled"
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
      :headers="headers">
      <!-- 上传按钮 -->
      <el-button type="primary">选取文件</el-button>
    </el-upload>
    <!-- 上传提示 -->
    <div class="el-upload__tip" v-if="elUpload__tipVisible">
      请上传
      <template v-if="fileSize"> 大小不超过 <b style="color: #f56c6c">{{ fileSize }}MB</b> </template>
      <template v-if="fileType">
        格式为 <b style="color: #f56c6c">{{ fileType.join('/') }}</b>
      </template>
      的文件
    </div>
    <!-- 文件列表 -->
    <transition-group
      ref="uploadFileList"
      class="upload-file-list el-upload-list el-upload-list--text"
      name="el-fade-in-linear"
      tag="ul">
      <li
        class="el-upload-list__item ele-upload-list__item-content"
        :key="file.uid"
        v-for="(file, index) in fileList">
        <el-link
          :href="`${baseUrl}${file.url}`"
          underline="never"
          target="_blank"
          @click="handleFileDownload($event, file)">
          <span class="el-icon-document"> {{ getFileName(file.name) }} </span>
        </el-link>
        <div class="ele-upload-list__item-content-action">
          <el-link
            v-if="!disabled"
            underline="never"
            type="danger"
            @click="handleDelete(index)">删除</el-link>
        </div>
      </li>
    </transition-group>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：上传和维护普通附件列表
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {unknown} modelValue - 模型值
 * @prop {String}  action     - 上传接口地址
 * @prop {Boolean} isPrivate  - 是否上传受保护文件
 * @prop {Object}  data       - 上传携带的参数
 * @prop {Number}  limit      - 数量限制
 * @prop {Number}  fileSize   - 大小限制(MB)
 * @prop {Array}   fileType   - 文件类型, 例如['png', 'jpg', 'jpeg']
 * @prop {Boolean} isShowTip  - 是否显示提示
 * @prop {Boolean} disabled   - 禁用组件（仅查看文件）
 * @prop {Boolean} drag       - 拖动排序
 *
 * 变量说明：
 * @data {Number}  number        - 编号
 * @data {Array}   uploadList    - 上传列表
 * @data {unknown} baseUrl       - 基础地址
 * @data {unknown} uploadAction  - 上传操作
 * @data {unknown} uploadFileUrl - 上传文件地址
 * @data {Object}  headers       - 上传文件服务器地址
 * @data {Array}   fileList      - 文件列表
 *
 * 事件说明：
 * @event handleBeforeUpload   - 上传前校检格式和大小 上传前校检格式和大小
 * @event handleExceed         - 文件个数超出 文件个数超出
 * @event handleUploadError    - 上传失败 上传失败
 * @event handleUploadSuccess  - 上传成功回调 上传成功回调
 * @event handleFileDownload   - 下载受保护文件 下载受保护文件
 * @event handleDelete         - 删除文件 删除文件
 * @event uploadedSuccessfully - 上传结束处理 上传结束处理
 * @event getFileName          - 获取文件名称 获取文件名称
 * @event listToString         - 对象转成指定字符串分隔 对象转成指定字符串分隔
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { getToken } from '@/utils/auth'
import Sortable from 'sortablejs'
export default
{
  props:
  {
    modelValue: [String, Object, Array],
    // 上传接口地址
    action: { type: String, default: '/common/upload' },
    // 是否上传受保护文件
    isPrivate: { type: Boolean, default: false },
    // 上传携带的参数
    data: { type: Object },
    // 数量限制
    limit: { type: Number, default: 5 },
    // 大小限制(MB)
    fileSize: { type: Number, default: 5 },
    // 文件类型, 例如['png', 'jpg', 'jpeg']
    /**
     * 默认
     * @returns {Array} 处理后得到的列表
     */
    fileType: { type: Array, default: () => ['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'pdf'] },
    // 是否显示提示
    isShowTip: { type: Boolean, default: true },
    // 禁用组件（仅查看文件）
    disabled: { type: Boolean, default: false },
    // 拖动排序
    drag: { type: Boolean, default: true },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.number = 0
    componentData.uploadList = []
    componentData.baseUrl = import.meta.env.VITE_APP_BASE_API
    componentData.uploadAction =
      this.$props.isPrivate && this.$props.action === '/common/upload'
        ? '/common/files/upload'
        : this.$props.action
    componentData.uploadFileUrl = import.meta.env.VITE_APP_BASE_API + componentData.uploadAction
    // 上传文件服务器地址

    componentData.headers = {
      Authorization: `Bearer ${getToken()}`,
    }
    componentData.fileList = []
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
      return this.$props.isShowTip && (this.$props.fileType || this.$props.fileSize)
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
        return ((val) =>
        {
          if (val)
          {
            let temp = 1
            // 首先将值转为数组

            const list = Array.isArray(val) ? val : this.$props.modelValue.split(',')
            // 然后将数组转为对象数组

            this.fileList = list.map((item) =>
            {
              if (typeof item === 'string')
              {
                item = {
                  name: item,
                  url: item,
                }
              }
              item.uid = item.uid || new Date().getTime() + temp++
              return item
            })
          }
          else
          {
            this.fileList = []
            return []
          }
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
    if (this.$props.drag && !this.$props.disabled)
    {
      nextTick(() =>
      {
        const element = this.$refs.uploadFileList?.$el || this.$refs.uploadFileList
        Sortable.create(element, {
          ghostClass: 'file-upload-darg',
          /**
           * 处理结束
           * @param {unknown} evt - Evt
           */
          onEnd: (evt) =>
          {
            const movedItem = this.fileList.splice(evt.oldIndex, 1)[0]
            this.fileList.splice(evt.newIndex, 0, movedItem)
            this.$emit('update:modelValue', this.listToString(this.fileList))
          },
        })
      })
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
      // 校检文件类型
      if (this.$props.fileType.length)
      {
        const fileName = file.name.split('.')
        const fileExt = fileName[fileName.length - 1]
        const isTypeOk = this.$props.fileType.indexOf(fileExt) >= 0
        if (!isTypeOk)
        {
          this.$modal.msgError(`文件格式不正确，请上传${this.$props.fileType.join('/')}格式文件!`)
          return false
        }
      }
      // 校检文件名是否包含特殊字符

      if (file.name.includes(','))
      {
        this.$modal.msgError('文件名不正确，不能包含英文逗号!')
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
      this.$modal.loading('正在上传文件，请稍候...')
      this.number++
      return true
    },
    /**
     * 文件个数超出
     */
    handleExceed()
    {
      this.$modal.msgError(`上传文件数量不能超过 ${this.$props.limit} 个!`)
    },
    /**
     * 上传失败
     * @param {unknown} err - Err
     */
    handleUploadError(err)
    {
      this.$modal.msgError('上传文件失败')
      this.$modal.closeLoading()
    },
    /**
     * 上传成功回调
     * @param {unknown} res - Res
     * @param {File|Object} file - 文件
     */
    handleUploadSuccess(res, file)
    {
      if (res.code === 200)
      {
        this.uploadList.push({
          name: res.fileName,
          url: res.fileName,
        })
        this.uploadedSuccessfully()
      }
      else
      {
        this.number--
        this.$modal.closeLoading()
        this.$modal.msgError(res.msg)
        this.$refs.fileUpload.handleRemove(file)
        this.uploadedSuccessfully()
      }
    },
    /**
     * 下载受保护文件
     * @param {Object} event - 事件
     * @param {File|Object} file - 文件
     */
    handleFileDownload(event, file)
    {
      if (typeof file.url === 'string' && file.url.startsWith('/common/files/'))
      {
        event.preventDefault()
        this.$download.file(file.url)
      }
    },
    /**
     * 删除文件
     * @param {Number} index - 索引
     */
    handleDelete(index)
    {
      this.fileList.splice(index, 1)
      this.$emit('update:modelValue', this.listToString(this.fileList))
    },
    /**
     * 上传结束处理
     */
    uploadedSuccessfully()
    {
      if (this.number > 0 && this.uploadList.length === this.number)
      {
        this.fileList = this.fileList.filter((f) => f.url !== undefined).concat(this.uploadList)
        this.uploadList = []
        this.number = 0
        this.$emit('update:modelValue', this.listToString(this.fileList))
        this.$modal.closeLoading()
      }
    },
    /**
     * 获取文件名称
     * @param {String} name - 名称
     * @returns {unknown} 当前处理结果
     */
    getFileName(name)
    {
      // 如果是url那么取最后的名字 如果不是直接返回
      if (name.lastIndexOf('/') > -1)
      {
        return name.slice(name.lastIndexOf('/') + 1)
      }
      else
      {
        return name
      }
    },
    /**
     * 对象转成指定字符串分隔
     * @param {Array} list - 列表
     * @param {unknown} separator - 分隔符
     * @returns {unknown} 当前处理结果
     */
    listToString(list, separator)
    {
      let strs = ''
      separator = separator || ','
      for (let i in list)
      {
        if (list[i].url)
        {
          strs += list[i].url + separator
        }
      }
      return strs != '' ? strs.substr(0, strs.length - 1) : ''
    },
  },
}
</script>
