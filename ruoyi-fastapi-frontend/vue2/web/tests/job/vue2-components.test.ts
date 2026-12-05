import { createRequire } from 'node:module'
import { expect, test } from 'vitest'
const require = createRequire(import.meta.url)
const path = require('node:path')
const Vue = require('vue')
const { createLoader: createModuleLoader } = require('../support/load-module.cts')

const sourceRoot = path.resolve(import.meta.dirname, '../../src')
const settle = async () => {
  await Vue.nextTick()
  await new Promise((resolve) => setImmediate(resolve))
}
const normalize = (value: unknown) => JSON.parse(JSON.stringify(value))

// Exercise real Vue 2 instances; API and browser resources are isolated per test.
function createLoader(mocks = {}, globals = {}) {
  const load = createModuleLoader(mocks, globals)
  return (relative: string) => {
    const result = load(path.join(sourceRoot, relative))
    return result.default || result
  }
}

function fakeTimers() {
  let id = 0
  const pending = new Map<number, () => unknown>()
  return {
    pending,
    setTimeout(callback: () => unknown) {
      pending.set(++id, callback)
      return id
    },
    clearTimeout(timer: number) {
      pending.delete(timer)
    },
    runNext() {
      const [timer, callback] = pending.entries().next().value!
      pending.delete(timer)
      return callback()
    },
  }
}

function deferred() {
  let resolve!: (value: unknown) => void
  const promise = new Promise((done) => {
    resolve = done
  })
  return { promise, resolve }
}

test('Vue 2 computed date text reacts immediately to account timezone changes', async () => {
  const time = createLoader()('utils/time.ts')
  time.setUserTimezone('America/New_York')
  const instance = new Vue({
    computed: {
      display() {
        return time.formatBusinessTime('2026-01-01T00:00:00Z')
      },
    },
  })
  expect(instance.display).toBe('2025-12-31 19:00:00')
  time.setUserTimezone('UTC')
  await settle()
  expect(instance.display).toBe('2026-01-01 00:00:00')
  instance.$destroy()
})

test('Cron preview cancels obsolete requests and ignores responses after destruction', async () => {
  const timers = fakeTimers()
  const requests: Array<
    ReturnType<typeof deferred> & { payload: { cronExpression: string }; signal: AbortSignal }
  > = []
  const component = createLoader(
    {
      '@/api/monitor/job': {
        previewJob(payload: { cronExpression: string }, signal: AbortSignal) {
          const response = deferred()
          requests.push({ payload, signal, ...response })
          return response.promise
        },
      },
    },
    timers
  )('components/Crontab/result.vue')
  const instance = new Vue({
    ...component,
    propsData: { ex: '0 0 9 * * ?', timeZone: 'Asia/Shanghai' },
  })
  expect(timers.pending.size).toBe(1)
  const first = timers.runNext()
  instance.ex = '0 0 10 * * ?'
  await settle()
  expect(requests[0].signal.aborted).toBe(true)
  requests[0].resolve({ data: { nextRunTimes: ['stale'], timeZone: 'UTC' } })
  await first
  expect(normalize(instance.resultList)).toStrictEqual([])
  const second = timers.runNext()
  expect(requests[1].payload.cronExpression).toBe('0 0 10 * * ?')
  instance.$destroy()
  expect(requests[1].signal.aborted).toBe(true)
  requests[1].resolve({ data: { nextRunTimes: ['late'], timeZone: 'UTC' } })
  await second
  expect(normalize(instance.resultList)).toStrictEqual([])
  expect(timers.pending.size).toBe(0)
})

test('Runtime dialog applies initial filters, cancels changed requests and stops on destroy', async () => {
  const requests: Array<
    ReturnType<typeof deferred> & { query: Record<string, unknown>; signal: AbortSignal }
  > = []
  const fetch = (query: Record<string, unknown>, options: { signal: AbortSignal }) => {
    const response = deferred()
    requests.push({ query, ...options, ...response })
    return response.promise
  }
  const component = createLoader(
    {
      '@/api/monitor/job': { listJobExecutions: fetch, listJobSync: fetch },
    },
    { document: { hidden: false, removeEventListener() {} } }
  )('views/monitor/job/runtime.vue')
  const instance = new Vue({
    ...component,
    propsData: { visible: true, initialTab: 'executions', jobId: '7', executionId: 'exec-1' },
  })
  expect(requests[0].query.jobId).toBe(7)
  expect(requests[0].query.executionId).toBe('exec-1')
  instance.initialTab = 'sync'
  await settle()
  expect(requests[0].signal.aborted).toBe(true)
  expect(requests[1].query.executionId).toBe(undefined)
  requests[0].resolve({ rows: [{ status: 'running' }], total: 1 })
  requests[1].resolve({ rows: [{ syncStatus: 'applied' }], total: 1 })
  await settle()
  expect(instance.rows[0].syncStatus).toBe('applied')
  const visibility: boolean[] = []
  instance.$on('update:visible', (value: boolean) => visibility.push(value))
  instance.dialogVisible = false
  expect(visibility).toStrictEqual([false])
  instance.$destroy()
  expect(requests[1].signal.aborted).toBe(true)
})

