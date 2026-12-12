/**
 * 规范化插件计划响应
 * @param {unknown} result - 结果
 * @returns {Object} 处理后得到的对象
 */
export function normalizePluginPlanResponse(result)
{
  const payload = result || {}
  const plan = payload.plan || {}
  const items = Array.isArray(plan.items) ? plan.items : []
  const blockers = Array.isArray(plan.blockers) ? plan.blockers : []
  const capabilityBlockers = Array.isArray(payload.capabilityBlockers)
    ? payload.capabilityBlockers
    : []
  const requestedPluginIds = Array.isArray(plan.requestedPluginIds) ? plan.requestedPluginIds : []
  const orderedPluginIds = Array.isArray(plan.orderedPluginIds) ? plan.orderedPluginIds : []
  const requestedPluginIdSet = new Set(requestedPluginIds)
  const executablePluginIds = requestedPluginIds.length
    ? orderedPluginIds.filter((pluginId) => requestedPluginIdSet.has(pluginId))
    : orderedPluginIds
  return {
    ok: Boolean(payload.ok),
    message: payload.message || '',
    operation: payload.operation || plan.operation || '',
    requestedPluginIds,
    orderedPluginIds,
    executablePluginIds,
    items,
    blockers,
    capabilityBlockers,
    blockerCount: Number.isInteger(plan.blockerCount)
      ? plan.blockerCount + capabilityBlockers.length
      : blockers.length + capabilityBlockers.length,
  }
}
/**
 * 规范化插件批量响应
 * @param {unknown} result - 结果
 * @returns {Object} 处理后得到的对象
 */
export function normalizePluginBatchResponse(result)
{
  const payload = result || {}
  const planResult = normalizePluginPlanResponse(payload)
  const summary = payload.summary || {}
  return {
    ...planResult,
    dryRun: Boolean(payload.dryRun),
    continueOnError: Boolean(payload.continueOnError),
    executed: Array.isArray(payload.executed) ? payload.executed : [],
    failed: payload.failed || null,
    summary: {
      total: Number.isInteger(summary.total) ? summary.total : 0,
      succeeded: Number.isInteger(summary.succeeded) ? summary.succeeded : 0,
      failed: Number.isInteger(summary.failed) ? summary.failed : 0,
      skipped: Number.isInteger(summary.skipped) ? summary.skipped : 0,
    },
  }
}
/**
 * 获取计划操作标签
 * @param {unknown} operation - 操作
 * @param {Array} operationOptions - 操作选项
 * @returns {unknown} 当前处理结果
 */
export function getPlanOperationLabel(operation, operationOptions = [])
{
  if (!operation)
  {
    return '-'
  }
  const matched = operationOptions.find((item) => String(item.value) === String(operation))
  return matched?.label || operation
}
/**
 * 获取计划就绪标签类型
 * @param {unknown} ready - 就绪
 * @returns {String} 处理后得到的文本
 */
export function getPlanReadyTagType(ready)
{
  return ready ? 'success' : 'danger'
}
/**
 * 获取计划Blocker状态标签
 * @param {unknown} status - 状态
 * @returns {unknown} 当前处理结果
 */
export function getPlanBlockerStatusLabel(status)
{
  const statusMap = {
    missing: '依赖缺失',
    not_installed: '未安装',
    disabled: '未启用',
    version_unsatisfied: '版本不满足',
    source_version_unsatisfied: '源码版本不满足',
    cycle: '循环依赖',
    unknown_operation: '未知操作',
  }
  return statusMap[status] || status || '-'
}
/**
 * 获取校验级别标签
 * @param {unknown} level - 级别
 * @returns {unknown} 当前处理结果
 */
export function getValidationLevelLabel(level)
{
  const levelMap = {
    error: '错误',
    warning: '警告',
    info: '提示',
  }
  return levelMap[level] || level || '-'
}
/**
 * 获取校验级别标签类型
 * @param {unknown} level - 级别
 * @returns {unknown} 当前处理结果
 */
export function getValidationLevelTagType(level)
{
  const typeMap = {
    error: 'danger',
    warning: 'warning',
    info: 'info',
  }
  return typeMap[level] || 'info'
}
/**
 * 规范化插件操作结果
 * @param {unknown} result - 结果
 * @returns {Object} 处理后得到的对象
 */
