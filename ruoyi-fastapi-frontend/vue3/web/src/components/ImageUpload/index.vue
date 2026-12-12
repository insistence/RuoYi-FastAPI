<style lang="scss" scoped>
:deep(.hide .el-upload--picture-card) { display: none; }
:deep(.el-upload.el-upload--picture-card.is-disabled) { display: none !important; }
</style>

<template>
  <div class="component-upload-image">
    <el-upload
      ref="imageUpload"
      :class="fileListLimitClass"
      multiple
      :disabled="disabled"
      :action="uploadImgUrl"
      list-type="picture-card"
      :on-success="handleUploadSuccess"
      :before-upload="handleBeforeUpload"
      :data="data"
      :limit="limit"
      :on-error="handleUploadError"
      :on-exceed="handleExceed"
      :before-remove="handleDelete"
      :show-file-list="true"
      :headers="headers"
      :file-list="fileList"
      :on-preview="handlePictureCardPreview">
      <el-icon class="avatar-uploader-icon"><plus /></el-icon>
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

    <el-dialog
      v-model="dialogVisible"
      title="预览"
      width="800px"
      append-to-body>
      <img style="display: block; max-width: 100%; margin: 0 auto" :src="dialogImageUrl" />
    </el-dialog>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：上传、预览与维护图片列表
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {unknown} modelValue - 模型值
 * @prop {String}  action     - 上传接口地址
 * @prop {Object}  data       - 上传携带的参数
 * @prop {Number}  limit      - 图片数量限制
 * @prop {Number}  fileSize   - 大小限制(MB)
 * @prop {Array}   fileType   - 文件类型, 例如['png', 'jpg', 'jpeg']
 * @prop {Boolean} isShowTip  - 是否显示提示
 * @prop {Boolean} disabled   - 禁用组件（仅查看图片）
 * @prop {Boolean} drag       - 拖动排序
 *
 * 变量说明：
 * @data {Number}  number         - 编号
 * @data {Array}   uploadList     - 上传列表
 * @data {String}  dialogImageUrl - 对话框图片地址
 * @data {Boolean} dialogVisible  - 对话框显示状态
 * @data {unknown} baseUrl        - 基础地址
 * @data {unknown} uploadImgUrl   - 上传Img地址
 * @data {Object}  headers        - 上传的图片服务器地址
 * @data {Array}   fileList       - 文件列表
 *
 * 事件说明：
 * @event handleBeforeUpload       - 上传前loading加载 上传前loading加载
 * @event handleExceed             - 文件个数超出 文件个数超出
 * @event handleUploadSuccess      - 上传成功回调 上传成功回调
 * @event handleDelete             - 删除图片 删除图片
 * @event uploadedSuccessfully     - 上传结束处理 上传结束处理
 * @event handleUploadError        - 上传失败 上传失败
 * @event handlePictureCardPreview - 预览 预览
 * @event listToString             - 对象转成指定字符串分隔 对象转成指定字符串分隔
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { getToken } from '@/utils/auth'
import { isExternal } from '@/utils/validate'
import Sortable from 'sortablejs'
export default
{
  props:
  {
    modelValue: [String, Object, Array],
    // 上传接口地址
    action: { type: String, default: '/common/upload' },
    // 上传携带的参数
    data: { type: Object },
    // 图片数量限制
    limit: { type: Number, default: 5 },
    // 大小限制(MB)
    fileSize: { type: Number, default: 5 },
    // 文件类型, 例如['png', 'jpg', 'jpeg']
    /**
     * 默认
     * @returns {Array} 处理后得到的列表
     */
    fileType: { type: Array, default: () => ['png', 'jpg', 'jpeg'] },
    // 是否显示提示
    isShowTip: { type: Boolean, default: true },
    // 禁用组件（仅查看图片）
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
    componentData.dialogImageUrl = ''
    componentData.dialogVisible = false
    componentData.baseUrl = import.meta.env.VITE_APP_BASE_API
    componentData.uploadImgUrl = import.meta.env.VITE_APP_BASE_API + this.$props.action
    // 上传的图片服务器地址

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
     * 计算组件-上传的动态类名
     * @returns {Object} 模板绑定结果
     */
    fileListLimitClass()
    {
      return {
        hide: this.fileList.length >= this.limit,
      }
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
            // 首先将值转为数组
            const list = Array.isArray(val) ? val : this.$props.modelValue.split(',')
            // 然后将数组转为对象数组

            this.fileList = list.map((item) =>
            {
              if (typeof item === 'string')
              {
                if (item.indexOf(this.baseUrl) === -1 && !isExternal(item))
                {
                  item = {
                    name: this.baseUrl + item,
                    url: this.baseUrl + item,
                  }
                }
                else
                {
                  item = {
                    name: item,
                    url: item,
                  }
                }
              }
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
        const element = this.$refs.imageUpload?.$el?.querySelector('.el-upload-list')
        Sortable.create(element, {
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
     * 上传前loading加载
     * @param {File|Object} file - 文件
     * @returns {Boolean} 是否满足对应条件
     */
    handleBeforeUpload(file)
    {
      let isImg = false
      if (this.$props.fileType.length)
      {
        let fileExtension = ''
        if (file.name.lastIndexOf('.') > -1)
        {
          fileExtension = file.name.slice(file.name.lastIndexOf('.') + 1)
        }
        isImg = this.$props.fileType.some((type) =>
        {
          if (file.type.indexOf(type) > -1) return true
          if (fileExtension && fileExtension.indexOf(type) > -1) return true
          return false
        })
      }
      else
      {
        isImg = file.type.indexOf('image') > -1
      }
      if (!isImg)
      {
        this.$modal.msgError(`文件格式不正确，请上传${this.$props.fileType.join('/')}图片格式文件!`)
        return false
      }
      if (file.name.includes(','))
      {
        this.$modal.msgError('文件名不正确，不能包含英文逗号!')
        return false
      }
      if (this.$props.fileSize)
      {
        const isLt = file.size / 1024 / 1024 < this.$props.fileSize
        if (!isLt)
        {
          this.$modal.msgError(`上传头像图片大小不能超过 ${this.$props.fileSize} MB!`)
          return false
        }
      }
      this.$modal.loading('正在上传图片，请稍候...')
      this.number++
    },
    /**
     * 文件个数超出
     */
    handleExceed()
    {
      this.$modal.msgError(`上传文件数量不能超过 ${this.$props.limit} 个!`)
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
        this.$refs.imageUpload.handleRemove(file)
        this.uploadedSuccessfully()
      }
    },
    /**
     * 删除图片
     * @param {File|Object} file - 文件
     * @returns {Boolean} 是否满足对应条件
     */
    handleDelete(file)
    {
      const findex = this.fileList.map((f) => f.name).indexOf(file.name)
      if (findex > -1 && this.uploadList.length === this.number)
      {
        this.fileList.splice(findex, 1)
        this.$emit('update:modelValue', this.listToString(this.fileList))
        return false
      }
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
     * 上传失败
     */
    handleUploadError()
    {
      this.$modal.msgError('上传图片失败')
      this.$modal.closeLoading()
    },
    /**
     * 预览
     * @param {File|Object} file - 文件
     */
    handlePictureCardPreview(file)
    {
      this.dialogImageUrl = file.url
      this.dialogVisible = true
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
        if (undefined !== list[i].url && list[i].url.indexOf('blob:') !== 0)
        {
          strs += list[i].url.replace(this.baseUrl, '') + separator
        }
      }
      return strs != '' ? strs.substr(0, strs.length - 1) : ''
    },
  },
}
</script>
