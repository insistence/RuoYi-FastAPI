<style lang="scss" scoped>
</style>

<template>
  <el-dialog
    v-model="open"
    width="500px"
    title="选择生成类型"
    @open="onOpen"
    @close="onClose">
    <el-form
      ref="codeTypeForm"
      :model="formData"
      :rules="rules"
      label-width="100px">
      <el-form-item label="生成类型" prop="type">
        <el-radio-group v-model="formData.type">
          <el-radio-button
            :key="index"
            v-for="(item, index) in typeOptions"
            :label="item.value">
            {{ item.label }}
          </el-radio-button>
        </el-radio-group>
      </el-form-item>
      <el-form-item
        v-if="showFileName"
        label="文件名"
        prop="fileName">
        <el-input
          v-model="formData.fileName"
          placeholder="请输入文件名"
          clearable />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="onClose">取消</el-button>
      <el-button type="primary" @click="handelConfirm">确定</el-button>
    </template>
  </el-dialog>
</template>

<script>
/**
 * 组件名称：CodeTypeDialog
 * 功能说明：页面 / 开发工具 / 表单构建 / 代码类型对话框组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {unknown} modelValue   - 模型值
 * @prop {Boolean} showFileName - 显示文件名称
 *
 * 变量说明：
 * @data {Object} formData    - 表单数据
 * @data {Object} rules       - 规则
 * @data {Array}  typeOptions - 类型选项
 *
 * 事件说明：
 * @event onOpen        - 处理打开状态
 * @event onClose       - 处理关闭
 * @event handelConfirm - 处理确认
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
export default
{
  emits: ['update:modelValue', 'confirm'],
  props:
  {
    modelValue: {},
    showFileName: Boolean,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.formData = {
      fileName: undefined,
      type: 'file',
    }
    componentData.rules = markRaw({
      fileName: [
        {
          required: true,
          message: '请输入文件名',
          trigger: 'blur',
        },
      ],
      type: [
        {
          required: true,
          message: '生成类型不能为空',
          trigger: 'change',
        },
      ],
    })
    componentData.typeOptions = [
      {
        label: '页面',
        value: 'file',
      },
      {
        label: '弹窗',
        value: 'dialog',
      },
    ]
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
  },
  methods:
  {
    /**
     * 处理打开状态
     */
    onOpen()
    {
      if (this.$props.showFileName)
      {
        this.formData.fileName = `${+new Date()}.vue`
      }
    },
    /**
     * 处理关闭
     */
    onClose()
    {
      this.open = false
    },
    /**
     * 处理确认
     */
    handelConfirm()
    {
      this.$refs.codeTypeForm.validate((valid) =>
      {
        if (!valid) return
        this.$emit('confirm', {
          ...this.formData,
        })
        this.onClose()
      })
    },
  },
}
</script>
