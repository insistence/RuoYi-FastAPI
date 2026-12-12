<style lang="scss" scoped>
</style>

<template>
  <!-- 操作日志详细 -->
  <el-dialog
    v-model="dialogVisible"
    title="操作日志详细"
    width="780px"
    append-to-body
    @close="$emit('update:visible', false)">
    <div class="detail-wrap">
      <!-- 基本信息 -->
      <div class="detail-card">
        <div class="detail-card-title">
          <el-icon><info-filled /></el-icon> 基本信息
        </div>
        <!-- 布局与操作区域 -->
        <el-row class="detail-row">
          <el-col :span="12">
            <div class="detail-item">
              <span class="detail-label">操作模块</span><span class="detail-value">{{ form.title }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="detail-item">
              <span class="detail-label">业务类型</span><span class="detail-value">{{ typeLabel }}</span>
            </div>
          </el-col>
        </el-row>
        <!-- 布局与操作区域 -->
        <el-row class="detail-row">
          <el-col :span="12">
            <div class="detail-item">
              <span class="detail-label">操作时间</span><span class="detail-value">{{ parseTime(form.operTime) || '-' }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="detail-item">
              <span class="detail-label">执行状态</span>
              <el-tag
                v-if="form.status === 0"
                type="success"
                size="small">正常</el-tag>
              <el-tag
                v-else
                type="danger"
                size="small">异常</el-tag>
            </div>
          </el-col>
        </el-row>
      </div>

      <!-- 操作人员 -->
      <div class="detail-card">
        <div class="detail-card-title">
          <el-icon><user /></el-icon> 操作人员
        </div>
        <!-- 布局与操作区域 -->
        <el-row class="detail-row">
          <el-col :span="12">
            <div class="detail-item">
              <span class="detail-label">操作人员</span><span class="detail-value">{{ form.operName }}</span>
            </div>
          </el-col>
          <el-col v-if="form.deptName" :span="12">
            <div class="detail-item">
              <span class="detail-label">所属部门</span><span class="detail-value">{{ form.deptName }}</span>
            </div>
          </el-col>
        </el-row>
        <!-- 布局与操作区域 -->
        <el-row class="detail-row">
          <el-col :span="24">
            <div class="detail-item">
              <span class="detail-label">操作地址</span>
              <span class="detail-value">{{ form.operIp }}&nbsp;&nbsp;<span class="detail-location">{{ form.operLocation }}</span></span>
            </div>
          </el-col>
        </el-row>
      </div>

      <!-- 请求信息 -->
      <div class="detail-card">
        <div class="detail-card-title">
          <el-icon><sort /></el-icon> 请求信息
        </div>
        <!-- 布局与操作区域 -->
        <el-row class="detail-row">
          <el-col :span="24">
            <div class="detail-item">
              <span class="detail-label">请求地址</span>
              <span class="detail-value">
                <span :class="formClass">{{ form.requestMethod }}</span>
                {{ form.operUrl }}
              </span>
            </div>
          </el-col>
        </el-row>
        <!-- 布局与操作区域 -->
        <el-row class="detail-row">
          <el-col :span="24">
            <div class="detail-item">
              <span class="detail-label">操作方法</span><span class="detail-value mono">{{ form.method }}</span>
            </div>
          </el-col>
        </el-row>
        <!-- 布局与操作区域 -->
        <el-row class="detail-row">
          <el-col :span="12">
            <div class="detail-item">
              <span class="detail-label">消耗时间</span><span class="detail-value">{{ form.costTime }} 毫秒</span>
            </div>
          </el-col>
        </el-row>
      </div>

      <!-- 请求参数 -->
      <div class="detail-card">
        <div class="detail-card-title">
          <el-icon><upload /></el-icon> 请求参数
        </div>
        <div class="code-body">
          <div class="code-wrap">
            <div class="code-action">
              <el-button
                size="small"
                :icon="CopyDocument"
                @click="copyText(form.operParam)">复制</el-button>
            </div>
            <pre class="code-pre">{{ formatJson(form.operParam) }}</pre>
          </div>
        </div>
      </div>

      <!-- 返回参数 -->
      <div class="detail-card">
        <div class="detail-card-title">
          <el-icon><download /></el-icon> 返回参数
        </div>
        <div class="code-body">
          <div class="code-wrap">
            <div class="code-action">
              <el-button
                size="small"
                :icon="CopyDocument"
                @click="copyText(form.jsonResult)">复制</el-button>
            </div>
            <pre class="code-pre">{{ formatJson(form.jsonResult) }}</pre>
          </div>
        </div>
      </div>

      <!-- 异常信息 -->
      <div class="detail-card" v-if="form.status !== 0">
        <div class="detail-card-title error-title">
          <el-icon><warning /></el-icon> 异常信息
        </div>
        <div class="error-body">
          <div class="error-msg">{{ form.errorMsg }}</div>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script>
/**
 * 组件名称：detail
 * 功能说明：页面 / 监控管理 / 操作日志 / 详情组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Boolean} visible - 显示状态
 * @prop {Object}  row     - 行
 *
 * 变量说明：
 * @data {Array}  sysOperType  - 操作类型字典
 * @data {Object} CopyDocument - 复制操作使用的图标组件
 *
 * 事件说明：
 * @event formatJson - 格式化JSON
 * @event copyText   - 复制文本
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { ElMessage } from 'element-plus'
import { CopyDocument } from '@element-plus/icons-vue'

export default
{
  emits: ['update:visible'],
  props:
  {
    visible: { type: Boolean, default: false },
    /**
     * 默认
     * @returns {Object} 处理后得到的对象
     */
    row: { type: Object, default: () => ({}) },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    const { sys_oper_type: sysOperType } = this.useDict('sys_oper_type')
    componentData.sysOperType = sysOperType
    componentData.CopyDocument = markRaw(CopyDocument)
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
     * 类型标签
     * @returns {unknown} 当前处理结果
     */
    typeLabel()
    {
      return this.selectDictLabel(this.sysOperType, this.form.businessType) || '-'
    },
    /**
     * 计算span的动态类名
     * @returns {unknown} 模板绑定结果
     */
    formClass()
    {
      return 'method-tag method-' + this.form.requestMethod
    },
  },
  methods:
  {
    /**
     * 格式化JSON
     * @param {unknown} str - 字符串
     * @returns {unknown} 当前处理结果
     */
    formatJson(str)
    {
      if (!str) return '（无数据）'
      try
      {
        return JSON.stringify(JSON.parse(str), null, 2)
      }
      catch
      {
        return str
      }
    },
    /**
     * 复制文本
     * @param {unknown} str - 字符串
     */
    copyText(str)
    {
      const text = this.formatJson(str)
      if (navigator.clipboard)
      {
        navigator.clipboard.writeText(text).then(() =>
          ElMessage({
            message: '已复制',
            type: 'success',
            duration: 1500,
          })
        )
      }
      else
      {
        const ta = document.createElement('textarea')
        ta.value = text
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        document.body.removeChild(ta)
        ElMessage({
          message: '已复制',
          type: 'success',
          duration: 1500,
        })
      }
    },
  },
}
</script>
