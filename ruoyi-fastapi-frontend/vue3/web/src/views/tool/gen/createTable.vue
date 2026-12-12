<style lang="scss" scoped>
</style>

<template>
  <!-- 创建表 -->
  <el-dialog
    v-model="visible"
    title="创建表"
    width="800px"
    top="5vh"
    append-to-body>
    <el-form label-width="80px">
      <el-form-item label="数据源" required>
        <el-select
          v-model="dataSourceName"
          style="width: 260px"
          placeholder="请选择数据源"
          filterable>
          <el-option
            :key="source.name"
            v-for="source in $props.dataSources"
            :label="source.name + '（' + source.dbType + '）'"
            :value="source.name" />
        </el-select>
      </el-form-item>
    </el-form>
    <span>创建表语句(支持多个建表语句)：</span>
    <el-input
      v-model="content"
      type="textarea"
      :rows="10"
      placeholder="请输入文本"></el-input>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="handleImportTable">确 定</el-button>
        <el-button @click="visible = false">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
/**
 * 组件名称：createTable
 * 功能说明：页面 / 开发工具 / 代码生成 / 创建表格组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Array} dataSources - 数据数据源
 *
 * 变量说明：
 * @data {Boolean} visible        - 显示状态
 * @data {String}  content        - 内容
 * @data {String}  dataSourceName - 数据来源名称
 *
 * 事件说明：
 * @event show              - 显示弹框
 * @event handleImportTable - 导入按钮操作
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { createTable } from '@/api/tool/gen'
export default
{
  emits: ['ok'],
  expose: ['show'],
  props:
  {
    /**
     * 默认
     * @returns {Array} 处理后得到的列表
     */
    dataSources: { type: Array, default: () => [] },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.visible = false
    componentData.content = ''
    componentData.dataSourceName = ''
    return componentData
  },
  methods:
  {
    /**
     * 显示弹框
     */
    show()
    {
      this.visible = true
      const defaultSource =
        this.$props.dataSources.find((source) => source.isDefault) || this.$props.dataSources[0]
      this.dataSourceName = defaultSource?.name || ''
    },
    /**
     * 导入按钮操作
     */
    handleImportTable()
    {
      if (this.content === '')
      {
        this.$modal.msgError('请输入建表语句')
        return
      }
      if (!this.dataSourceName)
      {
        this.$modal.msgError('请选择数据源')
        return
      }
      createTable({
        sql: this.content,
        dataSourceName: this.dataSourceName,
      }).then((res) =>
      {
        this.$modal.msgSuccess(res.msg)
        if (res.code === 200)
        {
          this.visible = false
          this.$emit('ok')
        }
      })
    },
  },
}
</script>
