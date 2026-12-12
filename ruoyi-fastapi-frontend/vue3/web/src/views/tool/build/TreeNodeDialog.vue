<style lang="scss" scoped>
</style>

<template>
  <div>
    <el-dialog
      v-model="open"
      title="添加选项"
      width="800px"
      :close-on-click-modal="false"
      :modal-append-to-body="false"
      @open="onOpen"
      @close="onClose">
      <el-form
        ref="treeNodeForm"
        :model="formData"
        :rules="rules"
        label-width="100px">
        <el-col :span="24">
          <el-form-item label="选项名" prop="label">
            <el-input
              v-model="formData.label"
              placeholder="请输入选项名"
              clearable />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="选项值" prop="value">
            <el-input
              v-model="formData.value"
              placeholder="请输入选项值"
              clearable>
              <template #append>
                <el-select v-model="dataType" :style="elSelectStyle">
                  <el-option
                    :key="index"
                    v-for="(item, index) in dataTypeOptions"
                    :label="item.label"
                    :value="item.value"
                    :disabled="item.disabled" />
                </el-select>
              </template>
            </el-input>
          </el-form-item>
        </el-col>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="handelConfirm">确 定</el-button>
          <el-button @click="onClose">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
/**
 * 组件名称：TreeNodeDialog
 * 功能说明：页面 / 开发工具 / 表单构建 / 树节点对话框组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {unknown} modelValue - 模型值
 *
 * 变量说明：
 * @data {Object} formData        - 表单数据
 * @data {Object} rules           - 规则
 * @data {String} dataType        - 数据类型
 * @data {Array}  dataTypeOptions - 数据类型选项
 * @data {Number} id              - 标识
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
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.formData = {
      label: undefined,
      value: undefined,
    }
    componentData.rules = markRaw({
      label: [
        {
          required: true,
          message: '请输入选项名',
          trigger: 'blur',
        },
      ],
      value: [
        {
          required: true,
          message: '请输入选项值',
          trigger: 'blur',
        },
      ],
    })
    componentData.dataType = 'string'
    componentData.dataTypeOptions = [
      {
        label: '字符串',
        value: 'string',
      },
      {
        label: '数字',
        value: 'number',
      },
    ]
    componentData.id = 100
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
    /**
     * 计算组件-选择的动态样式
     * @returns {Object} 模板绑定结果
     */
    elSelectStyle()
    {
      return {
        width: '100px',
      }
    },
  },
  methods:
  {
    /**
     * 处理打开状态
     */
    onOpen()
    {
      this.formData = {
        label: undefined,
        value: undefined,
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
      this.$refs.treeNodeForm.validate((valid) =>
      {
        if (!valid) return
        if (this.dataType === 'number')
        {
          this.formData.value = parseFloat(this.formData.value)
        }
        this.formData.id = this.id++
        this.$emit('commit', this.formData)
        this.onClose()
      })
    },
  },
}
</script>
