<style lang="scss" scoped>
</style>

<template>
  <el-card>
    <!-- 分页签内容 -->
    <el-tabs v-model="activeName">
      <!-- 基本信息 -->
      <el-tab-pane label="基本信息" name="basic">
        <basic-info-form ref="basicInfo" :info="info" />
      </el-tab-pane>
      <!-- 字段信息 -->
      <el-tab-pane label="字段信息" name="columnInfo">
        <!-- 列表与表格数据 -->
        <el-table
          ref="dragTable"
          :data="columns"
          row-key="columnId"
          :max-height="tableHeight">
          <el-table-column
            label="序号"
            type="index"
            min-width="5%"
            class-name="allowDrag" />
          <el-table-column
            label="字段列名"
            prop="columnName"
            min-width="10%"
            :show-overflow-tooltip="true"
            class-name="allowDrag" />
          <el-table-column label="字段描述" min-width="10%">
            <template #default="scope">
              <el-input v-model="scope.row.columnComment"></el-input>
            </template>
          </el-table-column>
          <el-table-column
            label="物理类型"
            prop="columnType"
            min-width="10%"
            :show-overflow-tooltip="true" />
          <el-table-column label="Python类型" min-width="11%">
            <template #default="scope">
              <el-select v-model="scope.row.pythonType">
                <el-option label="str" value="str" />
                <el-option label="int" value="int" />
                <el-option label="float" value="float" />
                <el-option label="Decimal" value="Decimal" />
                <el-option label="date" value="date" />
                <el-option label="time" value="time" />
                <el-option label="datetime" value="datetime" />
                <el-option label="bytes" value="bytes" />
                <el-option label="dict" value="dict" />
                <el-option label="list" value="list" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="Python属性" min-width="10%">
            <template #default="scope">
              <el-input v-model="scope.row.pythonField"></el-input>
            </template>
          </el-table-column>

          <el-table-column label="插入" min-width="5%">
            <template #default="scope">
              <el-checkbox
                v-model="scope.row.isInsert"
                true-value="1"
                false-value="0"></el-checkbox>
            </template>
          </el-table-column>
          <el-table-column label="编辑" min-width="5%">
            <template #default="scope">
              <el-checkbox
                v-model="scope.row.isEdit"
                true-value="1"
                false-value="0"></el-checkbox>
            </template>
          </el-table-column>
          <el-table-column label="列表" min-width="5%">
            <template #default="scope">
              <el-checkbox
                v-model="scope.row.isList"
                true-value="1"
                false-value="0"></el-checkbox>
            </template>
          </el-table-column>
          <el-table-column label="查询" min-width="5%">
            <template #default="scope">
              <el-checkbox
                v-model="scope.row.isQuery"
                true-value="1"
                false-value="0"></el-checkbox>
            </template>
          </el-table-column>
          <el-table-column label="查询方式" min-width="10%">
            <template #default="scope">
              <el-select v-model="scope.row.queryType">
                <el-option label="=" value="EQ" />
                <el-option label="!=" value="NE" />
                <el-option label=">" value="GT" />
                <el-option label=">=" value="GTE" />
                <el-option label="<" value="LT" />
                <el-option label="<=" value="LTE" />
                <el-option label="LIKE" value="LIKE" />
                <el-option label="BETWEEN" value="BETWEEN" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="必填" min-width="5%">
            <template #default="scope">
              <el-checkbox
                v-model="scope.row.isRequired"
                true-value="1"
                false-value="0"></el-checkbox>
            </template>
          </el-table-column>
          <el-table-column label="唯一" min-width="5%">
            <template #default="scope">
              <el-checkbox
                v-model="scope.row.isUnique"
                true-value="1"
                false-value="0"></el-checkbox>
            </template>
          </el-table-column>
          <el-table-column label="显示类型" min-width="12%">
            <template #default="scope">
              <el-select v-model="scope.row.htmlType">
                <el-option label="文本框" value="input" />
                <el-option label="文本域" value="textarea" />
                <el-option label="下拉框" value="select" />
                <el-option label="单选框" value="radio" />
                <el-option label="复选框" value="checkbox" />
                <el-option label="日期（不含时间）" value="date" />
                <el-option label="时间（一天内）" value="time" />
                <el-option label="日期时间（真实时刻）" value="datetime" />
                <el-option label="图片上传" value="imageUpload" />
                <el-option label="文件上传" value="fileUpload" />
                <el-option label="富文本控件" value="editor" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="字典类型" min-width="12%">
            <template #default="scope">
              <el-select
                v-model="scope.row.dictType"
                clearable
                filterable
                placeholder="请选择">
                <el-option
                  :key="dict.dictType"
                  v-for="dict in dictOptions"
                  :label="dict.dictName"
                  :value="dict.dictType">
                  <span style="float: left">{{ dict.dictName }}</span>
                  <span style="float: right; color: #8492a6; font-size: 13px">{{ dict.dictType }}</span>
                </el-option>
              </el-select>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
      <!-- 生成信息 -->
      <el-tab-pane label="生成信息" name="genInfo">
        <gen-info-form
          ref="genInfo"
          :info="info"
          :tables="tables" />
      </el-tab-pane>
    </el-tabs>
    <!-- 表单与查询条件 -->
    <el-form label-width="100px">
      <div style="text-align: center; margin-left: -100px; margin-top: 10px">
        <el-button type="primary" @click="submitForm()">提交</el-button>
        <el-button @click="close()">返回</el-button>
      </div>
    </el-form>
  </el-card>
