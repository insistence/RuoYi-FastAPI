import ManagementList from '@/components/ManagementList'
import type { JsonValue, PageQuery, RowsResponse } from '@/types/api/contracts'
import type { Plugin as PluginRow, PluginPageQuery } from '@/types/api/system/plugin.types'
import type {
  PluginActionPayload,
  PluginBatchOperation,
  PluginConfigItem,
  PluginDependencyPayload,
  PluginDiagnosticPayload,
  PluginMigrationEntry,
} from '@/types/api/system/plugin.operations'
import type { TableColumnsType } from 'antd'
import { useLocalizedFormErrors } from '@/i18n/form'
import { useI18n } from '@/i18n/adapter'
import { t } from '@/i18n'
import TableActions, { TableAction } from '@/components/TableActions'
import {
  SearchOutlined,
  ReloadOutlined,
  ShareAltOutlined,
  ApiOutlined,
  UploadOutlined,
  AuditOutlined,
} from '@ant-design/icons'
import './components/style.css'
import { canSelectForBatch } from '@/utils/pluginCapabilities'
import { useEffect, useRef, useState } from 'react'
import { Button, Form, Input, Select, Space, Switch, Tooltip } from 'antd'
import Table from '@/components/Table'
import * as api from '@/api/system/plugin'
import {
  normalizePluginActionResult,
  normalizePluginBatchResponse,
  normalizePluginPlanResponse,
} from '@/utils/pluginPlanFormatter'
import { useDict } from '@/utils/dict'
import HasPermi from '@/directive/permission/hasPermi'
import Pagination from '@/components/Pagination'
import RightToolbar from '@/components/RightToolbar'
import { confirm, message } from '@/plugins/modal'
import {
  buildErrorActionResult,
  buildErrorBatchResult,
  canExecuteActionResult,
  canInstall,
  canUninstall,
  canUpgrade,
  formatPluginIdsForDisplay,
  formatPluginOperation,
  formatPluginTime,
  getCapabilityReason,
  getDependencyPolicyReason,
  getErrorMessage,
  getStatusLabel,
  getStatusTagType,
  isCapabilityOperationBlocked,
  isOperationBlocked,
  isOrphanPlugin,
  isUserCancel,
  pluginStatusOptions,
  serializeError,
} from './formatter'
import PluginActionDialog from './components/PluginActionDialog'
import PluginConfigDialog from './components/PluginConfigDialog'
import PluginDependencyDialog from './components/PluginDependencyDialog'
import PluginDetailDialog from './components/PluginDetailDialog'
import PluginDiagnosticDialog from './components/PluginDiagnosticDialog'
import PluginOperationLogDrawer from './components/PluginOperationLogDrawer'
import PluginPlanDialog from './components/PluginPlanDialog'
import PluginTag from './components/PluginTag'
import PluginReleaseStatus from './components/PluginReleaseStatus'

interface PendingAction {
  type: keyof typeof actionRequests
  label: string
  pluginId: string
  pluginName?: string | null
}

