import { expect, test } from 'vitest'
import { readFileSync } from 'node:fs'
import { componentSetup } from '../fixtures/componentSetup'
import { transformSync } from 'esbuild'
import { computed, reactive } from 'vue'
import { getPluginReleaseView } from '../../src/utils/pluginReleaseFormatter.ts'

test('formats release history and worker status for the release panel', () => {
  const plugin = reactive<
    Parameters<typeof getPluginReleaseView>[0] & {
      source: string
      release: NonNullable<NonNullable<Parameters<typeof getPluginReleaseView>[0]>['release']>
    }
  >({
    source: 'artifact',
    enabled: '0',
    release: {
      status: 'pending_restart',
      prepareStatus: 'prepared',
      healthyWorkers: 0,
      disabledWorkers: 0,
      liveWorkers: 0,
      expectedWorkers: 2,
      missingWorkers: 2,
      mismatchWorkers: 0,
      staleWorkers: 0,
      failedWorkers: 0,
      restartRequired: true,
    },
  })
  const view = computed(() => getPluginReleaseView(plugin))
  expect(view.value.label).toBe('等待重启')
  expect(view.value.workerSummary).toBe('已就绪 0 · 在线 0 / 预期 2')
  expect(view.value.preparationLabel).toBe('准备完成')
  expect(view.value.restartRequired).toBe(true)

  plugin.release.status = 'partial'
  plugin.release.liveWorkers = 2
  plugin.release.healthyWorkers = 1
  plugin.release.mismatchWorkers = 1
  expect(view.value.label).toBe('部分生效')
  expect(view.value.tagType).toBe('warning')
  expect(view.value.counts.mismatch).toBe('1')
  expect(view.value.workerSummary).toMatch(/^已就绪 1/)

  plugin.release.status = 'active'
  plugin.release.healthyWorkers = 2
  plugin.release.restartRequired = false
  expect(view.value.label).toBe('已生效')
  expect(view.value.tagType).toBe('success')
  expect(view.value.restartRequired).toBe(false)

  plugin.enabled = '1'
  plugin.release.status = 'disabled'
  plugin.release.healthyWorkers = 0
  plugin.release.disabledWorkers = 2
  expect(view.value.label).toBe('已停用')
  expect(view.value.workerSummary).toBe('已停用 2 · 在线 2 / 预期 2')

  plugin.release.verificationError = '公钥已撤销'
  plugin.release.lastError = 'older maintenance failure'
  expect(view.value.label, 'signature failure must not retain a healthy label').toBe('验证失败')
  expect(view.value.tagType).toBe('danger')
  expect(view.value.error).toBe('公钥已撤销')

  const incompletePlugin = { source: 'artifact', release: undefined }
  const missing = getPluginReleaseView(incompletePlugin)
  expect(missing.label).toBe('状态未知')
  expect(missing.unavailable).toBe(true)
  expect(missing.workerSummary).toBe('已就绪 未知 · 在线 未知 / 预期 未知')
  expect(missing.restartRequired).toBe(false)
  for (const value of [undefined, null, -1, NaN, '2', true]) {
    expect(
      Reflect.apply(getPluginReleaseView, undefined, [{ release: { healthyWorkers: value } }])
        .counts.healthy
    ).toBe('未知')
  }
  expect(getPluginReleaseView({ release: { status: 'no_target' } }).label).toBe('未选择目标')
  expect(
    getPluginReleaseView({ release: { status: 'failed', prepareStatus: 'failed' } })
      .preparationLabel
  ).toBe('准备失败')
  expect(getPluginReleaseView({ release: { status: 'new_server_state' } }).label).toBe('状态未知')
  expect(getPluginReleaseView({ release: { lastError: 'failed preparation' } }).error).toBe(
    'failed preparation'
  )

  // 执行页面的真实操作限制：即使旧版接口响应缺少能力元数据，制品记录也应保持只读。
  const pageSource = readFileSync(
    new URL('../../src/views/system/plugin/index.vue', import.meta.url),
    'utf8'
  )
  const { statements, sourceOf } = componentSetup(pageSource, 'plugin-release-read-only-test')
  const gateNames = [
    'canSelectForBatch',
    'canInstall',
    'canUpgrade',
    'canUninstall',
    'isOrphanPlugin',
    'isOperationBlocked',
    'isCapabilityOperationBlocked',
  ]
  const gateSource = statements
    .filter(
      (statement) =>
        statement.type === 'FunctionDeclaration' && gateNames.includes(statement.id?.name ?? '')
    )
    .map(sourceOf)
    .join('\n')
  const gates = new Function(
    `${transformSync(gateSource, { loader: 'ts' }).code}\nreturn {${gateNames.join(',')}}`
  )()
  for (const status of ['discovered', 'installed', 'pending_upgrade', 'error']) {
    const artifact = { source: 'artifact', enabled: '0', installedVersion: '1.0.0', status }
    expect(gates.canSelectForBatch(artifact)).toBe(false)
    expect(gates.canInstall(artifact)).toBe(false)
    expect(gates.canUpgrade(artifact)).toBe(false)
    expect(gates.canUninstall(artifact)).toBe(false)
    for (const operation of ['install', 'upgrade', 'enable', 'disable', 'uninstall']) {
      expect(gates.isOperationBlocked(artifact, operation)).toBe(true)
    }
  }
  const local = { source: 'local', status: 'discovered' }
  expect(gates.canSelectForBatch(local)).toBe(true)
  expect(gates.canInstall(local)).toBe(true)
  expect(gates.isOperationBlocked(local, 'install')).toBe(false)
})