</template>

<script>
/**
 * 组件名称：editTable
 * 功能说明：页面 / 开发工具 / 代码生成 / 编辑表格组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {String} activeName  - 激活名称
 * @data {String} tableHeight - 表格高度
 * @data {Array}  tables      - 表集合
 * @data {Array}  columns     - 列
 * @data {Array}  dictOptions - 字典选项
 * @data {Object} info        - 信息
 *
 * 事件说明：
 * @event submitForm     - 提交按钮
 * @event getFormPromise - 获取表单Promise
 * @event close          - 关闭
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { getGenTable, updateGenTable } from '@/api/tool/gen'
import { optionselect as getDictOptionselect } from '@/api/system/dict/type'
import basicInfoForm from './basicInfoForm'
import genInfoForm from './genInfoForm'
import Sortable from 'sortablejs'
export default
{
  name: 'GenEdit',
  components:
  {
    basicInfoForm,
    genInfoForm,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.activeName = 'columnInfo'
    componentData.tableHeight = `${document.documentElement.scrollHeight - 245}px`
    componentData.tables = []
    componentData.columns = []
    componentData.dictOptions = []
    componentData.info = {}
    return componentData
  },
  /**
   * 初始化组件业务
   */
  created()
  {
    ;(() =>
    {
      const tableId = this.$route.params && this.$route.params.tableId
      if (tableId)
      {
        // 获取表详细信息
        getGenTable(tableId).then((res) =>
        {
          this.columns = res.data.rows
          this.info = res.data.info
          this.tables = res.data.tables
        })
        /** 查询字典下拉列表*/
        getDictOptionselect().then((response) =>
        {
          this.dictOptions = response.data
        })
      }
    })()

    // 拖动排序
  },
  /**
   * 处理组件挂载
   */
  mounted()
  {
    const element = document.querySelector('.el-table__body > tbody')
    Sortable.create(element, {
      handle: '.allowDrag',
      /**
       * 处理结束
       * @param {unknown} evt - Evt
       */
      onEnd: (evt) =>
      {
        const targetRow = this.columns.splice(evt.oldIndex, 1)[0]
        this.columns.splice(evt.newIndex, 0, targetRow)
        for (const index in this.columns)
        {
          this.columns[index].sort = parseInt(index) + 1
        }
      },
    })
  },
  methods:
  {
    /**
     * 提交按钮
     */
    submitForm()
    {
      const basicForm = this.$refs.basicInfo.$refs.basicInfoForm
      const genForm = this.$refs.genInfo.$refs.genInfoForm
      Promise.all([basicForm, genForm].map(this.getFormPromise)).then((res) =>
      {
        const validateResult = res.every((item) => !!item)
        if (validateResult)
        {
          const genTable = Object.assign({}, this.info)
          genTable.columns = this.columns
          genTable.params = {
            genView: this.info.view ? '1' : '0',
            treeCode: this.info.treeCode,
            treeName: this.info.treeName,
            treeParentCode: this.info.treeParentCode,
            parentMenuId: this.info.parentMenuId,
          }
          updateGenTable(genTable).then((res) =>
          {
            this.$modal.msgSuccess(res.msg)
            if (res.code === 200)
            {
              this.close()
            }
          })
        }
        else
        {
          this.$modal.msgError('表单校验未通过，请重新检查提交内容')
        }
      })
    },
    /**
     * 获取表单Promise
     * @param {Object} form - 表单
     * @returns {unknown} 当前处理结果
     */
    getFormPromise(form)
    {
      return new Promise((resolve) =>
      {
        form.validate((res) =>
        {
          resolve(res)
        })
      })
    },
    /**
     * 关闭
     */
    close()
    {
      const obj = {
        path: '/tool/gen',
        query: {
          t: Date.now(),
          pageNum: this.$route.query.pageNum,
        },
      }
      this.$tab.closeOpenPage(obj)
    },
  },
}
</script>
