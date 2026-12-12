<style lang="scss" scoped>
.form-help { width: 100%; margin-top: 4px; color: var(--el-text-color-secondary); line-height: 1.6; }
.field-unit { margin: 0 16px 0 8px; }
</style>

<template>
  <div class="app-container">
    <!-- 表单与查询条件 -->
    <el-form
      ref="queryRef"
      :model="queryParams"
      :inline="true"
      v-show="showSearch">
      <!-- 任务名称 -->
      <el-form-item label="任务名称" prop="jobName">
        <el-input
          v-model="queryParams.jobName"
          style="width: 200px"
          placeholder="请输入任务名称"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 业务分组 -->
      <el-form-item label="业务分组" prop="jobGroup">
        <el-input
          v-model="queryParams.jobGroup"
          style="width: 200px"
          placeholder="请输入业务分组"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 任务状态 -->
      <el-form-item label="任务状态" prop="status">
        <el-select
          v-model="queryParams.status"
          style="width: 200px"
          placeholder="请选择任务状态"
          clearable>
          <el-option
            :key="dict.value"
            v-for="dict in sysJobStatus"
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
          v-hasPermi="['monitor:job:add']"
          @click="handleAdd">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="Edit"
          :disabled="single"
          v-hasPermi="['monitor:job:edit']"
          @click="handleUpdate">修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          v-hasPermi="['monitor:job:remove']"
          @click="handleDelete">删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          v-hasPermi="['monitor:job:export']"
          @click="handleExport">导出</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="info"
          plain
          icon="Operation"
          v-hasPermi="['monitor:job:query']"
          @click="handleJobLog">日志</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="info"
          plain
          icon="Tickets"
          v-hasPermi="['monitor:job:query']"
          @click="handleRuntime('executions')">运行记录</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
    </el-row>

    <!-- 列表与表格数据 -->
    <el-table
      v-loading="loading"
      :data="jobList"
      @selection-change="handleSelectionChange">
      <el-table-column
        type="selection"
        width="55"
        align="center" />
      <!-- 任务编号 -->
      <el-table-column
        label="任务编号"
        width="100"
        align="center"
        prop="jobId" />
      <!-- 任务名称 -->
      <el-table-column
        label="任务名称"
        align="center"
        :show-overflow-tooltip="true">
        <template #default="scope">
          <a
            class="link-type"
            style="cursor: pointer"
            @click="handleView(scope.row)">{{ scope.row.jobName }}</a>
        </template>
      </el-table-column>
      <!-- 业务分组 -->
      <el-table-column
        label="业务分组"
        align="center"
        prop="jobGroup">
        <template #default="scope"> {{ scope.row.jobGroup }} </template>
      </el-table-column>
      <!-- 调用目标字符串 -->
      <el-table-column
        label="调用目标字符串"
        align="center"
        prop="invokeTarget"
        :show-overflow-tooltip="true" />
      <!-- cron执行表达式 -->
      <el-table-column
        label="cron执行表达式"
        align="center"
        prop="cronExpression"
        :show-overflow-tooltip="true" />
      <!-- cron时区 -->
      <el-table-column
        label="cron时区"
        align="center"
        prop="timeZone"
        width="150" />
      <!-- 调度同步 -->
      <el-table-column
        label="调度同步"
        align="center"
        width="115">
        <template #default="scope">
          <el-button
            v-if="canQueryRuntime"
            link
            :type="syncStates[scope.row.syncStatus]?.type || 'warning'"
            @click="handleRuntime('sync', scope.row)">
            {{ syncStates[scope.row.syncStatus]?.label || '待同步' }}
          </el-button>
          <span v-else>{{ syncStates[scope.row.syncStatus]?.label || '待同步' }}</span>
        </template>
      </el-table-column>
      <!-- 状态 -->
      <el-table-column label="状态" align="center">
        <template #default="scope">
          <el-switch
            v-model="scope.row.status"
            active-value="0"
            inactive-value="1"
            :disabled="changingIds.has(scope.row.jobId)"
            :aria-label="`任务 ${scope.row.jobName} 的启停状态`"
            @change="handleStatusChange(scope.row)"></el-switch>
        </template>
      </el-table-column>
      <!-- 操作 -->
      <el-table-column
        label="操作"
        align="center"
        width="200"
        class-name="small-padding fixed-width">
        <template #default="scope">
          <el-tooltip content="修改" placement="top">
            <el-button
              link
              type="primary"
              icon="Edit"
              v-hasPermi="['monitor:job:edit']"
              @click="handleUpdate(scope.row)"></el-button>
          </el-tooltip>
          <el-tooltip content="删除" placement="top">
            <el-button
              link
              type="primary"
              icon="Delete"
              v-hasPermi="['monitor:job:remove']"
              @click="handleDelete(scope.row)"></el-button>
          </el-tooltip>
          <el-tooltip content="执行一次" placement="top">
            <el-button
              link
              type="primary"
              icon="CaretRight"
              :loading="runningIds.has(scope.row.jobId)"
              :aria-label="`立即执行 ${scope.row.jobName}`"
              v-hasPermi="['monitor:job:changeStatus']"
              @click="handleRun(scope.row)"></el-button>
          </el-tooltip>
          <el-tooltip content="调度日志" placement="top">
            <el-button
              link
              type="primary"
              icon="Operation"
              v-hasPermi="['monitor:job:query']"
              @click="handleJobLog(scope.row)"></el-button>
          </el-tooltip>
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

    <!-- 添加或修改定时任务对话框 -->
    <el-dialog
      class="scrollbar"
      v-model="open"
      style="max-width: calc(100vw - 32px)"
      :title="title"
      width="820px"
      append-to-body
      :close-on-click-modal="!submitting"
      :close-on-press-escape="!submitting"
      :show-close="!submitting"
      destroy-on-close>
      <!-- 表单与查询条件 -->
      <el-form
        ref="jobRef"
        :model="form"
        :rules="rules"
        label-width="120px">
        <!-- 布局与操作区域 -->
        <el-row>
          <el-col :span="24">
            <el-form-item label="任务名称" prop="jobName">
              <el-input
                v-model="form.jobName"
                maxlength="64"
                placeholder="同一业务分组内名称唯一" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="业务分组" prop="jobGroup">
              <el-input
                v-model="form.jobGroup"
                maxlength="64"
                placeholder="例如 default、报表、文件维护" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item prop="jobExecutor">
              <template #label>
                <span>
                  任务执行器
                  <el-tooltip placement="top">
                    <template #content>
                      <div>调用方法为异步函数时此选项无效</div>
                    </template>
                    <el-icon><question-filled /></el-icon>
                  </el-tooltip>
                </span>
              </template>
              <el-select v-model="form.jobExecutor" placeholder="请选择任务执行器">
                <el-option
                  :key="dict.value"
                  v-for="dict in sysJobExecutor"
                  :label="dict.label"
                  :value="dict.value"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="调度存储" prop="jobStore">
              <el-select v-model="form.jobStore" placeholder="请选择调度存储">
                <el-option
                  :key="dict.value"
                  v-for="dict in sysJobStore"
                  :label="dict.label"
                  :value="dict.value" />
              </el-select>
              <div class="form-help">内存存储重启后重建计划；数据库和Redis可保留下次调度进度。</div>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item prop="invokeTarget">
              <template #label>
                <span>
                  调用方法
                  <el-tooltip placement="top">
                    <template #content>
                      <div>调用示例：module_task.scheduler_test.job</div>
                    </template>
                    <el-icon><question-filled /></el-icon>
                  </el-tooltip>
                </span>
              </template>
              <el-input v-model="form.invokeTarget" placeholder="请输入调用目标字符串" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="位置参数" prop="jobArgs">
              <json-editor
                v-model="form.jobArgs"
                label="位置参数"
                value-type="array"
                :validate="(value) => parseJobParameter(value, 'jobArgs')" />
              <div class="form-help">无参数填写 []，数组内可使用字符串、数字、布尔值和对象。</div>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="关键字参数" prop="jobKwargs">
              <json-editor
                v-model="form.jobKwargs"
                label="关键字参数"
                value-type="object"
                :validate="(value) => parseJobParameter(value, 'jobKwargs')" />
              <div class="form-help">无参数填写 {}，属性名需与函数参数名一致。</div>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="cron表达式" prop="cronExpression">
              <el-input v-model="form.cronExpression" placeholder="请输入cron执行表达式">
                <template #append>
                  <el-button type="primary" @click="handleShowCron">
                    生成表达式
                    <i class="el-icon-time el-icon--right"></i>
                  </el-button>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="cron时区" prop="timeZone">
              <el-select
                v-model="form.timeZone"
                filterable
                allow-create
                placeholder="选择IANA时区">
                <el-option
                  :key="zone"
                  v-for="zone in timeZoneOptions"
                  :label="zone"
                  :value="zone" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col v-if="form.jobId !== undefined" :span="24">
            <el-form-item label="状态">
              <el-radio-group v-model="form.status">
                <el-radio
                  :key="dict.value"
                  v-for="dict in sysJobStatus"
                  :value="dict.value">{{ dict.label }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="允许延迟" prop="misfireGraceTime">
              <el-input-number
                v-model="form.misfireGraceTime"
                v-if="!unlimitedDelay"
                :min="1"
                :max="2147483647"
                :precision="0"
                controls-position="right"
                aria-label="允许延迟秒数" />
              <span class="field-unit" v-if="!unlimitedDelay">秒</span>
              <el-switch
                v-model="unlimitedDelay"
                active-text="不限延迟"
                aria-label="是否不限延迟" />
              <div class="form-help">
                从计划时刻起计算，超过宽限时间则跳过本次定时执行；不限延迟时允许补跑过期计划。
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="积压处理" prop="coalesce">
              <el-radio-group v-model="form.coalesce">
                <el-radio-button :value="false">逐次执行</el-radio-button>
                <el-radio-button :value="true">只执行最近一次</el-radio-button>
              </el-radio-group>
              <div class="form-help">同次检查发现多个到期计划时采用此规则，仍受允许延迟限制。</div>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="最大并发数" prop="maxInstances">
              <el-input-number
                v-model="form.maxInstances"
                :min="1"
                :max="2147483647"
                :precision="0"
                controls-position="right" />
              <div class="form-help">
                定时与手动执行共同遵守此上限；超限时跳过并记录原因，不排队等待。
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button
            type="primary"
            :loading="submitting"
            @click="submitForm">确 定</el-button>
          <el-button :disabled="submitting" @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- Cron表达式生成器 -->
    <el-dialog
      v-model="openCron"
      title="Cron表达式生成器"
      append-to-body
      destroy-on-close>
      <crontab
        ref="crontabRef"
        :expression="expression"
        :time-zone="form.timeZone"
        @hide="openCron = false"
        @fill="crontabFill" />
    </el-dialog>

    <!-- 任务详细 -->
    <job-detail
      v-model:visible="openView"
      :row="form"
      type="job" />
    <job-runtime
      v-model:visible="runtimeOpen"
      :initial-tab="runtimeContext.tab"
      :job-id="runtimeContext.jobId"
      :execution-id="runtimeContext.executionId"
      @sync-updated="getList" />
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：页面 / 监控管理 / 任务 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Object}   runtimeState      - 保存定时器、外部实例等无需响应式代理的运行资源
 * @data {Object}   userStore         - 用户状态仓库
 * @data {Array}    sysJobStatus      - 任务状态字典
 * @data {Array}    sysJobExecutor    - 任务执行器字典
 * @data {Object}   sysJobStore       - 任务存储方式字典
 * @data {Array}    jobList           - 任务列表
 * @data {Boolean}  open              - 打开状态
 * @data {Boolean}  loading           - 加载状态
 * @data {Boolean}  showSearch        - 显示搜索
 * @data {Array}    ids               - 标识集合
 * @data {Boolean}  single            - 单选状态
 * @data {Boolean}  multiple          - 多选状态
 * @data {Number}   total             - 总数
 * @data {String}   title             - 标题
 * @data {Boolean}  openView          - 打开状态查看
 * @data {Boolean}  openCron          - 打开状态计划表达式
 * @data {String}   expression        - 表达式
 * @data {Boolean}  submitting        - 提交中
 * @data {Set}      changingIds       - Changing标识集合
 * @data {Set}      runningIds        - Running标识集合
 * @data {Boolean}  runtimeOpen       - 运行时打开状态
 * @data {Object}   runtimeContext    - 运行时上下文
 * @data {unknown}  timeZoneOptions   - 时间时区选项
 * @data {Object}   data              - 数据
 * @data {Function} parseJobParameter - 模板使用的解析任务参数
 * @data {Function} syncStates        - 模板使用的同步States
 *
 * 事件说明：
 * @event validateParameter     - 显示对应参数字段的JSON格式错误
 * @event validateGraceTime     - 校验允许延迟，空值表示不限延迟
 * @event getList               - 查询定时任务列表
 * @event handleRuntime         - 打开任务运行记录
 * @event showMutationResult    - 显示任务变更结果
 * @event cancel                - 取消按钮
 * @event reset                 - 表单重置
 * @event handleQuery           - 搜索按钮操作
 * @event resetQuery            - 重置按钮操作
 * @event handleSelectionChange - 多选框选中数据 多选框选中数据
 * @event handleStatusChange    - 任务状态修改 任务状态修改
 * @event handleRun             - 立即执行一次 立即执行一次
 * @event handleView            - 任务详细信息
 * @event handleShowCron        - cron表达式按钮操作
 * @event crontabFill           - 确定后回传值
 * @event handleJobLog          - 任务日志列表查询
 * @event handleAdd             - 新增按钮操作
 * @event handleUpdate          - 修改按钮操作
 * @event submitForm            - 提交按钮
 * @event handleDelete          - 删除按钮操作
 * @event handleExport          - 导出按钮操作
 * @event stopListRefresh       - 停止列表刷新并取消未完成的请求
 * @event handlePageVisibility  - 处理页面显示状态变化
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import Crontab from '@/components/Crontab'
import JobDetail from './detail'
import JobRuntime from './runtime'
import JsonEditor from '@/components/JsonEditor'
import { parseJobParameter, buildJobPayload, syncStates, notifyJobMutation } from '@/utils/job'
import { checkPermi } from '@/utils/permission'
import {
  listJob,
  getJob,
  delJob,
  addJob,
  updateJob,
  runJob,
  changeJobStatus,
} from '@/api/monitor/job'
import useUserStore from '@/store/modules/user'
export default
{
  name: 'Job',
  components:
  {
    Crontab,
    JobDetail,
    JobRuntime,
    JsonEditor,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.runtimeState = markRaw({})
    componentData.userStore = useUserStore()
    const {
      sys_job_status: sysJobStatus,
      sys_job_executor: sysJobExecutor,
      sys_job_store: sysJobStore,
    } = this.useDict('sys_job_status', 'sys_job_executor', 'sys_job_store')
    componentData.sysJobStatus = sysJobStatus
    componentData.sysJobExecutor = sysJobExecutor
    componentData.sysJobStore = sysJobStore
    componentData.jobList = []
    componentData.open = false
    componentData.loading = true
    componentData.showSearch = true
    componentData.ids = []
    componentData.single = true
    componentData.multiple = true
    componentData.total = 0
    componentData.title = ''
    componentData.openView = false
    componentData.openCron = false
    componentData.expression = ''
    componentData.submitting = false
    componentData.changingIds = new Set()
    componentData.runningIds = new Set()
    componentData.runtimeOpen = false
    componentData.runtimeContext = {
      tab: 'executions',
    }
    componentData.runtimeState.syncRefreshTimer = undefined
    componentData.runtimeState.listController = undefined
    componentData.runtimeState.listVersion = 0
    componentData.runtimeState.pageActive = true
    componentData.timeZoneOptions =
      typeof Intl.supportedValuesOf === 'function'
        ? Intl.supportedValuesOf('timeZone')
        : [componentData.userStore.appTimezone]
    componentData.data = {
      form: {},
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        jobName: undefined,
        jobGroup: undefined,
        status: undefined,
      },
      rules: {
        jobName: [
          {
            required: true,
            message: '任务名称不能为空',
            trigger: 'blur',
          },
        ],
        jobGroup: [
          {
            required: true,
            whitespace: true,
            message: '业务分组不能为空',
            trigger: 'blur',
          },
        ],
        jobStore: [
          {
            required: true,
            message: '调度存储不能为空',
            trigger: 'change',
          },
        ],
        jobArgs: [
          {
            validator: this.validateParameter,
            trigger: 'blur',
          },
        ],
        jobKwargs: [
          {
            validator: this.validateParameter,
            trigger: 'blur',
          },
        ],
        maxInstances: [
          {
            required: true,
            type: 'number',
            min: 1,
            message: '最大并发数必须为正整数',
            trigger: 'change',
          },
        ],
        misfireGraceTime: [
          {
            validator: this.validateGraceTime,
            trigger: 'change',
          },
        ],
        invokeTarget: [
          {
            required: true,
            message: '调用目标字符串不能为空',
            trigger: 'blur',
          },
        ],
        cronExpression: [
          {
            required: true,
            message: 'cron执行表达式不能为空',
            trigger: 'change',
          },
        ],
        timeZone: [
          {
            required: true,
            message: 'cron时区不能为空',
            trigger: 'blur',
          },
        ],
      },
    }
    componentData.parseJobParameter = parseJobParameter
    componentData.syncStates = syncStates
    return componentData
  },
  computed:
  {
    /**
     * 判断查询运行时
     * @returns {unknown} 当前处理结果
     */
    canQueryRuntime()
    {
      return checkPermi(['monitor:job:query'])
    },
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
    unlimitedDelay:
    {
      /**
       * 读取 unlimitedDelay 的当前值
       * @returns {Boolean} 是否满足对应条件
       */
      get()
      {
        return this.form.misfireGraceTime === null
      },
      /**
       * 更新 unlimitedDelay 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.form.misfireGraceTime = value ? null : 1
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
  /**
   * 处理组件挂载
   */
  mounted()
  {
    document.addEventListener('visibilitychange', this.handlePageVisibility)
  },
  /**
   * 在组件卸载前清理资源
   */
  beforeUnmount()
  {
    this.runtimeState.pageActive = false
    this.stopListRefresh()
    document.removeEventListener('visibilitychange', this.handlePageVisibility)
  },
  /**
   * 恢复缓存页面
   */
  activated()
  {
    if (!this.runtimeState.pageActive)
    {
      this.runtimeState.pageActive = true
      this.getList()
    }
  },
  /**
   * 暂停缓存页面
   */
  deactivated()
  {
    this.runtimeState.pageActive = false
    this.stopListRefresh()
  },
  methods:
  {
    /**
     * 显示对应参数字段的JSON格式错误
     * @param {Object} rule - 规则
     * @param {unknown} value - 值
     * @param {Function} callback - 回调
     */
    validateParameter(rule, value, callback)
    {
      try
      {
        parseJobParameter(value, rule.field)
        callback()
      }
      catch (error)
      {
        callback(error)
      }
    },
    /**
     * 校验允许延迟，空值表示不限延迟
     * @param {Object} _rule - 规则
     * @param {unknown} value - 值
     * @param {Function} callback - 回调
     */
    validateGraceTime(_rule, value, callback)
    {
      const valid = value === null || (Number.isInteger(value) && value >= 1 && value <= 2147483647)
      callback(valid ? undefined : new Error('允许延迟必须为正整数秒'))
    },
    /**
     * 查询定时任务列表
     * @param {Object} options - 选项
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async getList(options = {})
    {
      const silent = options?.silent === true
      clearTimeout(this.runtimeState.syncRefreshTimer)
      this.runtimeState.listController?.abort()
      this.runtimeState.listController = new AbortController()
      const version = ++this.runtimeState.listVersion
      if (!silent) this.loading = true
      try
      {
        const response = await listJob(
          {
            ...this.queryParams,
          },
          {
            signal: this.runtimeState.listController.signal,
            skipErrorMessage: silent,
          }
        )
        if (version !== this.runtimeState.listVersion) return
        this.jobList = response.rows
        this.total = response.total
      }
      catch
      {
        // 保留当前列表；主动请求的失败信息由请求层显示。
      }
      finally
      {
        if (version === this.runtimeState.listVersion)
        {
          this.loading = false
          if (
            this.runtimeState.pageActive &&
            !document.hidden &&
            this.jobList.some((job) => ['pending', 'failed'].includes(job.syncStatus))
          )
          {
            this.runtimeState.syncRefreshTimer = setTimeout(
              () =>
                this.getList({
                  silent: true,
                }),
              3000
            )
          }
        }
      }
    },
    /**
     * 打开任务运行记录
     * @param {unknown} tab - 页签
     * @param {Object} row - 行
     * @param {String|Number} executionId - 执行标识
     */
    handleRuntime(tab, row, executionId)
    {
      if (!this.canQueryRuntime) return
      this.runtimeContext = {
        tab,
        jobId: row?.jobId,
        executionId,
      }
      this.runtimeOpen = true
    },
    /**
     * 显示任务变更结果
     * @param {unknown} response - 响应
     */
    showMutationResult(response)
    {
      notifyJobMutation(this.$modal, response)
      if (response.data?.syncStatus === 'failed')
      {
        const affected = response.data.jobs
        this.handleRuntime('sync', affected?.length === 1 ? affected[0] : undefined)
      }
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
        jobId: undefined,
        jobName: undefined,
        jobGroup: 'default',
        jobStore: 'default',
        jobExecutor: 'default',
        jobArgs: '[]',
        jobKwargs: '{}',
        invokeTarget: undefined,
        cronExpression: undefined,
        timeZone: this.userStore.appTimezone,
        misfireGraceTime: 1,
        coalesce: false,
        maxInstances: 1,
        status: '1',
      }
      this.resetForm('jobRef')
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
      this.ids = selection.map((item) => item.jobId)
      this.single = selection.length != 1
      this.multiple = !selection.length
    },
    /**
     * 任务状态修改
     * @param {Object} row - 行
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async handleStatusChange(row)
    {
      if (this.changingIds.has(row.jobId)) return
      this.changingIds.add(row.jobId)
      const text = row.status === '0' ? '启用' : '停用'
      try
      {
        await this.$modal.confirm(`确认要${text}任务“${row.jobName}”吗？`)
        const response = await changeJobStatus(row.jobId, row.status)
        this.showMutationResult(response)
        await this.getList()
      }
      catch
      {
        row.status = row.status === '0' ? '1' : '0'
      }
      finally
      {
        this.changingIds.delete(row.jobId)
      }
    },
    /* 立即执行一次*/
    /**
     * 立即执行一次
     * @param {Object} row - 行
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async handleRun(row)
    {
      if (this.runningIds.has(row.jobId)) return
      this.runningIds.add(row.jobId)
      try
      {
        await this.$modal.confirm(`确认要立即执行一次任务“${row.jobName}”吗？`)
        const response = await runJob(row.jobId)
        this.$modal.msg(response.msg)
        this.handleRuntime('executions', row, response.data.executionId)
      }
      catch
      {
        // 用户取消或请求层已显示失败原因。
      }
      finally
      {
        this.runningIds.delete(row.jobId)
      }
    },
    /**
     * 任务详细信息
     * @param {Object} row - 行
     */
    handleView(row)
    {
      getJob(row.jobId).then((response) =>
      {
        this.form = response.data
        this.openView = true
      })
    },
    /**
     * cron表达式按钮操作
     */
    handleShowCron()
    {
      this.expression = this.form.cronExpression
      this.openCron = true
    },
    /**
     * 确定后回传值
     * @param {unknown} value - 值
     */
    crontabFill(value)
    {
      this.form.cronExpression = value
    },
    /**
     * 任务日志列表查询
     * @param {Object} row - 行
     */
    handleJobLog(row)
    {
      const jobId = row.jobId || 0
      this.$router.push(`/monitor/job-log/index/${jobId}`)
    },
    /**
     * 新增按钮操作
     */
    handleAdd()
    {
      this.reset()
      this.open = true
      this.title = '添加任务'
    },
    /**
     * 修改按钮操作
     * @param {Object} row - 行
     */
    handleUpdate(row)
    {
      this.reset()
      const jobId = row.jobId || this.ids
      getJob(jobId).then((response) =>
      {
        this.form = {
          ...response.data,
          jobArgs: JSON.stringify(response.data.jobArgs ?? [], null, 2),
          jobKwargs: JSON.stringify(response.data.jobKwargs ?? {}, null, 2),
        }
        this.open = true
        this.title = '修改任务'
      })
    },
    /**
     * 提交按钮
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async submitForm()
    {
      if (this.submitting) return
      this.submitting = true
      try
      {
        const valid = await this.$refs['jobRef'].validate().catch(() => false)
        if (!valid) return
        const save = this.form.jobId != undefined ? updateJob : addJob
        const response = await save(buildJobPayload(this.form))
        this.open = false
        this.showMutationResult(response)
        await this.getList()
      }
      catch
      {
        // 校验或保存失败时保留表单；同步失败通过已保存响应单独展示。
      }
      finally
      {
        this.submitting = false
      }
    },
    /**
     * 删除按钮操作
     * @param {Object} row - 行
     */
    handleDelete(row)
    {
      const jobIds = row.jobId || this.ids
      this.$modal
        .confirm(`是否确认删除定时任务编号为"${jobIds}"的数据项?`)
        .then(function ()
        {
          return delJob(jobIds)
        })
        .then((response) =>
        {
          this.getList()
          this.showMutationResult(response)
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
        'monitor/job/export',
        {
          ...this.queryParams,
        },
        `job_${new Date().getTime()}.xlsx`
      )
    },
    /**
     * 停止列表刷新并取消未完成的请求
     */
    stopListRefresh()
    {
      clearTimeout(this.runtimeState.syncRefreshTimer)
      this.runtimeState.listController?.abort()
      this.runtimeState.listVersion++
      this.loading = false
    },
    /**
     * 处理页面显示状态变化
     */
    handlePageVisibility()
    {
      if (document.hidden) this.stopListRefresh()
      else if (this.runtimeState.pageActive)
        this.getList({
          silent: true,
        })
    },
  },
}
</script>
