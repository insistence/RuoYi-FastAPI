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
      <!-- 公告标题 -->
      <el-form-item label="公告标题" prop="noticeTitle">
        <el-input
          v-model="queryParams.noticeTitle"
          style="width: 200px"
          placeholder="请输入公告标题"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 操作人员 -->
      <el-form-item label="操作人员" prop="createBy">
        <el-input
          v-model="queryParams.createBy"
          style="width: 200px"
          placeholder="请输入操作人员"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 类型 -->
      <el-form-item label="类型" prop="noticeType">
        <el-select
          v-model="queryParams.noticeType"
          style="width: 200px"
          placeholder="公告类型"
          clearable>
          <el-option
            :key="dict.value"
            v-for="dict in sysNoticeType"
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
          v-hasPermi="['system:notice:add']"
          @click="handleAdd">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="Edit"
          :disabled="single"
          v-hasPermi="['system:notice:edit']"
          @click="handleUpdate">修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          v-hasPermi="['system:notice:remove']"
          @click="handleDelete">删除</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
    </el-row>

    <!-- 列表与表格数据 -->
    <el-table
      v-loading="loading"
      :data="noticeList"
      @selection-change="handleSelectionChange">
      <el-table-column
        type="selection"
        width="55"
        align="center" />
      <!-- 序号 -->
      <el-table-column
        label="序号"
        align="center"
        prop="noticeId"
        width="100" />
      <!-- 公告标题 -->
      <el-table-column
        label="公告标题"
        align="center"
        :show-overflow-tooltip="true">
        <template #default="scope">
          <a
            class="link-type"
            style="cursor: pointer"
            @click="handleViewData(scope.row)">{{ scope.row.noticeTitle }}</a>
        </template>
      </el-table-column>
      <!-- 公告类型 -->
      <el-table-column
        label="公告类型"
        align="center"
        prop="noticeType"
        width="100">
        <template #default="scope">
          <dict-tag :options="sysNoticeType" :value="scope.row.noticeType" />
        </template>
      </el-table-column>
      <!-- 状态 -->
      <el-table-column
        label="状态"
        align="center"
        prop="status"
        width="100">
        <template #default="scope">
          <dict-tag :options="sysNoticeStatus" :value="scope.row.status" />
        </template>
      </el-table-column>
      <!-- 创建者 -->
      <el-table-column
        label="创建者"
        align="center"
        prop="createBy"
        width="100" />
      <!-- 创建时间 -->
      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        width="100">
        <template #default="scope">
          <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <!-- 操作 -->
      <el-table-column
        label="操作"
        align="center"
        class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button
            link
            type="primary"
            icon="User"
            v-hasPermi="['system:notice:list']"
            @click="handleReadUsers(scope.row)">阅读用户</el-button>
          <el-button
            link
            type="primary"
            icon="Edit"
            v-hasPermi="['system:notice:edit']"
            @click="handleUpdate(scope.row)">修改</el-button>
          <el-button
            link
            type="primary"
            icon="Delete"
            v-hasPermi="['system:notice:remove']"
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

    <!-- 添加或修改公告对话框 -->
    <el-dialog
      v-model="open"
      :title="title"
      width="780px"
      append-to-body>
      <!-- 表单与查询条件 -->
      <el-form
        ref="noticeRef"
        :model="form"
        :rules="rules"
        label-width="80px">
        <!-- 布局与操作区域 -->
        <el-row>
          <el-col :span="12">
            <el-form-item label="公告标题" prop="noticeTitle">
              <el-input v-model="form.noticeTitle" placeholder="请输入公告标题" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="公告类型" prop="noticeType">
              <el-select v-model="form.noticeType" placeholder="请选择">
                <el-option
                  :key="dict.value"
                  v-for="dict in sysNoticeType"
                  :label="dict.label"
                  :value="dict.value"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="状态">
              <el-radio-group v-model="form.status">
                <el-radio
                  :key="dict.value"
                  v-for="dict in sysNoticeStatus"
                  :value="dict.value">{{ dict.label }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="内容">
              <editor v-model="form.noticeContent" :min-height="192" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
    <notice-detail-view ref="noticeViewRef" />
    <read-users-dialog ref="readUsersRef" />
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：页面 / 系统管理 / 通知 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Array}   sysNoticeStatus - 通知状态字典
 * @data {Array}   sysNoticeType   - 通知类型字典
 * @data {Array}   noticeList      - 通知列表
 * @data {Boolean} open            - 打开状态
 * @data {Boolean} loading         - 加载状态
 * @data {Boolean} showSearch      - 显示搜索
 * @data {Array}   ids             - 标识集合
 * @data {Boolean} single          - 单选状态
 * @data {Boolean} multiple        - 多选状态
 * @data {Number}  total           - 总数
 * @data {String}  title           - 标题
 * @data {Object}  data            - 数据
 *
 * 事件说明：
 * @event getList               - 查询公告列表
 * @event cancel                - 取消按钮
 * @event reset                 - 表单重置
 * @event handleQuery           - 搜索按钮操作
 * @event resetQuery            - 重置按钮操作
 * @event handleSelectionChange - 多选框选中数据
 * @event handleAdd             - 新增按钮操作
 * @event handleUpdate          - 修改按钮操作
 * @event submitForm            - 提交按钮
 * @event handleViewData        - 查看公告详情
 * @event handleReadUsers       - 查看已读用户
 * @event handleDelete          - 删除按钮操作
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import NoticeDetailView from '@/layout/components/HeaderNotice/DetailView'
import ReadUsersDialog from './ReadUsers'
import { listNotice, getNotice, delNotice, addNotice, updateNotice } from '@/api/system/notice'
export default
{
  name: 'Notice',
  components:
  {
    NoticeDetailView,
    ReadUsersDialog,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    const { sys_notice_status: sysNoticeStatus, sys_notice_type: sysNoticeType } = this.useDict(
      'sys_notice_status',
      'sys_notice_type'
    )
    componentData.sysNoticeStatus = sysNoticeStatus
    componentData.sysNoticeType = sysNoticeType
    componentData.noticeList = []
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
        noticeTitle: undefined,
        createBy: undefined,
        status: undefined,
      },
      rules: {
        noticeTitle: [
          {
            required: true,
            message: '公告标题不能为空',
            trigger: 'blur',
          },
        ],
        noticeType: [
          {
            required: true,
            message: '公告类型不能为空',
            trigger: 'change',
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
     * 查询公告列表
     */
    getList()
    {
      this.loading = true
      listNotice(this.queryParams).then((response) =>
      {
        this.noticeList = response.rows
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
        noticeId: undefined,
        noticeTitle: undefined,
        noticeType: undefined,
        noticeContent: undefined,
        status: '0',
      }
      this.resetForm('noticeRef')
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
      this.ids = selection.map((item) => item.noticeId)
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
      this.title = '添加公告'
    },
    /**
     * 修改按钮操作
     * @param {Object} row - 行
     */
    handleUpdate(row)
    {
      this.reset()
      const noticeId = row.noticeId || this.ids
      getNotice(noticeId).then((response) =>
      {
        this.form = response.data
        this.open = true
        this.title = '修改公告'
      })
    },
    /**
     * 提交按钮
     */
    submitForm()
    {
      this.$refs['noticeRef'].validate((valid) =>
      {
        if (valid)
        {
          if (this.form.noticeId != undefined)
          {
            updateNotice(this.form).then((response) =>
            {
              this.$modal.msgSuccess('修改成功')
              this.open = false
              this.getList()
            })
          }
          else
          {
            addNotice(this.form).then((response) =>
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
     * 查看公告详情
     * @param {Object} row - 行
     */
    handleViewData(row)
    {
      this.$refs['noticeViewRef'].open(row)
    },
    /**
     * 查看已读用户
     * @param {Object} row - 行
     */
    handleReadUsers(row)
    {
      this.$refs['readUsersRef'].open(row)
    },
    /**
     * 删除按钮操作
     * @param {Object} row - 行
     */
    handleDelete(row)
    {
      const noticeIds = row.noticeId || this.ids
      this.$modal
        .confirm(`是否确认删除公告编号为"${noticeIds}"的数据项？`)
        .then(function ()
        {
          return delNotice(noticeIds)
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
  },
}
</script>
