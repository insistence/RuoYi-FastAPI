<style lang="scss" scoped>
</style>

<template>
  <!-- 表单与查询条件 -->
  <el-form
    ref="genInfoForm"
    :model="info"
    :rules="rules"
    label-width="150px">
    <!-- 布局与操作区域 -->
    <el-row>
      <el-col :span="12">
        <el-form-item prop="tplCategory">
          <template #label>生成模板</template>
          <el-select v-model="info.tplCategory" @change="tplSelectChange">
            <el-option label="单表（增删改查）" value="crud" />
            <el-option label="树表（增删改查）" value="tree" />
            <el-option label="主子表（增删改查）" value="sub" />
          </el-select>
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item prop="tplWebType">
          <template #label>前端类型</template>
          <el-select v-model="info.tplWebType">
            <el-option label="Vue2 Element UI 模版" value="element-ui" />
            <el-option label="Vue3 Element Plus 模版" value="element-plus" />
          </el-select>
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item prop="packageName">
          <template #label>
            生成包路径
            <el-tooltip content="生成在哪个python模块下，例如 module_admin.system，system为子系统名" placement="top">
              <el-icon><question-filled /></el-icon>
            </el-tooltip>
          </template>
          <el-input v-model="info.packageName" />
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item prop="moduleName">
          <template #label>
            生成模块名
            <el-tooltip content="可理解为子系统名，例如 system" placement="top">
              <el-icon><question-filled /></el-icon>
            </el-tooltip>
          </template>
          <el-input v-model="info.moduleName" />
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item prop="businessName">
          <template #label>
            生成业务名
            <el-tooltip content="可理解为功能英文名，例如 user" placement="top">
              <el-icon><question-filled /></el-icon>
            </el-tooltip>
          </template>
          <el-input v-model="info.businessName" />
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item prop="functionName">
          <template #label>
            生成功能名
            <el-tooltip content="用作类描述，例如 用户" placement="top">
              <el-icon><question-filled /></el-icon>
            </el-tooltip>
          </template>
          <el-input v-model="info.functionName" />
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item prop="formColNum">
          <template #label>
            表单布局
            <el-tooltip content="选择表单的栅格布局方式" placement="top">
              <el-icon><question-filled /></el-icon>
            </el-tooltip>
          </template>
          <el-select v-model="info.formColNum">
            <el-option label="单列" :value="1" />
            <el-option label="双列" :value="2" />
            <el-option label="三列" :value="3" />
          </el-select>
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item prop="genView">
          <template #label>扩展功能</template>
          <el-checkbox v-model="info.view">生成详情页</el-checkbox>
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item prop="genType">
          <template #label>
            生成代码方式
            <el-tooltip content="默认为zip压缩包下载，也可以自定义生成路径" placement="top">
              <el-icon><question-filled /></el-icon>
            </el-tooltip>
          </template>
          <el-radio v-model="info.genType" value="0">zip压缩包</el-radio>
          <el-radio v-model="info.genType" value="1">自定义路径</el-radio>
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item>
          <template #label>
            上级菜单
            <el-tooltip content="分配到指定菜单下，例如 系统管理" placement="top">
              <el-icon><question-filled /></el-icon>
            </el-tooltip>
          </template>
          <el-tree-select
            v-model="info.parentMenuId"
            :data="menuOptions"
            :props="{ value: 'menuId', label: 'menuName', children: 'children' }"
            placeholder="请选择系统菜单"
            check-strictly />
        </el-form-item>
      </el-col>

      <el-col v-if="info.genType == '1'" :span="24">
        <el-form-item prop="genPath">
          <template #label>
            自定义路径
            <el-tooltip content="填写磁盘绝对路径，若不填写，则生成到当前Web项目下" placement="top">
              <el-icon><question-filled /></el-icon>
            </el-tooltip>
          </template>
          <el-input v-model="info.genPath">
            <template #append>
              <el-dropdown>
                <el-button type="primary">
                  最近路径快速选择
                  <i class="el-icon-arrow-down el-icon--right"></i>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item @click="info.genPath = '/'">恢复默认的生成基础路径</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </template>
          </el-input>
        </el-form-item>
      </el-col>
    </el-row>

    <template v-if="info.tplCategory == 'tree'">
      <h4 class="form-header">其他信息</h4>
      <!-- 布局与操作区域 -->
      <el-row v-show="info.tplCategory == 'tree'">
        <el-col :span="12">
          <el-form-item>
            <template #label>
              树编码字段
              <el-tooltip content="树显示的编码字段名， 如：dept_id" placement="top">
                <el-icon><question-filled /></el-icon>
              </el-tooltip>
            </template>
            <el-select v-model="info.treeCode" placeholder="请选择">
              <el-option
                :key="index"
                v-for="(column, index) in info.columns"
                :label="column.columnName + '：' + column.columnComment"
                :value="column.columnName"></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item>
            <template #label>
              树父编码字段
              <el-tooltip content="树显示的父编码字段名， 如：parent_Id" placement="top">
                <el-icon><question-filled /></el-icon>
              </el-tooltip>
            </template>
            <el-select v-model="info.treeParentCode" placeholder="请选择">
              <el-option
                :key="index"
                v-for="(column, index) in info.columns"
                :label="column.columnName + '：' + column.columnComment"
                :value="column.columnName"></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item>
            <template #label>
              树名称字段
              <el-tooltip content="树节点的显示名称字段名， 如：dept_name" placement="top">
                <el-icon><question-filled /></el-icon>
              </el-tooltip>
            </template>
            <el-select v-model="info.treeName" placeholder="请选择">
              <el-option
                :key="index"
                v-for="(column, index) in info.columns"
                :label="column.columnName + '：' + column.columnComment"
                :value="column.columnName"></el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
    </template>

    <template v-if="info.tplCategory == 'sub'">
      <h4 class="form-header">关联信息</h4>
      <!-- 布局与操作区域 -->
      <el-row>
        <el-col :span="12">
          <el-form-item>
            <template #label>
              关联子表的表名
              <el-tooltip content="关联子表的表名， 如：sys_user" placement="top">
                <el-icon><question-filled /></el-icon>
              </el-tooltip>
            </template>
            <el-select
              v-model="info.subTableName"
              placeholder="请选择"
              @change="subSelectChange">
              <el-option
                :key="index"
                v-for="(table, index) in tables"
                :label="table.tableName + '：' + table.tableComment"
                :value="table.tableName"></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item>
            <template #label>
              子表关联的外键名
              <el-tooltip content="子表关联的外键名， 如：user_id" placement="top">
                <el-icon><question-filled /></el-icon>
              </el-tooltip>
            </template>
            <el-select v-model="info.subTableFkName" placeholder="请选择">
              <el-option
                :key="index"
                v-for="(column, index) in subColumns"
                :label="column.columnName + '：' + column.columnComment"
                :value="column.columnName"></el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
    </template>
  </el-form>
