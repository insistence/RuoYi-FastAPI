import { expect, test } from 'vitest'
import { EventEmitter } from 'node:events'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadConfigFromFile, loadEnv } from 'vite'
import { normalizePluginBase, validatePluginSession } from '../../src/utils/pluginBridge.js'
import { normalizeTransportPath } from '../../src/utils/transportPath.ts'

const frontendRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const originalEnvironment = { ...process.env }
const originalDirectory = process.cwd()

/**
 * 加载指定环境的实际配置，并恢复 Vite 读取配置时涉及的进程环境。
 *
 * @param {string} mode Vite 环境名称
 * @param {string|undefined} pluginBase 显式前缀；未指定时使用该环境默认值
 * @returns {Promise<Object>} 实际代理配置与客户端使用的环境值
 */
async function loadConfiguration(mode: string, pluginBase?: string) {
  const environment = { ...process.env }
  const directory = process.cwd()
  try {
    process.chdir(frontendRoot)
    delete process.env.VITE_APP_PLUGIN_BASE
    delete process.env.VITE_APP_BASE_API
    if (pluginBase !== undefined) process.env.VITE_APP_PLUGIN_BASE = pluginBase
    const env = loadEnv(mode, frontendRoot)
    const loaded = await loadConfigFromFile(
      { command: 'serve', mode },
      resolve(frontendRoot, 'vite.config.ts'),
      frontendRoot,
      'silent'
    )
    expect(loaded, '实际 Vite 配置必须成功加载').toBeTruthy()
    if (!loaded?.config.server?.proxy) throw new Error('Missing Vite proxies')
    return {
      proxy: loaded.config.server.proxy,
      pluginBase: env.VITE_APP_PLUGIN_BASE || '',
      baseApi: env.VITE_APP_BASE_API || '',
    }
  } finally {
    process.chdir(directory)
    for (const key of Object.keys(process.env)) {
      if (!Object.hasOwn(environment, key)) delete process.env[key]
    }
    Object.assign(process.env, environment)
  }
}

/**
 * 验证真实代理保留 SSE 上下游异常与退出清理。
 *
 * @param {Object} appProxy 插件应用的实际 Vite 代理配置
 * @returns {void}
 */
function checkStreamCleanup(appProxy: import('vite').ProxyOptions) {
  const proxy = new EventEmitter()
  if (!appProxy.configure) throw new Error('Missing proxy listener')
  Reflect.apply(appProxy.configure, appProxy, [proxy, appProxy])
  const pair = (contentType = 'text/event-stream; charset=utf-8') => {
    class ProxyStream extends EventEmitter {
      destroyed?: boolean
      destroy() {
        this.destroyed = true
      }
    }
    const upstream = Object.assign(new ProxyStream(), {
      headers: { 'content-type': contentType },
      complete: false,
    })
    const response = new ProxyStream()
    proxy.emit('proxyRes', upstream, {}, response)
    return { upstream, response }
  }
  for (const event of ['aborted', 'error']) {
    const { upstream, response } = pair()
    upstream.emit(event)
    expect(response.destroyed, `SSE 上游 ${event} 必须结束下游`).toBe(true)
  }
  const disconnected = pair()
  disconnected.response.emit('close')
  expect(disconnected.upstream.destroyed).toBe(true)
  const complete = pair()
  complete.upstream.complete = true
  complete.response.emit('close')
  expect(complete.upstream.destroyed).toBe(undefined)
  const json = pair('application/json')
  expect(json.upstream.listenerCount('aborted')).toBe(0)
  expect(json.upstream.listenerCount('error')).toBe(0)
  expect(json.response.listenerCount('close')).toBe(0)
}

/**
 * 验证浏览器会话、专用代理与加密 AAD 使用同一个部署前缀。
 *
 * @param {Object} configuration 实际加载的环境配置
 * @returns {void}
 */
function checkPluginPaths({
  proxy,
  pluginBase,
  baseApi,
}: Awaited<ReturnType<typeof loadConfiguration>>) {
  const prefix = normalizePluginBase(pluginBase)
  const appProxy = proxy[`${prefix}/apps/`]
  const sessionProxy = proxy[`${prefix}/plugin/runtime/`]
  expect(appProxy, '插件应用必须走独立代理').toBeTruthy()
  expect(sessionProxy, '插件会话必须走独立代理').toBeTruthy()
  if (typeof appProxy !== 'object' || typeof sessionProxy !== 'object')
    throw new Error('Expected dedicated proxies')
  expect(appProxy.changeOrigin).toBe(false)
  expect(sessionProxy.changeOrigin).toBe(false)
  expect(appProxy.ws).toBe(true)
  for (const [entry, path] of [
    [appProxy, '/apps/bundle_demo/ui/index.html?asset=main.js'],
    [appProxy, '/apps/task_demo/api/events?tag=first&tag=second&next=%2Fdev-api%2F'],
    [sessionProxy, '/plugin/runtime/bundle_demo/session?mode=preview'],
  ] as const) {
    expect(typeof entry.rewrite).toBe('function')
    expect(entry.rewrite?.(`${prefix}${path}`), '只剥离外部前缀并完整保留查询串').toBe(path)
    expect(
      normalizeTransportPath(`${prefix}${path}`, baseApi, pluginBase),
      'AAD 使用后端接收到的无前缀路径'
    ).toBe(path.split('?')[0])
  }
  for (const pluginId of ['bundle_demo', 'task_demo']) {
    const session = {
      pluginId,
      bridgeVersion: 1,
      uiBase: `${prefix}/apps/${pluginId}/ui/`,
      apiBase: `${prefix}/apps/${pluginId}/api/`,
      csrfToken: 'test-plugin-csrf-token',
      expiresIn: 300,
    }
    expect(validatePluginSession(session, pluginId, pluginBase, 100)).toStrictEqual({
      ...session,
      expiresAt: 300100,
    })
  }
  checkStreamCleanup(appProxy)
}

