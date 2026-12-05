import type { Plugin } from '@/types/api/system/plugin.types'
import { expect, test } from 'vitest'
import * as gates from '../../src/utils/pluginCapabilities.ts'

import { getPluginReleaseView } from '../../src/utils/pluginReleaseFormatter.ts'

test('release controls follow backend status and capabilities', () => {
  const plugin: Partial<Plugin> & { release: NonNullable<Plugin['release']> } = {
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
  }
  const view = () => getPluginReleaseView(plugin)
  expect(view().label).toBe('等待重启')
  expect(view().workerSummary).toBe('已就绪 0 · 在线 0 / 预期 2')
  expect(view().preparationLabel).toBe('准备完成')
  expect(view().restartRequired).toBe(true)

  plugin.release.status = 'partial'
  plugin.release.liveWorkers = 2
  plugin.release.healthyWorkers = 1
  plugin.release.mismatchWorkers = 1
  expect(view().label).toBe('部分生效')
  expect(view().tagType).toBe('warning')
  expect(view().counts.mismatch).toBe('1')
  expect(view().workerSummary).toMatch(/^已就绪 1/)

  plugin.release.status = 'active'
  plugin.release.healthyWorkers = 2
  plugin.release.restartRequired = false
  expect(view().label).toBe('已生效')
  expect(view().tagType).toBe('success')
  expect(view().restartRequired).toBe(false)

  plugin.enabled = '1'
  plugin.release.status = 'disabled'
  plugin.release.healthyWorkers = 0
  plugin.release.disabledWorkers = 2
  expect(view().label).toBe('已停用')
  expect(view().workerSummary).toBe('已停用 2 · 在线 2 / 预期 2')

  plugin.release.verificationError = '公钥已撤销'
  plugin.release.lastError = 'older maintenance failure'
  expect(view().label, 'signature failure must not retain a healthy label').toBe('验证失败')
  expect(view().tagType).toBe('danger')
  expect(view().error).toBe('公钥已撤销')

  const partial: Partial<Plugin> = { source: 'artifact' }
  const missing = getPluginReleaseView(partial)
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
  for (const status of ['discovered', 'installed', 'pending_upgrade', 'error']) {
    const artifact: Partial<Plugin> = {
      source: 'artifact',
      enabled: '0',
      installedVersion: '1.0.0',
      status,
    }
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
