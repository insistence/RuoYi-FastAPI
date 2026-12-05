import { createRequire } from 'node:module'
import { expect, test } from 'vitest'
const require = createRequire(import.meta.url)
const { readdirSync, readFileSync } = require('node:fs')
const { join, resolve } = require('node:path')
const { stripTypeScriptTypes } = require('node:module')
const compiler = require('vue/compiler-sfc')
const { transformSync } = require('@babel/core')
const transformModules = require('@babel/plugin-transform-modules-commonjs')

const frontend = resolve(import.meta.dirname, '../..')
const components = join(frontend, 'src/views/system/plugin/components')
const files = [
  join(frontend, 'src/components/PluginFrame/index.vue'),
  join(frontend, 'src/views/system/plugin/index.vue'),
  ...readdirSync(components)
    .filter((name: string) => name.endsWith('.vue'))
    .map((name: string) => join(components, name)),
]

// 同时编译真实 Vue 2 模板、setup 脚本和 scoped 样式，避免仅通过脚本逻辑测试。
test('compiles plugin components with the Vue 2 compiler', () => {
  for (const filename of files) {
    const source = readFileSync(filename, 'utf8')
    const descriptor = compiler.parse({ source, filename })
    const script = compiler.compileScript(descriptor, { id: filename })
    const template = compiler.compileTemplate({
      source: descriptor.template.content,
      filename,
      compilerOptions: { bindingMetadata: script.bindings },
    })
    expect(template.errors, `${filename}: template must compile with Vue 2`).toStrictEqual([])
    expect(template.code.includes('render'), `${filename}: render function must exist`).toBeTruthy()
    expect(() =>
      transformSync(stripTypeScriptTypes(script.content), {
        filename,
        configFile: false,
        babelrc: false,
        plugins: [transformModules],
      })
    ).not.toThrow()
    for (const style of descriptor.styles) {
      const result = compiler.compileStyle({
        source: style.content,
        filename,
        id: 'data-v-plugin',
        scoped: style.scoped,
      })
      expect(result.errors, `${filename}: styles must compile with Vue 2`).toStrictEqual([])
    }
    expect(source).not.toMatch(
      /from ['"](?:element-plus|@vue\/compiler-sfc)['"]|VITE_APP_PLUGIN_BASE/
    )
  }
})
