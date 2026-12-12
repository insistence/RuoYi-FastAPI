<style lang="scss" scoped>
.user-info-head { position: relative; display: inline-block; height: 120px; }
.user-info-head:hover:after { position: absolute; left: 0; right: 0; top: 0; bottom: 0; background: rgba(0, 0, 0, 0.5); font-size: 24px; font-style: normal; color: #eee; content: "+"; border-radius: 50%; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; cursor: pointer; line-height: 110px; }
</style>

<template>
  <div class="user-info-head" @click="editCropper()">
    <img
      class="img-circle img-lg"
      :src="options.img"
      title="点击上传头像" />
    <el-dialog
      v-model="open"
      :title="title"
      width="800px"
      append-to-body
      @opened="modalOpened"
      @close="closeDialog">
      <el-row>
        <el-col
          :style="elColStyle"
          :xs="24"
          :md="12">
          <vue-cropper
            ref="cropper"
            v-if="visible"
            :img="options.img"
            :info="true"
            :autoCrop="options.autoCrop"
            :autoCropWidth="options.autoCropWidth"
            :autoCropHeight="options.autoCropHeight"
            :fixedBox="options.fixedBox"
            :outputType="options.outputType"
            @real-time="realTime" />
        </el-col>
        <el-col
          :style="elColStyle2"
          :xs="24"
          :md="12">
          <div class="avatar-upload-preview">
            <img :style="options.previews.img" :src="options.previews.url" />
          </div>
        </el-col>
      </el-row>
      <br />
      <el-row>
        <el-col :lg="2" :md="2">
          <el-upload
            action="#"
            :http-request="requestUpload"
            :show-file-list="false"
            :before-upload="beforeUpload">
            <el-button>
              选择
              <el-icon class="el-icon--right"><upload /></el-icon>
            </el-button>
          </el-upload>
        </el-col>
        <el-col :lg="{ span: 1, offset: 2 }" :md="2">
          <el-button icon="Plus" @click="changeScale(1)"></el-button>
        </el-col>
        <el-col :lg="{ span: 1, offset: 1 }" :md="2">
          <el-button icon="Minus" @click="changeScale(-1)"></el-button>
        </el-col>
        <el-col :lg="{ span: 1, offset: 1 }" :md="2">
          <el-button icon="RefreshLeft" @click="rotateLeft()"></el-button>
        </el-col>
        <el-col :lg="{ span: 1, offset: 1 }" :md="2">
          <el-button icon="RefreshRight" @click="rotateRight()"></el-button>
        </el-col>
        <el-col :lg="{ span: 2, offset: 6 }" :md="2">
          <el-button type="primary" @click="uploadImg()">提 交</el-button>
        </el-col>
      </el-row>
    </el-dialog>
  </div>
</template>

<script>
/**
 * 组件名称：userAvatar
 * 功能说明：页面 / 系统管理 / 用户 / 个人资料 / 用户头像组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Object}  userStore - 用户状态仓库
 * @data {Boolean} open      - 打开状态
 * @data {Boolean} visible   - 显示状态
 * @data {String}  title     - 标题
 * @data {Object}  options   - 图片裁剪数据
 *
 * 事件说明：
 * @event editCropper   - 编辑头像
 * @event modalOpened   - 打开弹出层结束时的回调
 * @event requestUpload - 覆盖默认上传行为
 * @event rotateLeft    - 向左旋转
 * @event rotateRight   - 向右旋转
 * @event changeScale   - 图片缩放
 * @event beforeUpload  - 上传预处理
 * @event uploadImg     - 上传图片
 * @event realTime      - 实时预览
 * @event closeDialog   - 关闭窗口
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import 'vue-cropper/dist/index.css'
import { VueCropper } from 'vue-cropper'
import { uploadAvatar } from '@/api/system/user'
import useUserStore from '@/store/modules/user'
export default
{
  components:
  {
    VueCropper,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.userStore = useUserStore()
    componentData.open = false
    componentData.visible = false
    componentData.title = '修改头像'
    //图片裁剪数据

    componentData.options = {
      img: componentData.userStore.avatar,
      // 裁剪图片的地址
      autoCrop: true,
      // 是否默认生成截图框
      autoCropWidth: 200,
      // 默认生成截图框宽度
      autoCropHeight: 200,
      // 默认生成截图框高度
      fixedBox: true,
      // 固定截图框大小 不允许改变
      outputType: 'png',
      // 默认生成截图为PNG格式
      filename: 'avatar',
      // 文件名称
      previews: {}, //预览数据
    }
    return componentData
  },
  computed:
  {
    /**
     * 计算组件-col的动态样式
     * @returns {Object} 模板绑定结果
     */
    elColStyle()
    {
      return {
        height: '350px',
      }
    },
    /**
     * 计算组件-col的动态样式
     * @returns {Object} 模板绑定结果
     */
    elColStyle2()
    {
      return {
        height: '350px',
      }
    },
  },
  methods:
  {
    /**
     * 编辑头像
     */
    editCropper()
    {
      this.open = true
    },
    /**
     * 打开弹出层结束时的回调
     */
    modalOpened()
    {
      this.visible = true
    },
    /**
     * 覆盖默认上传行为
     */
    requestUpload()
    {
    },
    /**
     * 向左旋转
     */
    rotateLeft()
    {
      this.$refs.cropper.rotateLeft()
    },
    /**
     * 向右旋转
     */
    rotateRight()
    {
      this.$refs.cropper.rotateRight()
    },
    /**
     * 图片缩放
     * @param {unknown} num - 数量
     */
    changeScale(num)
    {
      num = num || 1
      this.$refs.cropper.changeScale(num)
    },
    /**
     * 上传预处理
     * @param {File|Object} file - 文件
     */
    beforeUpload(file)
    {
      if (file.type.indexOf('image/') == -1)
      {
        this.$modal.msgError('文件格式错误，请上传图片类型,如：JPG，PNG后缀的文件。')
      }
      else
      {
        const reader = new FileReader()
        reader.readAsDataURL(file)
        reader.onload = () =>
        {
          this.options.img = reader.result
          this.options.filename = file.name
        }
      }
    },
    /**
     * 上传图片
     */
    uploadImg()
    {
      this.$refs.cropper.getCropBlob((data) =>
      {
        const formData = new FormData()
        formData.append('avatarfile', data, this.options.filename)
        uploadAvatar(formData).then((response) =>
        {
          this.open = false
          this.options.img = import.meta.env.VITE_APP_BASE_API + response.imgUrl
          this.userStore.avatar = this.options.img
          this.$modal.msgSuccess('修改成功')
          this.visible = false
        })
      })
    },
    /**
     * 实时预览
     * @param {unknown} data - 数据
     */
    realTime(data)
    {
      this.options.previews = data
    },
    /**
     * 关闭窗口
     */
    closeDialog()
    {
      this.options.img = this.userStore.avatar
      this.options.visible = false
    },
  },
}
</script>
