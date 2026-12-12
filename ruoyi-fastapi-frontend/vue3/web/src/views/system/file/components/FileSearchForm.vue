<style lang="scss" scoped>
</style>

<template>
  <!-- 表单与查询条件 -->
  <el-form
    ref="queryRef"
    :model="queryParamsModel"
    v-show="show"
    :inline="true"
    label-width="68px">
    <!-- 文件名称 -->
    <el-form-item label="文件名称" prop="originalName">
      <el-input
        v-model="queryParamsModel.originalName"
        style="width: 200px"
        placeholder="请输入原始文件名"
        clearable
        @keyup.enter="$emit('query')" />
    </el-form-item>
    <!-- 访问类型 -->
    <el-form-item label="访问类型" prop="accessType">
      <el-select
        v-model="queryParamsModel.accessType"
        style="width: 200px"
        placeholder="请选择访问类型"
        clearable>
        <el-option label="公开文件" value="public" />
        <el-option label="受保护文件" value="private" />
      </el-select>
    </el-form-item>
    <!-- 文件状态 -->
    <el-form-item label="文件状态" prop="status">
      <el-select
        v-model="queryParamsModel.status"
        style="width: 200px"
        placeholder="请选择文件状态"
        clearable>
        <el-option label="正常" value="active" />
        <el-option label="已删除" value="deleted" />
        <el-option label="清理中" value="purging" />
      </el-select>
    </el-form-item>
    <!-- 上传用户 -->
    <el-form-item label="上传用户" prop="createBy">
      <el-input
        v-model="queryParamsModel.createBy"
        style="width: 200px"
        placeholder="请输入上传用户"
        clearable
        @keyup.enter="$emit('query')" />
    </el-form-item>
    <!-- 所有者 -->
    <el-form-item label="所有者" prop="ownerName">
      <el-input
        v-model="queryParamsModel.ownerName"
        style="width: 200px"
        placeholder="请输入所有者"
        clearable
        @keyup.enter="$emit('query')" />
    </el-form-item>
    <!-- 所属部门 -->
    <el-form-item label="所属部门" prop="deptId">
      <el-tree-select
        v-model="queryParamsModel.deptId"
        style="width: 200px"
        :data="deptOptions"
        :props="{ value: 'id', label: 'label', children: 'children' }"
        value-key="id"
        placeholder="请选择所属部门"
        filterable
        clearable
        check-strictly
        :render-after-expand="false" />
    </el-form-item>
    <!-- 过期状态 -->
    <el-form-item label="过期状态" prop="expirationStatus">
      <el-select
        v-model="queryParamsModel.expirationStatus"
        style="width: 200px"
        placeholder="请选择过期状态"
        clearable>
        <el-option label="永久有效" value="permanent" />
        <el-option label="有效" value="valid" />
        <el-option label="7天内过期" value="expiring" />
        <el-option label="已过期" value="expired" />
      </el-select>
    </el-form-item>
    <!-- 上传时间 -->
    <el-form-item label="上传时间">
      <el-date-picker
        v-model="dateRangeModel"
        style="width: 200px"
        value-format="YYYY-MM-DD HH:mm:ss"
        type="datetimerange"
        range-separator="-"
        start-placeholder="开始时间"
        end-placeholder="结束时间" />
    </el-form-item>
    <el-form-item>
      <el-button
        type="primary"
        icon="Search"
        @click="$emit('query')">搜索</el-button>
      <el-button icon="Refresh" @click="handleReset">重置</el-button>
    </el-form-item>
  </el-form>
</template>

<script>
/**
 * 组件名称：FileSearchForm
 * 功能说明：页面 / 系统管理 / 文件 / 组件 / 文件搜索表单组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Boolean} show        - 显示
 * @prop {Array}   deptOptions - 部门选项
 * @prop {Object}  queryParams - 查询参数
 * @prop {Array}   dateRange   - 日期范围
 *
 * 事件说明：
 * @event handleReset - 处理重置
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
  emits: ['query', 'reset', 'update:queryParams', 'update:dateRange'],
  props:
  {
    show: { type: Boolean, default: true },
    /**
     * 默认
     * @returns {Array} 处理后得到的列表
     */
    deptOptions: { type: Array, default: () => [] },
    queryParams: { type: Object, required: true },
    /**
     * 默认
     * @returns {Array} 处理后得到的列表
     */
    dateRange: { type: Array, default: () => [] },
  },
  computed:
  {
    queryParamsModel:
    {
      /**
       * 读取 queryParamsModel 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.$props.queryParams
      },
      /**
       * 更新 queryParamsModel 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.$emit('update:queryParams', value)
      },
    },
    dateRangeModel:
    {
      /**
       * 读取 dateRangeModel 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.$props.dateRange
      },
      /**
       * 更新 dateRangeModel 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.$emit('update:dateRange', value)
      },
    },
  },
  methods:
  {
    /**
     * 处理重置
     */
    handleReset()
    {
      this.dateRangeModel = []
      this.$refs.queryRef?.resetFields()
      this.$emit('reset')
    },
  },
}
</script>