export function normalizePluginActionResult(result)
{
  const normalized = result || {}
  const firstCheck = Array.isArray(normalized.checks) ? normalized.checks[0] : undefined
  if (!firstCheck)
  {
    return {
      ...normalized,
      manifestIssues: Array.isArray(normalized.manifestIssues) ? normalized.manifestIssues : [],
      manifestWarnings: Array.isArray(normalized.manifestWarnings)
        ? normalized.manifestWarnings
        : [],
    }
  }
  return {
    ...normalized,
    pluginId: normalized.pluginId || firstCheck.pluginId,
    dependencyOk: firstCheck.dependencies
      ? !firstCheck.missingDependencies?.length && !firstCheck.unsatisfiedDependencies?.length
      : undefined,
    structureOk: !firstCheck.structureErrors?.length,
    menuConflictOk: !firstCheck.menuConflicts?.length,
    dependencies: firstCheck.dependencies || [],
    manifestIssues: firstCheck.manifestIssues || [],
    manifestWarnings: firstCheck.manifestWarnings || [],
    structureErrors: firstCheck.structureErrors || [],
    menuConflicts: firstCheck.menuConflicts || [],
  }
}
/**
 * 规范化插件操作日志详情
 * @param {Object} detail - 详情
 * @returns {Object} 处理后得到的对象
 */
export function normalizePluginOperationLogDetail(detail)
{
  const payload = detail || {}
  const result = payload.result || {}
  const summary = payload.summary || result.summary || {}
  return {
    ...payload,
    result,
    summary,
    executed: Array.isArray(result.executed) ? result.executed : [],
    actionItems: Array.isArray(result.actions) ? result.actions : [],
    planItems: Array.isArray(result.plan?.items) ? result.plan.items : [],
    validationItems: buildOperationValidationItems(result),
    configChanges: buildOperationConfigChanges(result, summary),
    failedSuggestion: buildOperationFailedSuggestion(result),
  }
}
/**
 * 构建操作校验项集合
 * @param {unknown} result - 结果
 * @returns {Array} 处理后得到的列表
 */
function buildOperationValidationItems(result)
{
  const firstCheck = Array.isArray(result.checks) ? result.checks[0] : {}
  const validationGroups = [
    ['依赖', result.dependencies || firstCheck.dependencies],
    ['Manifest 错误', result.manifestIssues || firstCheck.manifestIssues],
    ['Manifest 警告', result.manifestWarnings || firstCheck.manifestWarnings],
    ['插件依赖', result.pluginDependencyErrors || firstCheck.pluginDependencyErrors],
    ['结构', result.structureErrors || firstCheck.structureErrors],
    ['菜单冲突', result.menuConflicts || firstCheck.menuConflicts],
  ]
  return validationGroups.flatMap(([category, items]) =>
    Array.isArray(items)
      ? items.map((item) => ({
          category,
          level: item.level || (category.includes('警告') ? 'warning' : 'error'),
          kind: item.kind || item.name || item.status || '-',
          value: item.value || item.requirement || item.path || item.pluginId || item.perms || '-',
          message: item.message || item.suggestion || item.reason || '',
        }))
      : []
  )
}
/**
 * 构建操作配置Changes
 * @param {unknown} result - 结果
 * @param {unknown} summary - 摘要
 * @returns {unknown} 当前处理结果
 */
function buildOperationConfigChanges(result, summary)
{
  if (Array.isArray(summary.changes))
  {
    return summary.changes
  }
  if (Array.isArray(result.summary?.changes))
  {
    return result.summary.changes
  }
  const changedKeys = Array.isArray(summary.changedKeys) ? summary.changedKeys : []
  return changedKeys.map((key) => ({
    key,
    label: key,
    before: '-',
    after: '-',
    secret: false,
  }))
}
/**
 * 构建操作失败Suggestion
 * @param {unknown} result - 结果
 * @returns {unknown} 当前处理结果
 */
function buildOperationFailedSuggestion(result)
{
  return (
    result.failed?.suggestion ||
    result.failed?.result?.message ||
    result.error?.suggestion ||
    result.suggestion ||
    ''
  )
}