/**
 * 只提取后端非敏感路径配置，避免断言和日志包含其他环境值。
 *
 * @param {string} filename 已有的后端环境文件名
 * @returns {string} 后端应用部署前缀
 */
function readBackendRootPath(filename: string) {
  const match = readFileSync(
    resolve(frontendRoot, '../../../ruoyi-fastapi-backend', filename),
    'utf8'
  ).match(/^APP_ROOT_PATH\s*=\s*['"]?([^'"\s#]*)['"]?\s*(?:#.*)?$/m)
  expect(match, `${filename} 必须显式配置 APP_ROOT_PATH`).toBeTruthy()
  if (!match) throw new Error('Missing APP_ROOT_PATH in ' + filename)
  return match[1]
}

/**
 * 检查实际 Docker nginx 插件代理的路径替换与同源流式配置。
 *
 * @param {string} variant Docker 数据库配置名称
 * @param {string} upstream 对应的后端服务名
 * @param {string} prefix 客户端与后端共有的部署前缀
 * @returns {void}
 */
function checkDockerNginx(variant: string, upstream: string, prefix: string) {
  const source = readFileSync(resolve(frontendRoot, `bin/nginx.${variant}.conf`), 'utf8')
  const locations = [...source.matchAll(/^\s*location\s+\^~\s+(\S+)\s*\{([^{}]*)\}/gm)]
  const blocks: Record<string, string> = {}
  for (const route of ['/apps/', '/plugin/runtime/']) {
    const matches = locations.filter((match) => match[1] === `${prefix}${route}`)
    expect(matches.length, `${variant} 必须有唯一的 ${prefix}${route} 专用代理`).toBe(1)
    const block = matches[0][2]
    const proxyPass = block.match(/^\s*proxy_pass\s+(\S+)\s*;/m)
    expect(proxyPass?.[1]).toBe(`http://${upstream}:9099${route}`)
    expect(block).toMatch(/^\s*proxy_set_header\s+Host\s+\$http_host\s*;/m)
    expect(block).toMatch(/^\s*proxy_set_header\s+X-Forwarded-Proto\s+\$scheme\s*;/m)
    expect(
      !locations.some((match) => match[1] === route),
      '不得遗留无部署前缀的专用代理'
    ).toBeTruthy()
    blocks[route] = block
  }
  expect(blocks['/apps/']).toMatch(/^\s*proxy_http_version\s+1\.1\s*;/m)
  expect(blocks['/apps/']).toMatch(/^\s*proxy_set_header\s+Upgrade\s+\$http_upgrade\s*;/m)
  expect(blocks['/apps/']).toMatch(
    /^\s*proxy_set_header\s+Connection\s+\$plugin_connection_upgrade\s*;/m
  )
  expect(blocks['/apps/']).toMatch(/^\s*proxy_buffering\s+off\s*;/m)
  expect(blocks['/apps/']).toMatch(/^\s*proxy_read_timeout\s+300s\s*;/m)
  expect(blocks['/plugin/runtime/']).toMatch(
    /^\s*add_header\s+Cache-Control\s+"no-store"\s+always\s*;/m
  )
  const upgradeMap = source.match(
    /^\s*map\s+\$http_upgrade\s+\$plugin_connection_upgrade\s*\{([^{}]*)\}/m
  )
  expect(upgradeMap, 'WebSocket 的 Connection 请求头必须按 Upgrade 状态切换').toBeTruthy()
  expect(upgradeMap?.[1]).toMatch(/^\s*default\s+upgrade\s*;/m)
  expect(upgradeMap?.[1]).toMatch(/^\s*''\s+close\s*;/m)
}

test('checks Vite and nginx plugin proxy configuration across deployment modes', async () => {
  for (const [mode, expectedBase, backendFiles] of [
    ['development', '/dev-api', ['.env.dev']],
    ['production', '/prod-api', ['.env.prod']],
    ['docker', '/docker-api', ['.env.dockermy', '.env.dockerpg']],
    ['staging', '/stage-api', []],
  ] as const) {
    const configuration = await loadConfiguration(mode)
    expect(configuration.pluginBase).toBe(expectedBase)
    expect(configuration.pluginBase, `${mode} 的两种 API 前缀必须一致`).toBe(configuration.baseApi)
    for (const filename of backendFiles) {
      expect(configuration.pluginBase).toBe(readBackendRootPath(filename))
    }
    checkPluginPaths(configuration)
    if (mode === 'docker') {
      checkDockerNginx('dockermy', 'ruoyi-backend-my', configuration.pluginBase)
      checkDockerNginx('dockerpg', 'ruoyi-backend-pg', configuration.pluginBase)
    }
  }
}, 30000)

test('honors explicit prefixes and rejects invalid deployment paths', async () => {
  for (const base of ['', '/', '/gateway', '/gateway/nested-v1/']) {
    const configuration = await loadConfiguration('development', base)
    expect(configuration.pluginBase, '显式前缀必须覆盖开发环境默认值').toBe(base)
    checkPluginPaths(configuration)
  }
  for (const base of [
    'https://foreign.example',
    '//gateway',
    '/gateway/../admin',
    '/gateway?x=1',
  ]) {
    await expect(loadConfiguration('development', base)).rejects.toThrow(/插件部署路径无效/)
  }
  expect({ ...process.env }).toStrictEqual(originalEnvironment)
  expect(process.cwd()).toBe(originalDirectory)
}, 30000)
