const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { createRequire } = require('node:module')
const ts = require('typescript')
const compiler = require('vue/compiler-sfc')

// 编译真实 Vue 2.7 组件，只隔离 API 和浏览器资源。
function createLoader(mocks: Record<string, unknown> = {}, globals: Record<string, unknown> = {}) {
  const locale = require('../i18n/test-runtime.ts')
  mocks = { '@/i18n': locale, '@/i18n/adapter': locale, ...mocks }
  const cache = new Map()
  function loadModule(filename: string) {
    filename = path.resolve(filename)
    if (!path.extname(filename)) {
      filename =
        ['.ts', '.js', '.vue', '/index.ts', '/index.js', '/index.vue']
          .map((suffix) => filename + suffix)
          .find(fs.existsSync) ?? filename
    }
    if (filename.endsWith('.json')) return JSON.parse(fs.readFileSync(filename, 'utf8'))
    if (cache.has(filename)) return cache.get(filename).exports
    let source = fs.readFileSync(filename, 'utf8')
    if (filename.endsWith('.vue')) {
      const descriptor = compiler.parse({ source, filename })
      source = descriptor.scriptSetup
        ? compiler.compileScript(descriptor, { id: filename }).content
        : descriptor.script.content
    }
    const code = ts.transpileModule(source, {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS,
        esModuleInterop: true,
      },
    }).outputText
    const module = { exports: {} }
    cache.set(filename, module)
    const nativeRequire = createRequire(filename)
    const requireModule = (specifier: string) => {
      if (Object.prototype.hasOwnProperty.call(mocks, specifier)) return mocks[specifier]
      if (specifier.startsWith('@/'))
        return loadModule(path.resolve(__dirname, '../../src', specifier.slice(2)))
      if (specifier.startsWith('.'))
        return loadModule(path.resolve(path.dirname(filename), specifier))
      return nativeRequire(specifier)
    }
    const execute = vm.compileFunction(
      code,
      ['module', 'exports', 'require', ...Object.keys(globals)],
      { filename }
    )
    execute(module, module.exports, requireModule, ...Object.values(globals))
    return module.exports
  }
  return loadModule
}

module.exports = { createLoader, loadModule: createLoader() }