test('Job log initializes from stable IDs and follows route and display timezone changes', async () => {
  const queries: Array<{ jobId: string; executionId?: string }> = []
  const load = createLoader({
    './detail': {},
    '@/api/monitor/jobLog': {
      listJobLog: async (query: { jobId: string; executionId?: string }) => {
        queries.push(query)
        return { rows: [], total: 0 }
      },
    },
  })
  const time = load('utils/time.ts')
  time.setUserTimezone('UTC')
  const route = Vue.observable({ params: { jobId: '7' }, query: { executionId: 'exec-1' } })
  const component = load('views/monitor/job/log.vue')
  const instance = new Vue({
    ...component,
    beforeCreate() {
      this.$route = route
    },
    methods: { ...component.methods, addDateRange: (query: Record<string, unknown>) => query },
  })
  await settle()
  expect(queries[0].jobId).toBe('7')
  expect(queries[0].executionId).toBe('exec-1')
  route.params.jobId = '8'
  route.query.executionId = ''
  await settle()
  expect(queries[queries.length - 1].jobId).toBe('8')
  expect(queries[queries.length - 1].executionId).toBe(undefined)
  instance.dateRange = ['2026-01-01', '2026-01-02']
  const before = queries.length
  time.setUserTimezone('Asia/Shanghai')
  await settle()
  expect(queries.length).toBe(before + 1)
  instance.$destroy()
})

test('Plugin config dynamic fields stay reactive and JSON values submit with their original types', async () => {
  const component = createLoader({
    'element-ui': { Message: { error: expect.unreachable } },
    '@/api/system/plugin': {
      getPluginConfigStatus: () => expect.fail('Closed config status must not request data'),
    },
  })('views/system/plugin/components/PluginConfigDialog.vue')
  const instance = new Vue({
    ...component,
    propsData: {
      items: [
        { key: 'enabled', value: false, type: 'switch' },
        { key: 'options', value: { limit: 3 }, type: 'json' },
      ],
      formatConfigDefaultValue: () => '-',
      formatConfigConstraint: () => '-',
    },
  })
  const state = instance._setupState || instance
  let updates = 0
  const stopWatchingEnabled = instance.$watch(
    () => state.configForm.values.enabled,
    () => updates++
  )
  state.configForm.values.enabled = true
  await settle()
  expect(updates).toBe(1)
  const values = state.buildConfigSubmitValues()
  expect(values.enabled).toBe(true)
  expect(normalize(values.options)).toStrictEqual({ limit: 3 })
  stopWatchingEnabled()
  instance.items = [{ key: 'anotherKey', value: 'initial', type: 'string' }]
  await settle()
  instance.$watch(
    () => state.configForm.values.anotherKey,
    () => updates++
  )
  state.configForm.values.anotherKey = 'updated'
  await settle()
  expect(updates).toBe(2)
  expect(state.configForm.values.enabled).toBe(undefined)
  instance.$destroy()
})

test('JSON editor uses Element UI validation and releases Monaco resources in beforeDestroy', async () => {
  let text = '[]'
  let disposals = 0
  const disposable = () => ({ dispose: () => disposals++ })
  const model = {
    updateOptions() {},
    getValue: () => text,
    setValue: (value: string) => {
      text = value
    },
    ...disposable(),
  }
  const editor = {
    updateOptions() {},
    onDidChangeModelContent: disposable,
    onDidBlurEditorText: disposable,
    ...disposable(),
  }
  const monaco = {
    editor: { createModel: () => model, create: () => editor, onDidChangeMarkers: disposable },
  }
  const component = createLoader(
    { '@/utils/monaco': { loadMonaco: async () => monaco } },
    {
      document: { documentElement: { classList: { contains: () => false } } },
      MutationObserver: class {
        observe() {}
        disconnect() {
          disposals++
        }
      },
    }
  )('components/JsonEditor/index.vue')
  let validations = 0
  const parent = new Vue({
    provide: {
      elFormItem: {
        validateState: 'error',
        validate() {
          validations++
        },
      },
    },
  })
  const instance = new Vue({
    ...component,
    parent,
    propsData: { value: '[]', validate: JSON.parse },
  })
  instance.$refs.editorRef = {}
  await component.mounted.call(instance)
  expect(instance.editorReady).toBe(true)
  expect(Reflect.get(editor, '__ob__'), 'Monaco editor must not be deeply observed by Vue').toBe(
    undefined
  )
  const inputs: unknown[] = []
  instance.$on('input', (value: string) => inputs.push(value))
  instance.updateValue('[1]')
  await settle()
  expect(validations).toBe(1)
  expect(inputs).toStrictEqual(['[1]'])
  instance.$destroy()
  expect(disposals).toBe(6)
  parent.$destroy()
})

