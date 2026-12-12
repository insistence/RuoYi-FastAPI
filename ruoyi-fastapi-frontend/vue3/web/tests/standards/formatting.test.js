import assert from 'node:assert/strict'
import {
  executableAst,
  formatScript,
  formatStyle,
  formatVue,
  styleSemantics,
  templateSemantics,
} from '../../scripts/coding-standards.mjs'

// return 与对象不能拆开，否则自动分号插入会改变返回值。
const script = `export async function load(query) {
  const callback = (value) => { return { value } }
  try { if (query) { return callback(query) } else { return { empty: true } } }
  catch (error) { throw error } finally { cleanup() }
}
const literal = () => ({ count: 1 })
const noResult = () => {}
const template = '\\n literal text'
`
const formatted = await formatScript(script)
assert.deepEqual(executableAst(formatted), executableAst(script))
assert.match(formatted, /function load\(query\)\n\{/)
assert.match(formatted, /\(value\) =>\n  \{/)
assert.match(formatted, /return \{ value \}/)
assert.match(formatted, /finally\n  \{/)
assert.equal(await formatScript(formatted), formatted, '重复格式化必须保持稳定')

// 不能移动相互覆盖的简写与长写，也不能改动兼容前缀或重复声明的顺序。
const css = `.card { color: red; border-radius: 8px; background: white; width: 100%; }
.fallback { display: -webkit-box; display: flex; margin-left: 3px; margin: 0; border-top-color: red; border: 0; font-size: 12px; font: inherit; }
.logical { inset-inline: 0; left: 8px; all: unset; width: 40px; }
@media (max-width: 600px) { .card { color: v-bind(theme); width: 80%; } }
`
const formattedCss = formatStyle(css)
assert.deepEqual(styleSemantics(formattedCss), styleSemantics(css))
assert.match(formattedCss, /width: 100%; background: white; color: red; border-radius: 8px;/)
assert.match(formattedCss, /margin-left: 3px; margin: 0;/)
assert.equal(formatStyle(formattedCss), formattedCss)

// props 对象保持紧凑，props 内的函数体仍必须换行；模板注释不能改变分支。
const vue = `<style lang="scss" scoped>
.panel { color: red; display: flex; }
</style>
<template>
<section><div v-if="open">打开</div><div v-else>关闭</div></section>
</template>
<script>
/** 组件测试 */
export default { props: { title: { type: String, default: '' }, check: { type: Function, default: () => {} } }, data() { return { open: false } }, methods: { click() { this.open = true } } }
</script>
`
const formattedVue = await formatVue(vue, 'formatting-test.vue')
assert.match(formattedVue, /export default\n\{/)
assert.match(formattedVue, /methods:\n  \{/)
assert.match(formattedVue, /title: \{ type: String, default: '' \}/)
assert.match(formattedVue, /default: \(\) =>\n/)
assert.equal(await formatVue(formattedVue, 'formatting-test.vue'), formattedVue)
assert.deepEqual(templateSemantics('<!-- 查询区 --><p>内容</p>'), templateSemantics('<p>内容</p>'))
