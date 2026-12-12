<style lang="scss" scoped>
.detail-label { width: 110px; flex-shrink: 0; }
</style>

<template>
  <!-- 弹窗与表单操作 -->
  <el-dialog
    v-model="dialogVisible"
    style="max-width: calc(100vw - 32px)"
    :title="type === 'log' ? '调度日志详细' : '任务详细'"
    width="780px"
    append-to-body>
    <div class="detail-wrap">
      <template v-if="type === 'log'">
        <!-- 基本信息 -->
        <div class="detail-card">
          <div class="detail-card-title">
            <el-icon><info-filled /></el-icon> 基本信息
          </div>
          <!-- 布局与操作区域 -->
          <el-row class="detail-row">
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">日志编号</span><span class="detail-value">{{ form.jobLogId }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">执行状态</span>
                <el-tag
                  v-if="form.status == 0"
                  type="success"
                  size="small">正常</el-tag>
                <el-tag
                  v-else
                  type="danger"
                  size="small">失败</el-tag>
              </div>
            </el-col>
          </el-row>
          <!-- 布局与操作区域 -->
          <el-row class="detail-row">
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">计划时间</span><span class="detail-value">{{ parseTime(form.scheduledTime) || '-' }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">任务时区</span><span class="detail-value">{{ form.timeZone || '-' }}</span>
              </div>
            </el-col>
          </el-row>
          <!-- 布局与操作区域 -->
          <el-row class="detail-row">
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">开始时间</span><span class="detail-value">{{ parseTime(form.startTime) || '-' }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">结束时间</span><span class="detail-value">{{ parseTime(form.endTime) || '-' }}</span>
              </div>
            </el-col>
          </el-row>
          <!-- 布局与操作区域 -->
          <el-row class="detail-row">
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">记录时间</span><span class="detail-value">{{ parseTime(form.createTime) || '-' }}</span>
              </div>
            </el-col>
            <el-col v-if="formVisible" :span="12">
              <div class="detail-item">
                <span class="detail-label">执行耗时</span><span class="detail-value">{{ form.runDurationMs }} 毫秒</span>
              </div>
            </el-col>
          </el-row>
        </div>
        <!-- 任务信息 -->
        <div class="detail-card">
          <div class="detail-card-title">
            <el-icon><clock /></el-icon> 任务信息
          </div>
          <!-- 布局与操作区域 -->
          <el-row class="detail-row">
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">任务编号</span><span class="detail-value">{{ form.jobId ?? '历史未关联' }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">调度存储</span><span class="detail-value">{{ selectDictLabel(sysJobStore, form.jobStore) || '-' }}</span>
              </div>
            </el-col>
          </el-row>
          <!-- 布局与操作区域 -->
          <el-row class="detail-row">
            <el-col :span="24">
              <div class="detail-item">
                <span class="detail-label">执行编号</span><span class="detail-value mono">{{ form.executionId || '历史未关联' }}</span>
              </div>
            </el-col>
          </el-row>
          <!-- 布局与操作区域 -->
          <el-row class="detail-row">
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">任务名称</span><span class="detail-value">{{ form.jobName }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">任务分组</span>
                <span class="detail-value">{{ form.jobGroup }}</span>
              </div>
            </el-col>
          </el-row>
          <!-- 布局与操作区域 -->
          <el-row class="detail-row">
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">任务执行器</span>
                <dict-tag :options="sysJobExecutor" :value="form.jobExecutor" />
              </div>
            </el-col>
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">任务触发器</span><span class="detail-value">{{ form.jobTrigger || '-' }}</span>
              </div>
            </el-col>
          </el-row>
          <!-- 布局与操作区域 -->
          <el-row class="detail-row">
            <el-col :span="24">
              <div class="detail-item">
                <span class="detail-label">日志信息</span><span class="detail-value">{{ form.jobMessage }}</span>
              </div>
            </el-col>
          </el-row>
        </div>
        <!-- 调用目标 -->
        <div class="detail-card">
          <div class="detail-card-title">
            <el-icon><operation /></el-icon> 调用目标
          </div>
          <div class="code-body">
            <div class="code-wrap">
              <pre class="code-pre">{{ form.invokeTarget || '（无）' }}</pre>
            </div>
          </div>
        </div>
        <!-- 调用参数 -->
        <div class="detail-card">
          <div class="detail-card-title">
            <el-icon><document /></el-icon> 调用参数
          </div>
          <!-- 布局与操作区域 -->
          <el-row class="detail-row">
            <el-col :span="24">
              <div class="detail-item">
                <span class="detail-label">位置参数</span><span class="detail-value mono">{{ form.jobArgs || '（无）' }}</span>
              </div>
            </el-col>
          </el-row>
          <!-- 布局与操作区域 -->
          <el-row class="detail-row">
            <el-col :span="24">
              <div class="detail-item">
                <span class="detail-label">关键字参数</span><span class="detail-value mono">{{ form.jobKwargs || '（无）' }}</span>
              </div>
            </el-col>
          </el-row>
        </div>
        <!-- 异常信息 -->
        <div class="detail-card" v-if="form.status == 1">
          <div class="detail-card-title error-title">
            <el-icon><warning /></el-icon> 异常信息
          </div>
          <div class="error-body">
            <div class="error-msg">{{ form.exceptionInfo }}</div>
          </div>
        </div>
      </template>

      <template v-else>
        <!-- 任务配置 -->
        <div class="detail-card">
          <div class="detail-card-title">
            <el-icon><setting /></el-icon> 任务配置
          </div>
          <!-- 布局与操作区域 -->
          <el-row class="detail-row">
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">任务编号</span><span class="detail-value">{{ form.jobId }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">任务名称</span><span class="detail-value">{{ form.jobName }}</span>
              </div>
            </el-col>
          </el-row>
          <!-- 布局与操作区域 -->
          <el-row class="detail-row">
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">任务分组</span>
                <span class="detail-value">{{ form.jobGroup }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">执行状态</span>
                <el-tag
                  v-if="form.status == 0"
                  type="success"
                  size="small">正常</el-tag>
                <el-tag
                  v-else
                  type="info"
                  size="small">暂停</el-tag>
              </div>
            </el-col>
          </el-row>
          <!-- 布局与操作区域 -->
          <el-row class="detail-row">
            <el-col :span="24">
              <div class="detail-item">
                <span class="detail-label">任务执行器</span>
                <dict-tag :options="sysJobExecutor" :value="form.jobExecutor" />
              </div>
            </el-col>
          </el-row>
        </div>
        <!-- 调度信息 -->
        <div class="detail-card">
          <div class="detail-card-title">
            <el-icon><calendar /></el-icon> 调度信息
          </div>
          <!-- 布局与操作区域 -->
          <el-row class="detail-row">
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">调度同步</span>
                <el-tag :type="syncStates[form.syncStatus]?.type || 'warning'" size="small">
                  {{ syncStates[form.syncStatus]?.label || '待同步' }}
                </el-tag>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">配置版本</span><span class="detail-value">
                  已应用 {{ form.appliedVersion ?? 0 }} / 最新 {{ form.configVersion ?? '—' }}
                </span>
              </div>
            </el-col>
          </el-row>
          <el-alert
            v-if="form.syncError"
            :title="form.syncError"
            type="error"
            show-icon
            :closable="false" />
          <!-- 布局与操作区域 -->
          <el-row class="detail-row">
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">cron 表达式</span><span class="detail-value mono">{{ form.cronExpression }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">Cron 时区</span><span class="detail-value">{{ form.timeZone }}</span>
              </div>
            </el-col>
          </el-row>
          <!-- 布局与操作区域 -->
          <el-row class="detail-row">
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">实际下次调度</span><span class="detail-value">{{ form.status === '1' ? '已停用' : parseTime(form.nextRunTime) ||
                  '暂无有效调度观测' }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">Cron理论预览</span><span class="detail-value">{{ parseTime(form.cronNextTime) || '无未来时刻' }}</span>
              </div>
            </el-col>
          </el-row>
          <!-- 布局与操作区域 -->
          <el-row class="detail-row">
            <el-col :span="24">
              <div class="detail-item">
                <span class="detail-label">调度观测时间</span><span class="detail-value">{{ parseTime(form.scheduleObservedTime) || '-'
                  }}；理论预览仅按Cron规则计算，不代表已安排执行。</span>
              </div>
            </el-col>
          </el-row>
          <!-- 布局与操作区域 -->
          <el-row class="detail-row">
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">允许延迟</span>
                <span class="detail-value">{{ form.misfireGraceTime === null ? '不限' : `${form.misfireGraceTime}
                  秒，超时跳过` }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">最大并发数</span>
                <span class="detail-value">{{ form.maxInstances }}（定时与手动共用）</span>
              </div>
            </el-col>
          </el-row>
          <!-- 布局与操作区域 -->
          <el-row class="detail-row">
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">积压处理</span><span class="detail-value">{{ form.coalesce ? '只执行最近一次' : '逐次执行' }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">调度存储</span><span class="detail-value">{{ selectDictLabel(sysJobStore, form.jobStore) || '-' }}</span>
              </div>
            </el-col>
          </el-row>
        </div>
        <!-- 执行方法 -->
        <div class="detail-card">
          <div class="detail-card-title">
            <el-icon><operation /></el-icon> 执行方法
          </div>
          <div class="code-body">
            <div class="code-wrap">
              <pre class="code-pre">{{ form.invokeTarget || '（无）' }}</pre>
            </div>
          </div>
        </div>
        <!-- 调用参数 -->
        <div class="detail-card">
          <div class="detail-card-title">
            <el-icon><document /></el-icon> 调用参数
          </div>
          <!-- 布局与操作区域 -->
          <el-row class="detail-row">
            <el-col :span="24">
              <div class="detail-item">
                <span class="detail-label">位置参数</span><span class="detail-value mono">{{ form.jobArgs || '（无）' }}</span>
              </div>
            </el-col>
          </el-row>
          <!-- 布局与操作区域 -->
          <el-row class="detail-row">
            <el-col :span="24">
              <div class="detail-item">
                <span class="detail-label">关键字参数</span><span class="detail-value mono">{{ form.jobKwargs || '（无）' }}</span>
              </div>
            </el-col>
          </el-row>
        </div>
        <!-- 元信息 -->
        <div class="detail-card">
          <div class="detail-card-title">
            <el-icon><document /></el-icon> 元信息
          </div>
          <!-- 布局与操作区域 -->
          <el-row class="detail-row">
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">创建人</span><span class="detail-value">{{ form.createBy || '-' }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">创建时间</span><span class="detail-value">{{ parseTime(form.createTime) || '-' }}</span>
              </div>
            </el-col>
          </el-row>
          <!-- 布局与操作区域 -->
          <el-row class="detail-row">
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">更新人</span><span class="detail-value">{{ form.updateBy || '-' }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="detail-item">
                <span class="detail-label">更新时间</span><span class="detail-value">{{ parseTime(form.updateTime) || '-' }}</span>
              </div>
            </el-col>
          </el-row>
          <!-- 布局与操作区域 -->
          <el-row class="detail-row" v-if="form.remark">
            <el-col :span="24">
              <div class="detail-item">
                <span class="detail-label">备注</span><span class="detail-value">{{ form.remark }}</span>
              </div>
            </el-col>
          </el-row>
        </div>
      </template>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">关 闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
/**
 * 组件名称：detail
 * 功能说明：页面 / 监控管理 / 任务 / 详情组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Boolean} visible - 显示状态
 * @prop {Object}  row     - 行
 * @prop {String}  type    - '任务' 任务详细 | 'log' 调度日志详细
 *
 * 变量说明：
 * @data {Array}    sysJobExecutor - 任务执行器字典
 * @data {Object}   sysJobStore    - 任务存储方式字典
 * @data {Function} syncStates     - 模板使用的同步States
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { syncStates } from '@/utils/job'
export default
{
  name: 'JobDetail',
  emits: ['update:visible'],
  props:
  {
    visible: { type: Boolean, default: false },
    /**
     * 默认
     * @returns {Object} 处理后得到的对象
     */
    row: { type: Object, default: () => ({}) },
    // 'job' 任务详细 | 'log' 调度日志详细
    type: { type: String, default: 'job' },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    const { sys_job_executor: sysJobExecutor, sys_job_store: sysJobStore } = this.useDict(
      'sys_job_executor',
      'sys_job_store'
    )
    componentData.sysJobExecutor = sysJobExecutor
    componentData.sysJobStore = sysJobStore
    componentData.syncStates = syncStates
    return componentData
  },
  computed:
  {
    dialogVisible:
    {
      /**
       * 读取 dialogVisible 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.$props.visible
      },
      /**
       * 更新 dialogVisible 的值
       * @param {unknown} val - 值
       * @returns {void} 操作完成，无返回值
       */
      set(val)
      {
        return this.$emit('update:visible', val)
      },
    },
    /**
     * 表单
     * @returns {unknown} 当前处理结果
     */
    form()
    {
      return this.$props.row || {}
    },
    /**
     * 计算组件-col的显示条件
     * @returns {unknown} 模板绑定结果
     */
    formVisible()
    {
      return this.form.runDurationMs !== null && this.form.runDurationMs !== undefined
    },
  },
}
</script>
