/**
 * 在 Node 测试中读取组件选项，以真实 Options API 方法执行回归断言。
 */
import { readFileSync } from 'node:fs'
import { babelParse, parse } from '@vue/compiler-sfc'
import * as vue from 'vue'

/**
 * 加载组件选项，导入依赖由调用方提供或由 Vue 运行时补齐。
 * @param {URL} file 组件文件地址
 * @param {Object} bindings 测试替换的网络与浏览器边界
 * @returns {Object} 组件选项
 */
export function readComponentOptions(file, bindings = {}) {
  const { descriptor } = parse(readFileSync(file, 'utf8'))
  const source = descriptor.script.content
  const statements = babelParse(source, { sourceType: 'module' }).program.body
  const dependencies = { ...vue, ...bindings, testImportMeta: { env: {} } }
  for (const statement of statements) {
    if (statement.type !== 'ImportDeclaration') continue
    for (const specifier of statement.specifiers) {
      const name = specifier.local.name
      if (name in dependencies) continue
      const importedName = specifier.imported?.name
      dependencies[name] = statement.source.value === 'vue' ? vue[importedName] : {}
    }
  }
  const code = statements
    .filter((statement) => statement.type !== 'ImportDeclaration')
    .map((statement) => {
      if (statement.type === 'ExportDefaultDeclaration') {
        return `return ${source.slice(statement.declaration.start, statement.declaration.end)}`
      }
      return source.slice(statement.start, statement.end)
    })
    .join('\n')
    .replace(/\bimport\.meta\b/g, 'testImportMeta')
  return new Function(...Object.keys(dependencies), code)(...Object.values(dependencies))
}

/**
 * 使用 Vue 响应式调度器运行组件选项，保留数据、计算属性、监听与清理钩子。
 * @param {Object} options 组件选项
 * @param {Object} props 响应式组件参数
 * @param {Object} initial 测试提供的路由、状态仓库等上下文
 * @returns {Object} 组件实例及卸载方法
 */
export function createOptionsInstance(options, props = vue.reactive({}), initial = {}) {
  const scope = vue.effectScope()
  const instance = vue.reactive({ $props: props, $refs: {}, $emit() {}, ...initial })
  for (const key of Object.keys(props)) {
    Object.defineProperty(instance, key, { configurable: true, get: () => props[key] })
  }
  for (const [name, method] of Object.entries(options.methods || {})) {
    instance[name] = method.bind(instance)
  }
  scope.run(() => {
    if (options.data) Object.assign(instance, options.data.call(instance))
    for (const [name, definition] of Object.entries(options.computed || {})) {
      instance[name] = vue.computed(
        typeof definition === 'function'
          ? definition.bind(instance)
          : { get: definition.get.bind(instance), set: definition.set?.bind(instance) }
      )
    }
    instance.$watch = (source, handler, config) =>
      vue.watch(source.bind(instance), handler.bind(instance), config)
    for (const [name, definition] of Object.entries(options.watch || {})) {
      const watchOptions = typeof definition === 'function' ? { handler: definition } : definition
      instance.$watch(() => instance[name], watchOptions.handler, watchOptions)
    }
    options.created?.call(instance)
  })
  return {
    instance,
    unmount() {
      options.beforeUnmount?.call(instance)
      scope.stop()
      options.unmounted?.call(instance)
    },
  }
}
