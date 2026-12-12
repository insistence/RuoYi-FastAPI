<style lang="scss" scoped>
</style>

<template>
  <div class="app-container">
    <!-- 表单与查询条件 -->
    <el-form
      ref="queryRef"
      :model="queryParams"
      :inline="true"
      v-show="showSearch">
      <!-- 岗位编码 -->
      <el-form-item label="岗位编码" prop="postCode">
        <el-input
          v-model="queryParams.postCode"
          style="width: 200px"
          placeholder="请输入岗位编码"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 岗位名称 -->
      <el-form-item label="岗位名称" prop="postName">
        <el-input
          v-model="queryParams.postName"
          style="width: 200px"
          placeholder="请输入岗位名称"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 状态 -->
      <el-form-item label="状态" prop="status">
        <el-select
          v-model="queryParams.status"
          style="width: 200px"
          placeholder="岗位状态"
          clearable>
          <el-option
            :key="dict.value"
            v-for="dict in sysNormalDisable"
            :label="dict.label"
            :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          icon="Search"
          @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 布局与操作区域 -->
    <el-row class="mb8" :gutter="10">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="Plus"
          v-hasPermi="['system:post:add']"
          @click="handleAdd">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="Edit"
          :disabled="single"
          v-hasPermi="['system:post:edit']"
          @click="handleUpdate">修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          v-hasPermi="['system:post:remove']"
          @click="handleDelete">删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          v-hasPermi="['system:post:export']"
          @click="handleExport">导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
    </el-row>

    <!-- 列表与表格数据 -->
    <el-table
      v-loading="loading"
      :data="postList"
      @selection-change="handleSelectionChange">
      <el-table-column
        type="selection"
        width="55"
        align="center" />
      <!-- 岗位编号 -->
      <el-table-column
        label="岗位编号"
        align="center"
        prop="postId" />
      <!-- 岗位编码 -->
      <el-table-column
        label="岗位编码"
        align="center"
        prop="postCode" />
      <!-- 岗位名称 -->
      <el-table-column
        label="岗位名称"
        align="center"
        prop="postName" />
      <!-- 岗位排序 -->
      <el-table-column
        label="岗位排序"
        align="center"
        prop="postSort" />
      <!-- 状态 -->
      <el-table-column
        label="状态"
        align="center"
        prop="status">
        <template #default="scope">
          <dict-tag :options="sysNormalDisable" :value="scope.row.status" />
        </template>
      </el-table-column>
      <!-- 创建时间 -->
      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
      <!-- 操作 -->
      <el-table-column
        label="操作"
        width="180"
        align="center"
        class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button
            link
            type="primary"
            icon="Edit"
            v-hasPermi="['system:post:edit']"
            @click="handleUpdate(scope.row)">修改</el-button>
          <el-button
            link
            type="primary"
            icon="Delete"
            v-hasPermi="['system:post:remove']"
            @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 列表分页 -->
    <pagination
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      v-show="total > 0"
      :total="total"
      @pagination="getList" />

    <!-- 添加或修改岗位对话框 -->
    <el-dialog
      v-model="open"
      :title="title"
      width="500px"
      append-to-body>
      <!-- 表单与查询条件 -->
      <el-form
        ref="postRef"
        :model="form"
        :rules="rules"
        label-width="80px">
        <el-form-item label="岗位名称" prop="postName">
          <el-input v-model="form.postName" placeholder="请输入岗位名称" />
        </el-form-item>
        <el-form-item label="岗位编码" prop="postCode">
          <el-input v-model="form.postCode" placeholder="请输入编码名称" />
        </el-form-item>
        <el-form-item label="岗位顺序" prop="postSort">
          <el-input-number
            v-model="form.postSort"
            controls-position="right"
            :min="0" />
        </el-form-item>
        <el-form-item label="岗位状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio
              :key="dict.value"
              v-for="dict in sysNormalDisable"
              :value="dict.value">{{ dict.label }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="form.remark"
            type="textarea"
            placeholder="请输入内容" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：页面 / 系统管理 / 岗位 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Array}   sysNormalDisable - 正常与停用状态字典
 * @data {Array}   postList         - 岗位列表
 * @data {Boolean} open             - 打开状态
 * @data {Boolean} loading          - 加载状态
 * @data {Boolean} showSearch       - 显示搜索
 * @data {Array}   ids              - 标识集合
 * @data {Boolean} single           - 单选状态
 * @data {Boolean} multiple         - 多选状态
 * @data {Number}  total            - 总数
 * @data {String}  title            - 标题
 * @data {Object}  data             - 数据
 *
 * 事件说明：
 * @event getList               - 查询岗位列表
 * @event cancel                - 取消按钮
 * @event reset                 - 表单重置
 * @event handleQuery           - 搜索按钮操作
 * @event resetQuery            - 重置按钮操作
 * @event handleSelectionChange - 多选框选中数据
 * @event handleAdd             - 新增按钮操作
 * @event handleUpdate          - 修改按钮操作
 * @event submitForm            - 提交按钮
 * @event handleDelete          - 删除按钮操作
 * @event handleExport          - 导出按钮操作
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { listPost, addPost, delPost, getPost, updatePost } from '@/api/system/post'
export default
{
  name: 'Post',
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    const { sys_normal_disable: sysNormalDisable } = this.useDict('sys_normal_disable')
    componentData.sysNormalDisable = sysNormalDisable
    componentData.postList = []
    componentData.open = false
    componentData.loading = true
    componentData.showSearch = true
    componentData.ids = []
    componentData.single = true
    componentData.multiple = true
    componentData.total = 0
    componentData.title = ''
    componentData.data = {
      form: {},
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        postCode: undefined,
        postName: undefined,
        status: undefined,
      },
      rules: {
        postName: [
          {
            required: true,
            message: '岗位名称不能为空',
            trigger: 'blur',
          },
        ],
        postCode: [
          {
            required: true,
            message: '岗位编码不能为空',
            trigger: 'blur',
          },
        ],
        postSort: [
          {
            required: true,
            message: '岗位顺序不能为空',
            trigger: 'blur',
          },
        ],
      },
    }
    return componentData
  },
  computed:
  {
    queryParams:
    {
      /**
       * 读取 queryParams 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.data.queryParams
      },
      /**
       * 更新 queryParams 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.data.queryParams = value
      },
    },
    form:
    {
      /**
       * 读取 form 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.data.form
      },
      /**
       * 更新 form 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.data.form = value
      },
    },
    rules:
    {
      /**
       * 读取 rules 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.data.rules
      },
      /**
       * 更新 rules 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.data.rules = value
      },
    },
  },
  /**
   * 初始化组件业务
   */
  created()
  {
    this.getList()
  },
  methods:
  {
    /**
     * 查询岗位列表
     */
    getList()
    {
      this.loading = true
      listPost(this.queryParams).then((response) =>
      {
        this.postList = response.rows
        this.total = response.total
        this.loading = false
      })
    },
    /**
     * 取消按钮
     */
    cancel()
    {
      this.open = false
      this.reset()
    },
    /**
     * 表单重置
     */
    reset()
    {
      this.form = {
        postId: undefined,
        postCode: undefined,
        postName: undefined,
        postSort: 0,
        status: '0',
        remark: undefined,
      }
      this.resetForm('postRef')
    },
    /**
     * 搜索按钮操作
     */
    handleQuery()
    {
      this.queryParams.pageNum = 1
      this.getList()
    },
    /**
     * 重置按钮操作
     */
    resetQuery()
    {
      this.resetForm('queryRef')
      this.handleQuery()
    },
    /**
     * 多选框选中数据
     * @param {unknown} selection - 选择
     */
    handleSelectionChange(selection)
    {
      this.ids = selection.map((item) => item.postId)
      this.single = selection.length != 1
      this.multiple = !selection.length
    },
    /**
     * 新增按钮操作
     */
    handleAdd()
    {
      this.reset()
      this.open = true
      this.title = '添加岗位'
    },
    /**
     * 修改按钮操作
     * @param {Object} row - 行
     */
    handleUpdate(row)
    {
      this.reset()
      const postId = row.postId || this.ids
      getPost(postId).then((response) =>
      {
        this.form = response.data
        this.open = true
        this.title = '修改岗位'
      })
    },
    /**
     * 提交按钮
     */
    submitForm()
    {
      this.$refs['postRef'].validate((valid) =>
      {
        if (valid)
        {
          if (this.form.postId != undefined)
          {
            updatePost(this.form).then(() =>
            {
              this.$modal.msgSuccess('修改成功')
              this.open = false
              this.getList()
            })
          }
          else
          {
            addPost(this.form).then(() =>
            {
              this.$modal.msgSuccess('新增成功')
              this.open = false
              this.getList()
            })
          }
        }
      })
    },
    /**
     * 删除按钮操作
     * @param {Object} row - 行
     */
    handleDelete(row)
    {
      const postIds = row.postId || this.ids
      this.$modal
        .confirm(`是否确认删除岗位编号为"${postIds}"的数据项？`)
        .then(function ()
        {
          return delPost(postIds)
        })
        .then(() =>
        {
          this.getList()
          this.$modal.msgSuccess('删除成功')
        })
        .catch(() =>
        {
        })
    },
    /**
     * 导出按钮操作
     */
    handleExport()
    {
      this.download(
        'system/post/export',
        {
          ...this.queryParams,
        },
        `post_${new Date().getTime()}.xlsx`
      )
    },
  },
}
</script>