</template>

<script>
/**
 * 组件名称：genInfoForm
 * 功能说明：页面 / 开发工具 / 代码生成 / 代码生成信息表单组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Object} info   - 信息
 * @prop {Array}  tables - 表集合
 *
 * 变量说明：
 * @data {Array}  subColumns  - 子项列
 * @data {Array}  menuOptions - 菜单选项
 * @data {Object} rules       - 表单校验
 *
 * 事件说明：
 * @event subSelectChange    - 子项选择变更
 * @event tplSelectChange    - Tpl选择变更
 * @event setSubTableColumns - 设置子项表格列
 * @event getMenuTreeselect  - 查询菜单下拉树结构
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { listMenu } from '@/api/system/menu'
export default
{
  props:
  {
    info: { type: Object, default: null },
    tables: { type: Array, default: null },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.subColumns = []
    componentData.menuOptions = []
    // 表单校验

    componentData.rules = {
      tplCategory: [
        {
          required: true,
          message: '请选择生成模板',
          trigger: 'blur',
        },
      ],
      packageName: [
        {
          required: true,
          message: '请输入生成包路径',
          trigger: 'blur',
        },
      ],
      moduleName: [
        {
          required: true,
          message: '请输入生成模块名',
          trigger: 'blur',
        },
      ],
      businessName: [
        {
          required: true,
          message: '请输入生成业务名',
          trigger: 'blur',
        },
      ],
      functionName: [
        {
          required: true,
          message: '请输入生成功能名',
          trigger: 'blur',
        },
      ],
    }
    return componentData
  },
  computed:
  {
    /**
     * 提供 $props.info.subTableName 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource1()
    {
      return this.$props.info.subTableName
    },
    /**
     * 提供 $props.info.tplWebType 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource2()
    {
      return this.$props.info.tplWebType
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 $props.info.subTableName 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return ((val) =>
        {
          this.setSubTableColumns(val)
        })(newValue, oldValue, onCleanup)
      },
    },
    watchSource2:
    {
      /**
       * 响应 $props.info.tplWebType 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return ((val) =>
        {
          if (val === '')
          {
            this.$props.info.tplWebType = 'element-plus'
          }
        })(newValue, oldValue, onCleanup)
      },
    },
  },
  /**
   * 处理组件挂载
   */
  mounted()
  {
    this.getMenuTreeselect()
  },
  methods:
  {
    /**
     * 子项选择变更
     * @param {unknown} value - 值
     */
    subSelectChange(value)
    {
      this.$props.info.subTableFkName = ''
    },
    /**
     * Tpl选择变更
     * @param {unknown} value - 值
     */
    tplSelectChange(value)
    {
      if (value !== 'sub')
      {
        this.$props.info.subTableName = ''
        this.$props.info.subTableFkName = ''
      }
    },
    /**
     * 设置子项表格列
     * @param {unknown} value - 值
     */
    setSubTableColumns(value)
    {
      for (let item in this.$props.tables)
      {
        const name = this.$props.tables[item].tableName
        if (value === name)
        {
          this.subColumns = this.$props.tables[item].columns
          break
        }
      }
    },
    /**
     * 查询菜单下拉树结构
     */
    getMenuTreeselect()
    {
      listMenu().then((response) =>
      {
        this.menuOptions = this.handleTree(response.data, 'menuId')
      })
    },
  },
}
</script>
