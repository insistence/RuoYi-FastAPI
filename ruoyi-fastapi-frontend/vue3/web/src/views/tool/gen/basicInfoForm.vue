<style lang="scss" scoped>
</style>

<template>
  <el-form
    ref="basicInfoForm"
    :model="info"
    :rules="rules"
    label-width="150px">
    <el-row>
      <el-col :span="12">
        <el-form-item label="表名称" prop="tableName">
          <el-input v-model="info.tableName" placeholder="请输入仓库名称" />
        </el-form-item>
      </el-col>
      <el-col :span="12">
        <el-form-item label="表描述" prop="tableComment">
          <el-input v-model="info.tableComment" placeholder="请输入" />
        </el-form-item>
      </el-col>
      <el-col :span="12">
        <el-form-item label="实体类名称" prop="className">
          <el-input v-model="info.className" placeholder="请输入" />
        </el-form-item>
      </el-col>
      <el-col :span="12">
        <el-form-item label="作者" prop="functionAuthor">
          <el-input v-model="info.functionAuthor" placeholder="请输入" />
        </el-form-item>
      </el-col>
      <el-col :span="24">
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="info.remark"
            type="textarea"
            :rows="3"></el-input>
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</template>

<script>
/**
 * 组件名称：basicInfoForm
 * 功能说明：页面 / 开发工具 / 代码生成 / Basic信息表单组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Object} info - 信息
 *
 * 变量说明：
 * @data {Object} rules - 表单校验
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
  props:
  {
    info: { type: Object, default: null },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    // 表单校验

    componentData.rules = {
      tableName: [
        {
          required: true,
          message: '请输入表名称',
          trigger: 'blur',
        },
      ],
      tableComment: [
        {
          required: true,
          message: '请输入表描述',
          trigger: 'blur',
        },
      ],
      className: [
        {
          required: true,
          message: '请输入实体类名称',
          trigger: 'blur',
        },
      ],
      functionAuthor: [
        {
          required: true,
          message: '请输入作者',
          trigger: 'blur',
        },
      ],
    }
    return componentData
  },
}
</script>