const actionRequests = {
  install: api.installPlugin,
  upgrade: api.upgradePlugin,
  uninstall: api.uninstallPlugin,
  purge: api.purgePlugin,
}
const actionLabels = {
  get install() {
    return t('pluginAdmin:list.install')
  },
  get upgrade() {
    return t('pluginAdmin:list.upgrade')
  },
  get uninstall() {
    return t('pluginAdmin:list.uninstall')
  },
  get purge() {
    return t('pluginAdmin:list.cleanUpOrphanedMetadata')
  },
  get enable() {
    return t('common:enable')
  },
  get disable() {
    return t('common:disable')
  },
}
export default function Plugin() {
  useI18n()

  const { plugin_operation_type } = useDict('plugin_operation_type'),
    [form] = Form.useForm(),
    [query, setQuery] = useState<PluginPageQuery & Required<PageQuery>>({
      pageNum: 1,
      pageSize: 10,
    }),
    [data, setData] = useState<Pick<RowsResponse<PluginRow>, 'rows' | 'total'>>({
      rows: [],
      total: 0,
    }),
    [loading, setLoading] = useState(false),
    [showSearch, setShowSearch] = useState(true),
    [selected, setSelected] = useState<string[]>([]),
    [revision, setRevision] = useState(0)
  useLocalizedFormErrors(form)
  const [detail, setDetail] = useState<PluginRow>(),
    [migrations, setMigrations] = useState<PluginMigrationEntry[]>([]),
    [migrationLoading, setMigrationLoading] = useState(false),
    [action, setAction] = useState<{
      title: string
      result: ReturnType<typeof normalizePluginActionResult>
      pending?: PendingAction
    }>(),
    [actionLoading, setActionLoading] = useState(false),
    [config, setConfig] = useState<{
      pluginId: string
      title: string
      items: PluginConfigItem[]
    }>(),
    [configLoading, setConfigLoading] = useState(false),
    [configRevision, setConfigRevision] = useState(0),
    configRequest = useRef(0),
    detailRequest = useRef(0)
  const [dependency, setDependency] = useState<{
      pluginId: string
      result: PluginDependencyPayload
    }>(),
    [dependencyLoading, setDependencyLoading] = useState(false),
    [diagnostic, setDiagnostic] = useState<{
      title: string
      result: PluginDiagnosticPayload & { error?: unknown }
    }>(),
    [diagnosticLoading, setDiagnosticLoading] = useState(false),
    [plan, setPlan] = useState<ReturnType<typeof normalizePluginPlanResponse>>(),
    [batch, setBatch] = useState(normalizePluginBatchResponse({})),
    [planLoading, setPlanLoading] = useState(false),
    [continueOnError, setContinueOnError] = useState(false),
    [auditOpen, setAuditOpen] = useState(false)
  const refresh = () => setRevision((value) => value + 1),
    operationLabel = (value?: string | null) => formatPluginOperation(value, plugin_operation_type)
  useEffect(() => {
    let active = true
    setLoading(true)
    api
      .listPlugin(query)
      .then((result) => active && setData(result))
      .catch(() => {})
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [query, revision])
  useEffect(
    () => () => {
      configRequest.current++
      detailRequest.current++
    },
    []
  )
  function showAction(title: string, result: PluginActionPayload, pending?: PendingAction) {
    const normalized = normalizePluginActionResult(result)
    setAction({
      title,
      result: normalized,
      pending: canExecuteActionResult(normalized) ? pending : undefined,
    })
  }
  async function toggle(row: PluginRow, enabled: boolean) {
    const operation = enabled ? 'enable' : 'disable'
    if (isOperationBlocked(row, operation))
      return message.warning(getCapabilityReason(row.capability))
    try {
      await confirm(
        t('pluginAdmin:valuePluginValue', {
          arg0: enabled ? t('common:enable') : t('common:disable'),
          pluginName: row.pluginName,
        })
      )
      await (enabled ? api.enablePlugin : api.disablePlugin)(row.pluginId)
      message.success(t('file:operationCompleted'))
      refresh()
    } catch (error) {
      if (!isUserCancel(error))
        showAction(
          t('pluginAdmin:pluginValueFailed', { operation: actionLabels[operation] }),
          buildErrorActionResult(error, { pluginId: row.pluginId, operation })
        )
    }
  }
  async function loadMigrations(pluginId: string, request = detailRequest.current) {
    setMigrationLoading(true)
    try {
      const result = await api.listPluginMigrations(pluginId)
      if (request === detailRequest.current) setMigrations(result.data?.migrations || [])
    } catch {
    } finally {
      if (request === detailRequest.current) setMigrationLoading(false)
    }
  }
  async function showDetail(row: PluginRow) {
    const current = ++detailRequest.current
    setMigrations([])
    try {
      const result = await api.getPlugin(row.pluginId)
      if (current !== detailRequest.current) return
      setDetail(result.data)
      loadMigrations(row.pluginId, current)
    } catch {}
  }
  async function markMigration(row: PluginMigrationEntry, success: boolean) {
    if (!detail || !row.migrationPath) return
    const migrationPath = row.migrationPath
    try {
      await confirm(
        t('pluginAdmin:markValueAsValue', {
          migrationPath: row.migrationPath,
          arg1: success
            ? t('common:completedSuccessfully')
            : t('pluginAdmin:failedAllowSubsequentRetries'),
        })
      )
      setMigrationLoading(true)
      await (success ? api.markPluginMigrationSuccess : api.markPluginMigrationFailed)(
        detail.pluginId,
        {
          migrationPath,
          note: t('pluginAdmin:manuallyMarkedAsValueInTheAdminConsole', {
            arg0: success ? t('common:success') : t('common:failed'),
          }),
        }
      )
      message.success(t('pluginAdmin:migrationStatusUpdated'))
      await loadMigrations(detail.pluginId)
      refresh()
    } catch {
    } finally {
      setMigrationLoading(false)
    }
  }
  async function showConfig(row: PluginRow) {
    const current = ++configRequest.current
    setConfigLoading(true)
    try {
      const result = await api.getPluginConfig(row.pluginId)
      if (current === configRequest.current) {
        setConfig({
          pluginId: row.pluginId,
          title: t('pluginAdmin:valueSettings', { pluginName: row.pluginName }),
          items: result.data?.configs || [],
        })
        setConfigRevision((value) => value + 1)
      }
    } catch {
    } finally {
      if (current === configRequest.current) setConfigLoading(false)
    }
  }
  async function saveConfig(values: Record<string, JsonValue>) {
    if (!config) return
    const current = ++configRequest.current
    setConfigLoading(true)
    try {
      const result = await api.updatePluginConfig(config.pluginId, { values })
      if (current === configRequest.current) {
        message.success(t('pluginAdmin:list.pluginConfigurationSaved'))
        setConfig(
          (previous) =>
            previous && {
              ...previous,
              items: result.data?.configs || previous.items,
            }
        )
        setConfigRevision((value) => value + 1)
      }
    } catch {
    } finally {
      if (current === configRequest.current) setConfigLoading(false)
    }
  }
  async function showDependencies(row: PluginRow) {
    setDependencyLoading(true)
    try {
      const result = await api.checkPluginDependencies(row.pluginId)
      setDependency({ pluginId: row.pluginId, result: result.data || {} })
    } catch (error) {
      setDependency({
        pluginId: row.pluginId,
        result: {
          ok: false,
          message: getErrorMessage(error),
          dependencies: [],
          plan: [],
        },
      })
    } finally {
      setDependencyLoading(false)
    }
  }
  async function installDependencies(dryRun: boolean) {
    if (!dependency) return
    const result = dependency.result
    if (isCapabilityOperationBlocked(result.capability, 'dependency_install'))
      return message.warning(getCapabilityReason(result.capability))
    if (!dryRun && result.policy?.allowed === false)
      return message.warning(getDependencyPolicyReason(result.policy))
    try {
      if (!dryRun)
        await confirm(
          t('pluginAdmin:installMissingDependenciesForPluginValue', {
            pluginId: dependency.pluginId,
          })
        )
      setDependencyLoading(true)
      const response = await api.installPluginDependencies(dependency.pluginId, dryRun)
      setDependency((previous) =>
        previous?.pluginId === dependency.pluginId
          ? {
              ...previous,
              result: response.data || {},
            }
          : previous
      )
      if (!dryRun) message.success(t('pluginAdmin:list.pluginDependenciesInstalled'))
    } catch {
    } finally {
      setDependencyLoading(false)
    }
  }
  async function check(row: PluginRow) {
    setActionLoading(true)
    try {
      const result = await api.checkPlugin(row.pluginId)
      showAction(t('pluginAdmin:list.pluginCheckResults'), result.data)
    } catch (error) {
      showAction(
        t('pluginAdmin:list.pluginCheckFailed'),
        buildErrorActionResult(error, {
          pluginId: row.pluginId,
          operation: 'check',
        })
      )
    } finally {
      setActionLoading(false)
    }
  }
  async function diagnose(row: PluginRow, health: boolean) {
    const title = `${row.pluginName}${health ? t('pluginAdmin:list.healthCheck') : t('pluginAdmin:list.diagnosticBundle')}`
    setDiagnostic({ title, result: { pluginId: row.pluginId } })
    setDiagnosticLoading(true)
    try {
      const result = await (health ? api.healthPlugin : api.diagnosePlugin)(row.pluginId)
      setDiagnostic({ title, result: result.data || {} })
    } catch (error) {
      setDiagnostic({
        title,
        result: {
          ok: false,
          pluginId: row.pluginId,
          message: getErrorMessage(error),
          error: serializeError(error),
        },
      })
    } finally {
      setDiagnosticLoading(false)
    }
  }
  async function preview(row: PluginRow, type: keyof typeof actionRequests) {
    if (isOperationBlocked(row, type)) return message.warning(getCapabilityReason(row.capability))
    setActionLoading(true)
    try {
      const result = await actionRequests[type](row.pluginId, true)
      showAction(t('pluginAdmin:pluginValueDryRun', { type: actionLabels[type] }), result.data, {
        type,
        label: actionLabels[type],
        pluginId: row.pluginId,
        pluginName: row.pluginName,
      })
    } catch (error) {
      showAction(
        t('pluginAdmin:pluginValueDryRunFailed', { type: actionLabels[type] }),
        buildErrorActionResult(error, {
          pluginId: row.pluginId,
          operation: type,
        })
      )
    } finally {
      setActionLoading(false)
    }
  }
  async function executeAction() {
    const pending = action?.pending
    if (!pending) return
    try {
      await confirm(
        t('pluginAdmin:executeValueForPluginValue', {
          pluginName: pending.pluginName,
          label: pending.label,
        })
      )
      setActionLoading(true)
      const result = await actionRequests[pending.type](pending.pluginId, false)
      showAction(t('pluginAdmin:pluginValueResult', { label: pending.label }), result.data)
      message.success(t('pluginAdmin:pluginValueCompleted', { label: pending.label }))
      refresh()
    } catch (error) {
      if (!isUserCancel(error))
        showAction(
          t('pluginAdmin:plugin.pluginValueFailed', { label: pending.label }),
          buildErrorActionResult(error, {
            pluginId: pending.pluginId,
            operation: pending.type,
          })
        )
    } finally {
      setActionLoading(false)
    }
  }
  async function createPlan(operation: PluginBatchOperation) {
    if (!selected.length) return
    setPlanLoading(true)
    setBatch(normalizePluginBatchResponse({}))
    try {
      const result = await api.planPlugins(operation, selected)
      setPlan(normalizePluginPlanResponse(result.data))
    } catch {
    } finally {
      setPlanLoading(false)
    }
  }
  async function executePlan() {
    if (
      !plan?.ok ||
      !plan.executablePluginIds.length ||
      (plan.operation !== 'install' && plan.operation !== 'upgrade' && plan.operation !== 'enable')
    )
      return
    const operation = plan.operation
    try {
      await confirm(
        t('pluginAdmin:executePluginValueInBulkTargetsValue', {
          arg0: operationLabel(plan.operation),
          arg1: plan.executablePluginIds.join(', '),
        })
      )
      setPlanLoading(true)
      const result = await api.batchPlugins(
        operation,
        plan.executablePluginIds,
        false,
        continueOnError
      )
      setBatch(normalizePluginBatchResponse(result.data))
      setPlan(normalizePluginPlanResponse(result.data))
      message.success(result.data?.message || t('pluginAdmin:list.batchPluginOperationCompleted'))
      refresh()
    } catch (error) {
      if (!isUserCancel(error))
        setBatch(
          normalizePluginBatchResponse(
            buildErrorBatchResult(error, plan.operation, plan.executablePluginIds)
          )
        )
    } finally {
      setPlanLoading(false)
    }
  }
  function switchBlocked(row: PluginRow) {
    return (
      (row.status === 'error' && row.enabled !== '0') ||
      isOperationBlocked(row, row.enabled === '0' ? 'disable' : 'enable')
    )
  }
  function switchTooltip(row: PluginRow) {
    if (row.source === 'artifact')
      return t('pluginAdmin:list.forSignedArtifactsChangeTheEnabledStateWithRelease')
    if (row.status === 'error')
      return row.enabled === '0'
        ? t('pluginAdmin:list.thePluginIsIsolatedDueToAnErrorTurn')
        : t('pluginAdmin:list.thePluginIsInAnErrorStateReinstallOr')
    return switchBlocked(row) ? getCapabilityReason(row.capability) : ''
  }
  const columns: TableColumnsType<PluginRow> = [
    { align: 'center', title: t('pluginAdmin:id'), dataIndex: 'pluginId', width: 120 },
    { align: 'center', title: t('pluginAdmin:name'), dataIndex: 'pluginName', width: 140 },
    { align: 'center', title: t('pluginAdmin:list.codeVersion'), dataIndex: 'version', width: 100 },
    {
      align: 'center',
      title: t('pluginAdmin:shared.installedVersion'),
      dataIndex: 'installedVersion',
      width: 110,
      render: (value) => value || '-',
    },
    {
      align: 'center',
      title: t('pluginAdmin:enableSettings'),
      width: 90,
      render: (_, row) => (
        <HasPermi value={['system:plugin:edit']}>
          <Tooltip title={switchTooltip(row)}>
            <Switch
              aria-label={t('pluginAdmin:valueActivationSettings', { pluginName: row.pluginName })}
              disabled={switchBlocked(row)}
              checked={row.enabled === '0'}
              onChange={(enabled) => toggle(row, enabled)}
            />
          </Tooltip>
        </HasPermi>
      ),
    },
    {
      align: 'center',
      title: t('pluginAdmin:status'),
      dataIndex: 'status',
      width: 110,
      render: (value) => (
        <PluginTag type={getStatusTagType(value)}>{getStatusLabel(value)}</PluginTag>
      ),
    },
    {
      align: 'center',
      title: t('pluginAdmin:shared.artifactRelease'),
      width: 220,
      render: (_, row) => (row.source === 'artifact' ? <PluginReleaseStatus plugin={row} /> : '-'),
    },
    { align: 'center', title: t('common:source'), dataIndex: 'source', width: 80 },
    {
      align: 'center',
      title: t('common:updatedTime'),
      dataIndex: 'updateTime',
      width: 165,
      render: formatPluginTime,
    },
    {
      className: 'ruoyi-actions-cell',
      align: 'center',
      title: t('common:actions'),
      fixed: 'right',
      width: 260,
      render: (_, row) => (
        <TableActions>
          <HasPermi value={['system:plugin:query']}>
            <TableAction
              iconOnly={true}
              symbol="View"
              onClick={() => showDetail(row)}
            >
              {t('common:details')}
            </TableAction>
            {!isOrphanPlugin(row) && (
              <>
                <TableAction
                  iconOnly={true}
                  symbol="Setting"
                  loading={configLoading}
                  onClick={() => showConfig(row)}
                >
                  {t('pluginAdmin:shared.configuration')}
                </TableAction>
                <TableAction
                  iconOnly={true}
                  symbol="Connection"
                  onClick={() => showDependencies(row)}
                >
                  {t('pluginAdmin:dependencies')}
                </TableAction>
                <TableAction
                  iconOnly={true}
                  symbol="CircleCheck"
                  onClick={() => check(row)}
                >
                  {t('pluginAdmin:list.check')}
                </TableAction>
                <TableAction
                  iconOnly={true}
                  symbol="FirstAidKit"
                  onClick={() => diagnose(row, true)}
                >
                  {t('pluginAdmin:list.healthCheck')}
                </TableAction>
                <TableAction
                  iconOnly={true}
                  symbol="DocumentChecked"
                  onClick={() => diagnose(row, false)}
                >
                  {t('pluginAdmin:list.diagnosticBundle')}
                </TableAction>
              </>
            )}
          </HasPermi>
          <HasPermi value={['system:plugin:edit']}>
            {(
              [
                [canInstall(row), 'install'],
                [canUpgrade(row), 'upgrade'],
                [canUninstall(row), 'uninstall'],
              ] as const
            ).map(
              ([visible, type]) =>
                visible && (
                  <TableAction
                    key={type}
                    iconOnly
                    symbol={
                      { install: 'Download', upgrade: 'Upload', uninstall: 'SwitchButton' }[type]
                    }
                    tone={
                      type === 'install' ? 'success' : type === 'upgrade' ? 'warning' : 'danger'
                    }
                    aria-label={actionLabels[type]}
                    tooltip={
                      isOperationBlocked(row, type)
                        ? getCapabilityReason(row.capability)
                        : actionLabels[type]
                    }
                    danger={type === 'uninstall'}
                    disabled={isOperationBlocked(row, type)}
                    onClick={() => preview(row, type)}
                  >
                    {actionLabels[type]}
                  </TableAction>
                )
            )}
          </HasPermi>
          {isOrphanPlugin(row) && (
            <HasPermi value={['system:plugin:remove']}>
              <TableAction
                iconOnly={true}
                tone="danger"
                symbol="Delete"
                onClick={() => preview(row, 'purge')}
              >
                {t('pluginAdmin:list.cleanUpOrphanedMetadata')}
              </TableAction>
            </HasPermi>
          )}
        </TableActions>
      ),
    },
  ]
  return (
    <ManagementList
      className="plugin-management"
      filters={
        <Form
          form={form}
          layout="inline"
          className="search-form plugin-query-form"
          colon={false}
          labelCol={{ flex: '68px' }}
          style={{ display: showSearch ? undefined : 'none' }}
          onFinish={(values) => {
            setQuery({ ...values, pageNum: 1, pageSize: query.pageSize })
            setSelected([])
          }}
        >
          <Form.Item
            name="pluginId"
            label={t('pluginAdmin:id')}
          >
            <Input
              style={{ width: 220 }}
              placeholder={t('pluginAdmin:shared.enterAPluginId')}
              allowClear
            />
          </Form.Item>
          <Form.Item
            name="pluginName"
            label={t('pluginAdmin:name')}
          >
            <Input
              style={{ width: 220 }}
              placeholder={t('pluginAdmin:list.enterAPluginName')}
              allowClear
            />
          </Form.Item>
          <Form.Item
            name="enabled"
            label={t('pluginAdmin:enableSettings')}
          >
            <Select
              style={{ width: 220 }}
              placeholder={t('pluginAdmin:enableSettings')}
              allowClear
              options={[
                { label: t('common:enable'), value: '0' },
                { label: t('common:disable'), value: '1' },
              ]}
            />
          </Form.Item>
          <Form.Item
            name="status"
            label={t('pluginAdmin:status')}
          >
            <Select
              style={{ width: 220 }}
              placeholder={t('pluginAdmin:status')}
              allowClear
              options={pluginStatusOptions}
            />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button
                icon={<SearchOutlined />}
                type="primary"
                htmlType="submit"
              >
                {t('common:search')}
              </Button>
              <Button
                icon={<ReloadOutlined />}
                onClick={() => {
                  form.resetFields()
                  setQuery({ pageNum: 1, pageSize: 10 })
                  setSelected([])
                }}
              >
                {t('common:reset')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      }
      actions={
        <>
          <div className="plugin-plan-toolbar-actions">
            <HasPermi value={['system:plugin:query']}>
              {(['install', 'enable', 'upgrade'] as const).map((type) => (
                <Button
                  key={type}
                  className={`ruoyi-plain-button${type === 'enable' ? ' ruoyi-plain-button--success' : type === 'upgrade' ? ' ruoyi-plain-button--warning' : ''}`}
                  icon={
                    type === 'install' ? (
                      <ShareAltOutlined />
                    ) : type === 'enable' ? (
                      <ApiOutlined />
                    ) : (
                      <UploadOutlined />
                    )
                  }
                  loading={planLoading}
                  disabled={!selected.length}
                  onClick={() => createPlan(type)}
                >
                  {actionLabels[type]}
                  {t('pluginAdmin:list.plans')}
                </Button>
              ))}
              <Button
                className="ruoyi-plain-button"
                icon={<AuditOutlined />}
                onClick={() => setAuditOpen(true)}
              >
                {t('pluginAdmin:list.auditRecords')}
              </Button>
            </HasPermi>
            <Tooltip title={formatPluginIdsForDisplay(selected)}>
              <PluginTag
                closable={!!selected.length}
                onClose={() => setSelected([])}
                type={selected.length ? 'success' : 'info'}
              >
                {selected.length
                  ? t('pluginAdmin:list.valuePluginsSelected', { length: selected.length })
                  : t('pluginAdmin:list.selectAPlugin')}
              </PluginTag>
            </Tooltip>
          </div>
          <RightToolbar
            showSearch={showSearch}
            onShowSearch={setShowSearch}
            onQuery={refresh}
          />
        </>
      }
    >
      <Table
        rowKey="pluginId"
        dataSource={data.rows}
        columns={columns}
        loading={loading}
        pagination={false}
        scroll={{ x: 1700 }}
        rowSelection={{
          selectedRowKeys: selected,
          onChange: (keys) => setSelected(keys.map(String)),
          getCheckboxProps: (row) => ({ disabled: !canSelectForBatch(row) }),
        }}
      />
      <Pagination
        total={data.total}
        page={query.pageNum}
        limit={query.pageSize}
        onChange={(page) => {
          setQuery({ ...query, ...page })
          setSelected([])
        }}
      />
      <PluginDetailDialog
        detail={detail}
        migrations={migrations}
        migrationLoading={migrationLoading}
        onClose={() => {
          detailRequest.current++
          setDetail(undefined)
        }}
        onMarkMigration={markMigration}
        onRepair={() => {
          const row = detail
          setDetail(undefined)
          if (row) preview(row, 'install')
        }}
      />
      <PluginConfigDialog
        open={!!config}
        {...config}
        loading={configLoading}
        refreshKey={configRevision}
        onSubmit={saveConfig}
        onClose={() => {
          configRequest.current++
          setConfig(undefined)
          setConfigLoading(false)
        }}
      />
      <PluginDependencyDialog
        open={!!dependency}
        result={dependency?.result}
        loading={dependencyLoading}
        onClose={() => setDependency(undefined)}
        onDryRun={() => installDependencies(true)}
        onInstall={() => installDependencies(false)}
      />
      <PluginDiagnosticDialog
        open={!!diagnostic}
        {...diagnostic}
        loading={diagnosticLoading}
        onClose={() => setDiagnostic(undefined)}
      />
      <PluginActionDialog
        open={!!action}
        {...action}
        dictionary={plugin_operation_type}
        loading={actionLoading}
        onExecute={executeAction}
        onClose={() => setAction(undefined)}
      />
      <PluginPlanDialog
        open={!!plan}
        plan={plan || undefined}
        batch={batch}
        dictionary={plugin_operation_type}
        continueOnError={continueOnError}
        onContinueOnError={setContinueOnError}
        loading={planLoading}
        onExecute={executePlan}
        onClose={() => setPlan(undefined)}
      />
      <PluginOperationLogDrawer
        open={auditOpen}
        onClose={() => setAuditOpen(false)}
        dictionary={plugin_operation_type}
      />
    </ManagementList>
  )
}