test('Business date input emits the Vue 2 v-model event with the selected wall time', () => {
  const component = createLoader()('components/BusinessDateTimePicker/index.vue')
  const instance = new Vue({
    ...component,
    propsData: { value: '2026-01-01 09:00:00', timezone: 'Asia/Shanghai' },
  })
  const values: unknown[] = []
  instance.$on('input', (value: unknown) => values.push(value))
  instance.timeInput = '10:30'
  expect(values).toStrictEqual(['2026-01-01 10:30:00'])
  instance.$destroy()
})

test('Native job form uses callback validation, submits typed fields and retains More menu dispatch', async () => {
  const payloads: Array<Record<string, unknown>> = []
  const notices: string[] = []
  const component = createLoader(
    {
      './detail': {},
      './runtime': {},
      '@/components/Crontab': {},
      '@/components/JsonEditor': {},
      '@/utils/permission': { checkPermi: () => true },
      '@/api/monitor/job': {
        listJob: async () => ({ rows: [], total: 0 }),
        addJob: async (payload: Record<string, unknown>) => {
          payloads.push(payload)
          return { msg: '配置已保存，等待同步', data: { syncStatus: 'pending' } }
        },
      },
    },
    { document: { hidden: false, removeEventListener() {} } }
  )('views/monitor/job/index.vue')
  const instance = new Vue({
    ...component,
    beforeCreate: [
      function (this: {
        $store: unknown
        $modal: { msg(message: string): void; msgSuccess(message: string): void }
      }) {
        this.$store = { state: { user: { appTimezone: 'Asia/Shanghai' } } }
        this.$modal = { msg: (message) => notices.push(message), msgSuccess: expect.unreachable }
      },
      ...(component.beforeCreate ? [component.beforeCreate] : []),
    ],
    methods: { ...component.methods, resetForm() {} },
  })
  instance.reset()
  expect(instance.form.status).toBe('1')
  instance.form.jobName = 'native form'
  instance.form.invokeTarget = 'module_task.scheduler_test.job'
  instance.form.cronExpression = '0 0 9 * * ?'
  instance.form.jobArgs = '["tenant,a", 3, true]'
  instance.form.jobKwargs = '{"enabled":false}'
  instance.unlimitedDelay = true
  let valid = false
  instance.$refs.form = {
    validate(callback: (valid: boolean) => void) {
      callback(valid)
    },
  }
  instance.submitForm()
  expect(payloads.length).toBe(0)
  valid = true
  instance.submitForm()
  instance.submitForm()
  await settle()
  expect(payloads.length).toBe(1)
  expect(normalize(payloads[0].jobArgs)).toStrictEqual(['tenant,a', 3, true])
  expect(normalize(payloads[0].jobKwargs)).toStrictEqual({ enabled: false })
  expect(payloads[0].misfireGraceTime).toBe(null)
  expect(payloads[0].timeZone).toBe('Asia/Shanghai')
  expect('misfirePolicy' in payloads[0]).toBe(false)
  expect(instance.submitting).toBe(false)
  expect(notices).toStrictEqual(['配置已保存，等待同步'])
  const commands: Array<[string, number]> = []
  instance.handleRun = (row: { jobId: number }) => commands.push(['run', row.jobId])
  instance.handleJobLog = (row: { jobId: number }) => commands.push(['log', row.jobId])
  instance.handleRuntime = (tab: string, row: { jobId: number }) => commands.push([tab, row.jobId])
  for (const command of ['handleRun', 'handleJobLog', 'handleExecutions', 'handleSync']) {
    instance.handleCommand(command, { jobId: 7 })
  }
  expect(commands).toStrictEqual([
    ['run', 7],
    ['log', 7],
    ['executions', 7],
    ['sync', 7],
  ])
  instance.$destroy()
})
