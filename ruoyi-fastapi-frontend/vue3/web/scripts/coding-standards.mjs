/**
 * 格式化和检查 src 中的 Vue / JavaScript 源文件。
 * 使用语法树定位函数体与代码块；格式调整前后必须保持可执行语法树一致。
 */
import assert from 'node:assert/strict'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { babelParse, compileStyle, compileTemplate, parse } from 'vue/compiler-sfc'
import prettier from 'prettier'

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ignoredAstKeys = new Set([
  'start', 'end', 'loc', 'extra', 'leadingComments', 'trailingComments', 'innerComments',
  'comments', 'tokens', 'errors',
])
const optionContainers = new Set([
  'components', 'props', 'computed', 'watch', 'methods', 'provide', 'inject',
])
const propertyName = (node) => node?.key?.name ?? node?.key?.value
const isFunction = (node) => /^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression|ObjectMethod|ClassMethod|ClassPrivateMethod)$/.test(node?.type)
const getIndent = (text, offset) => text.slice(text.lastIndexOf('\n', offset - 1) + 1, offset).match(/^ */)[0]

/** 遍历 Babel 语法节点，跳过注释、位置和格式元数据。 */
export function walkAst(node, visit, parent = null, ancestors = [])
{
  if (!node || typeof node !== 'object') return
  if (Array.isArray(node))
  {
    for (const child of node) walkAst(child, visit, parent, ancestors)
    return
  }
  if (typeof node.type !== 'string') return
  visit(node, parent, ancestors)
  for (const [key, child] of Object.entries(node))
  {
    if (ignoredAstKeys.has(key)) continue
    walkAst(child, visit, node, [...ancestors, node])
  }
}

/** 移除位置和注释，供格式化前后的业务语法比较使用。 */
export function executableAst(source)
{
  const ast = babelParse(source, { sourceType: 'module' })
  return JSON.parse(JSON.stringify(ast.program, (key, value) =>
  {
    if (ignoredAstKeys.has(key)) return undefined
    return Array.isArray(value) ? value.filter((child) => child?.type !== 'EmptyStatement') : value
  }))
}

/** 按源位置逆序应用互不重叠的文本替换。 */
function replaceRanges(source, edits)
{
  const unique = [...new Map(edits.map((edit) => [`${edit.start}:${edit.end}`, edit])).values()]
  unique.sort((left, right) => right.start - left.start || right.end - left.end)
  let previous = source.length + 1
  for (const edit of unique)
  {
    assert.ok(edit.end <= previous, `重叠的格式编辑：${edit.start}:${edit.end}`)
    source = source.slice(0, edit.start) + edit.text + source.slice(edit.end)
    previous = edit.start
  }
  return source
}

/** 取得组件默认导出的选项对象。 */
function componentOptions(ast)
{
  return ast.program.body.find((node) => node.type === 'ExportDefaultDeclaration')?.declaration
}

/** 组件容器始终展开，避免短对象被默认格式化器折叠成一行。 */
function expandOptionContainers(source)
{
  const ast = babelParse(source, { sourceType: 'module' })
  const options = componentOptions(ast)
  if (options?.type !== 'ObjectExpression') return source
  const nodes = [options, ...options.properties
    .filter((node) => optionContainers.has(propertyName(node)) && node.value?.type === 'ObjectExpression')
    .map((node) => node.value)]
  const props = options.properties.find((node) => propertyName(node) === 'props')?.value
  for (const prop of props?.properties || [])
  {
    if (prop.value?.type !== 'ObjectExpression') continue
    let containsFunctionBody = false
    walkAst(prop.value, (node) =>
    {
      if (isFunction(node) && node.body.type === 'BlockStatement') containsFunctionBody = true
    })
    if (containsFunctionBody) nodes.push(prop.value)
  }
  const edits = []
  for (const node of nodes)
  {
    if (!node.properties.length || source.slice(node.start, node.end).includes('\n')) continue
    edits.push({ start: node.start + 1, end: node.start + 1, text: '\n' })
  }
  return replaceRanges(source, edits)
}

/** prop 默认值函数的说明放在 prop 上方，避免紧凑定义挤入 JSDoc。 */
function relocatePropComments(source)
{
  const ast = babelParse(source, { sourceType: 'module' })
  const props = componentOptions(ast)?.properties?.find((node) => propertyName(node) === 'props')?.value
  const edits = []
  for (const prop of props?.properties || [])
  {
    const comments = (ast.comments || []).filter((comment) =>
      comment.type === 'CommentBlock' && comment.value.startsWith('*') && comment.start > prop.start && comment.end < prop.end
    )
    if (!comments.length) continue
    const indent = getIndent(source, prop.start)
    const docs = comments.map((comment) =>
    {
      const lines = comment.value.replace(/^\*/, '').split('\n')
        .map((line) => line.replace(/^\s*\*?\s?/, '').trim()).filter(Boolean)
      const compact = lines.join(' ').replace(/\*\s*/g, '')
      const description = compact.match(/^([^@]*)/)?.[1]?.trim() || `说明 ${propertyName(prop)}`
      const tags = [...compact.matchAll(/@(param|returns?|throws)\s+([^@]+)/g)].map((match) => `@${match[1]} ${match[2].trim()}`)
      return `/**\n${indent} * ${description}\n${tags.map((line) => `${indent} * ${line}\n`).join('')}${indent} */`
    })
    for (const comment of comments) edits.push({ start: comment.start, end: comment.end, text: '' })
    const linePrefix = source.slice(source.lastIndexOf('\n', prop.start - 1) + 1, prop.start)
    edits.push({ start: prop.start, end: prop.start, text: `${linePrefix.trim() ? `\n${indent}` : ''}${docs.join(`\n${indent}`)}\n${indent}` })
  }
  return replaceRanges(source, edits)
}

/** 将单个 prop 的简单对象定义保持在同一行，含函数体的定义保留展开。 */
function compactPropDefinitions(source)
{
  const ast = babelParse(source, { sourceType: 'module' })
  const props = componentOptions(ast)?.properties?.find((node) => propertyName(node) === 'props')?.value
  if (props?.type !== 'ObjectExpression') return source
  const edits = []
  for (const prop of props.properties)
  {
    if (prop.value?.type !== 'ObjectExpression') continue
    let containsBlockFunction = false
    walkAst(prop.value, (node) =>
    {
      if (isFunction(node) && node.body.type === 'BlockStatement') containsBlockFunction = true
    })
    if (containsBlockFunction) continue
    const value = source.slice(prop.value.start, prop.value.end).replace(/\s*\n\s*/g, ' ')
    edits.push({ start: prop.value.start, end: prop.value.end, text: value.replace(/,\s*}$/, ' }') })
  }
  return replaceRanges(source, edits)
}

/** 函数、已有控制语句代码块、类和组件选项容器使用独立行大括号。 */
function allmanBraces(source)
{
  const ast = babelParse(source, { sourceType: 'module', tokens: true })
  const edits = []
  const blocks = new Map()
  const containers = new Map()
  walkAst(ast, (node, parent, ancestors) =>
  {
    if (node.type === 'BlockStatement' || node.type === 'ClassBody') blocks.set(node.start, node)
    if (node.type === 'SwitchStatement')
    {
      const open = ast.tokens.find((token) => token.start >= node.discriminant.end && token.type.label === '{')
      blocks.set(open.start, { ...node, start: open.start })
    }
    if (node.type === 'ObjectExpression')
    {
      if (parent?.type === 'ExportDefaultDeclaration') containers.set(node.start, node)
      const name = propertyName(parent)
      const options = ancestors.find((ancestor) => ancestor.type === 'ExportDefaultDeclaration')?.declaration
      if (optionContainers.has(name) && options?.properties?.includes(parent)) containers.set(node.start, node)
      if (parent?.type === 'ObjectProperty' && ancestors.some((ancestor) => ancestor.type === 'ObjectProperty' && ['computed', 'watch'].includes(propertyName(ancestor))))
      {
        containers.set(node.start, node)
      }
    }
    if (node.type === 'CatchClause')
    {
      const before = source.slice(0, node.start).match(/[^\S\n]*$/)[0]
      if (!source.slice(0, node.start - before.length).endsWith('\n'))
      {
        edits.push({ start: node.start - before.length, end: node.start, text: `\n${getIndent(source, node.start)}` })
      }
    }
    if (node.type === 'IfStatement' && node.alternate)
    {
      const token = ast.tokens.find((token) => token.start >= node.consequent.end && token.end <= node.alternate.start && token.type.label === 'else')
      if (token)
      {
        const before = source.slice(0, token.start).match(/[^\S\n]*$/)[0]
        if (!source.slice(0, token.start - before.length).endsWith('\n'))
        {
          edits.push({ start: token.start - before.length, end: token.start, text: `\n${getIndent(source, node.start)}` })
        }
      }
    }
    if (node.type === 'TryStatement' && node.finalizer)
    {
      const from = node.handler?.end ?? node.block.end
      const token = ast.tokens.find((token) => token.start >= from && token.end <= node.finalizer.start && token.type.label === 'finally')
      if (token)
      {
        const before = source.slice(0, token.start).match(/[^\S\n]*$/)[0]
        if (!source.slice(0, token.start - before.length).endsWith('\n'))
        {
          edits.push({ start: token.start - before.length, end: token.start, text: `\n${getIndent(source, node.start)}` })
        }
      }
    }
  })
  for (const node of [...blocks.values(), ...containers.values()])
  {
    const indent = getIndent(source, node.start)
    const before = source.slice(0, node.start).match(/[^\S\n]*$/)[0]
    if (!source.slice(0, node.start - before.length).endsWith('\n'))
    {
      edits.push({ start: node.start - before.length, end: node.start, text: `\n${indent}` })
    }
    if (containers.has(node.start)) continue
    const after = source.slice(node.start + 1, node.end - 1)
    if (!after.includes('\n'))
    {
      const body = after.trim()
      edits.push({ start: node.start + 1, end: node.end - 1, text: body ? `\n${indent}  ${body}\n${indent}` : `\n${indent}` })
    }
  }
  return replaceRanges(source, edits)
}

/** 格式化脚本；断言业务语法树完全一致，防止自动分号插入等语义变化。 */
export async function formatScript(source, vue = false)
{
  const before = executableAst(source)
  let result = await prettier.format(expandOptionContainers(vue ? relocatePropComments(source) : source), {
    parser: 'babel', printWidth: 100, tabWidth: 2, useTabs: false, semi: false,
    singleQuote: true, trailingComma: 'es5', arrowParens: 'always', endOfLine: 'lf',
  })
  if (vue) result = compactPropDefinitions(result)
  result = allmanBraces(result)
  assert.deepEqual(executableAst(result), before, '脚本格式化改变了业务语法树')
  return result
}

const propertyOrder = [
  'position', 'display', 'float', 'left', 'right', 'top', 'bottom', 'overflow', 'clear', 'z-index',
  'width', 'height', 'padding', 'border', 'margin', 'background', 'font-family', 'font-size',
  'font-style', 'font-weight', 'font-variant', 'color', 'letter-spacing', 'text-align',
  'vertical-align', 'text-wrap', 'text-transform', 'text-indent', 'text-decoration', 'word-spacing',
  'white-space', 'text-overflow', 'content', 'box-shadow', 'border-radius', 'transform',
]

/** 计算声明的排版顺序，保留未列出属性的原有相对顺序。 */
function propertyRank(property)
{
  const plain = property.replace(/^-(webkit|moz|ms|o)-/, '')
  const dimension = plain.replace(/^(min|max)-/, '')
  const direct = propertyOrder.indexOf(plain)
  if (direct >= 0) return direct
  if (['width', 'height'].includes(dimension)) return propertyOrder.indexOf(dimension) + 0.1
  const family = propertyOrder.find((name) => plain.startsWith(`${name}-`))
  return family ? propertyOrder.indexOf(family) + 0.2 : propertyOrder.length
}

/** 检测 CSS 简写、逻辑属性、兼容前缀及同名声明之间的覆盖关系。 */
function declarationFamily(property)
{
  const plain = property.replace(/^-(webkit|moz|ms|o)-/, '')
  if (plain.startsWith('--')) return plain
  if (plain.startsWith('border-') && plain.includes('radius')) return 'border-radius'
  if (plain === 'line-height' || plain.startsWith('font')) return 'font'
  if (/^(inset|top|bottom|left|right)(-|$)/.test(plain)) return 'inset'
  return plain.split('-')[0]
}

/** 稳定拓扑排序：优先规范属性顺序，同时保持相互覆盖声明的先后关系。 */
function sortDeclarations(declarations)
{
  const remaining = new Set(declarations.map((_, index) => index))
  const result = []
  while (remaining.size)
  {
    const available = [...remaining].filter((index) => ![...remaining].some((earlier) =>
      earlier < index && (
        declarations[earlier].prop === 'all' || declarations[index].prop === 'all' ||
        declarationFamily(declarations[earlier].prop) === declarationFamily(declarations[index].prop)
      )
    ))
    available.sort((left, right) => propertyRank(declarations[left].prop) - propertyRank(declarations[right].prop) || left - right)
    const index = available[0]
    result.push(declarations[index])
    remaining.delete(index)
  }
  return result
}

/** 使用 Vue 自身的 PostCSS 解析器读取原始样式，保留 v-bind 等原始值。 */
function parseStyle(source)
{
  let captured
  const result = compileStyle({
    source, id: 'data-v-standards-parser', scoped: false,
    postcssPlugins: [{ postcssPlugin: 'capture-original-style', Once(root) { captured = root.clone() } }],
  })
  if (result.errors.length) throw result.errors[0]
  return captured
}

/** 规则单行，无注释和选择器间空行；嵌套媒体查询保持可读层次。 */
function printStyle(node, level = 0)
{
  if (node.type === 'comment') return ''
  const indent = '  '.repeat(level)
  if (node.type === 'decl') return `${node.prop}: ${node.value}${node.important ? ' !important' : ''};`
  if (node.type === 'rule') return `${indent}${node.selector} { ${node.nodes.map((child) => printStyle(child)).filter(Boolean).join(' ')} }`
  if (node.type === 'atrule')
  {
    const heading = `${indent}@${node.name}${node.params ? ` ${node.params}` : ''}`
    return node.nodes ? `${heading} {\n${node.nodes.map((child) => printStyle(child, level + 1)).filter(Boolean).join('\n')}\n${indent}}` : `${heading};`
  }
  return node.nodes.map((child) => printStyle(child, level)).filter(Boolean).join('\n')
}

/** 样式排序只改变互不覆盖的声明位置，保留选择器和所有声明值。 */
export function formatStyle(source)
{
  const root = parseStyle(source)
  root.walkRules((rule) =>
  {
    if (!rule.nodes.every((node) => node.type === 'decl' || node.type === 'comment')) return
    const declarations = rule.nodes.filter((node) => node.type === 'decl')
    rule.removeAll()
    rule.append(sortDeclarations(declarations))
  })
  root.walkComments((comment) => comment.remove())
  return printStyle(root)
}

/** 样式快照保留规则顺序、选择器、声明值及所有相互覆盖声明的先后关系。 */
export function styleSemantics(source)
{
  const root = parseStyle(source)
  const rules = []
  root.walk((node) =>
  {
    if (node.type === 'atrule') rules.push(['at', node.name, node.params])
    if (node.type !== 'rule') return
    const declarations = (node.nodes || []).filter((child) => child.type === 'decl')
    const sorted = declarations.map((child) => [child.prop, child.value, !!child.important]).sort((left, right) => JSON.stringify(left).localeCompare(JSON.stringify(right)))
    const overlapping = []
    for (let index = 0; index < declarations.length; index++)
    {
      for (let next = index + 1; next < declarations.length; next++)
      {
        const left = declarations[index], right = declarations[next]
        if (left.prop === 'all' || right.prop === 'all' || declarationFamily(left.prop) === declarationFamily(right.prop))
        {
          overlapping.push([[left.prop, left.value, !!left.important], [right.prop, right.value, !!right.important]])
        }
      }
    }
    overlapping.sort((left, right) => JSON.stringify(left).localeCompare(JSON.stringify(right)))
    rules.push(['rule', node.selector, sorted, overlapping])
  })
  return rules
}

/** 为长模板的主要功能区补充注释，保持原有标签、属性和表达式不变。 */
function groupTemplate(source)
{
  if (source.split('\n').length < 80) return source
  const wrapped = parse(`<template>${source}</template>`).descriptor.template.ast
  const edits = []
  const names = {
    'el-form': '表单与查询条件', 'el-table': '列表与表格数据', 'el-row': '布局与操作区域',
    'el-dialog': '弹窗与表单操作', 'el-drawer': '抽屉详情与操作', 'el-upload': '文件上传',
    'el-tabs': '分页签内容', 'el-menu': '菜单导航', 'pagination': '列表分页',
  }
  const classHeadings = {
    'pageHeaderContent': '用户概览与统计', 'content': '页面主要内容', 'projectList': '项目列表',
    'activeCard': '动态记录', 'members': '团队成员', 'file-stat-grid': '文件统计指标',
    'scope-selection': '申请权限选择', 'scope-group': '权限分组', 'remember-card': '记住授权选择',
    'actions': '页面操作按钮', 'right-menu': '右侧工具与用户菜单', 'avatar-container': '用户操作菜单',
  }
  const tagHeadings = {
    'hamburger': '侧边栏折叠入口', 'breadcrumb': '面包屑导航', 'top-nav': '顶部菜单导航',
    'top-bar': '顶部导航栏', 'a-card': '内容卡片', 'a-row': '页面布局',
  }
  const visit = (node, depth = 0) =>
  {
    if (node.type !== 1 && !node.children) return
    const children = node.children || []
    for (let index = 0; index < children.length; index++)
    {
      const child = children[index]
      if (child.type !== 1) continue
      const start = child.loc.start.offset - 10
      const preceding = children[index - 1]
      const conditionalBranch = child.props.some((prop) => prop.type === 7 && ['else', 'else-if'].includes(prop.name))
      const slotTemplate = child.tag === 'template' && child.props.some((prop) => prop.type === 7 && prop.name === 'slot')
      const label = child.props.find((prop) => prop.type === 6 && ['title', 'label'].includes(prop.name))?.value?.content
      const classNames = child.props.find((prop) => prop.type === 6 && prop.name === 'class')?.value?.content.split(/\s+/) || []
      const classHeading = classNames.map((name) => classHeadings[name]).find(Boolean)
      const heading = names[child.tag] || classHeading || (depth <= 1 ? tagHeadings[child.tag] : null) || (depth <= 1 && !slotTemplate ? label : null)
      if (heading && !conditionalBranch && preceding?.type !== 3 && depth < 4)
      {
        edits.push({ start, end: start, text: `<!-- ${label || heading} -->\n${getIndent(source, start)}` })
      }
      visit(child, depth + 1)
    }
  }
  visit(wrapped, -1)
  if (!edits.length && !source.includes('<!--'))
  {
    const first = wrapped.children.find((node) => node.type === 1)
    if (first)
    {
      const start = first.loc.start.offset - 10
      edits.push({ start, end: start, text: `<!-- 页面内容 -->\n${getIndent(source, start)}` })
    }
  }
  return replaceRanges(source, edits)
}

/** 编译模板后比较可执行代码，忽略新增功能分组注释。 */
export function templateSemantics(source)
{
  const result = compileTemplate({ source, filename: 'standards.vue', id: 'standards', compilerOptions: { comments: false } })
  if (result.errors.length) throw result.errors[0]
  return executableAst(result.code)
}

/** 格式化 Vue 文件并验证脚本、模板和样式语义。 */
export async function formatVue(source, file)
{
  const { descriptor, errors } = parse(source, { filename: file })
  if (errors.length) throw errors[0]
  assert.ok(!descriptor.scriptSetup, `${file} 必须采用 Options API`)
  const script = await formatScript(descriptor.script.content, true)
  const template = groupTemplate(descriptor.template.content)
  assert.deepEqual(templateSemantics(template), templateSemantics(descriptor.template.content), `${file} 模板逻辑变化`)
  const styles = descriptor.styles.map((style) =>
  {
    assert.ok(style.scoped && style.lang === 'scss', `${file} 样式必须为 scoped SCSS`)
    const formatted = formatStyle(style.content)
    assert.deepEqual(styleSemantics(formatted), styleSemantics(style.content), `${file} 样式覆盖关系变化`)
    return formatted
  })
  const style = styles.filter(Boolean).join('\n')
  return `<style lang="scss" scoped>\n${style ? `${style}\n` : ''}</style>\n\n<template>${template}</template>\n\n<script>\n${script}</script>\n`
}

/** 收集源目录内所有 Vue / JavaScript 文件。 */
export async function collectSourceFiles(directory = join(projectRoot, 'src'))
{
  const files = []
  for (const entry of await readdir(directory, { withFileTypes: true }))
  {
    const file = join(directory, entry.name)
    if (entry.isDirectory()) files.push(...await collectSourceFiles(file))
    else if (/\.(vue|js)$/.test(file)) files.push(file)
  }
  return files.sort()
}

/** CLI 默认只检查，--write 才写入格式变化。 */
async function main()
{
  const write = process.argv.includes('--write')
  const files = await collectSourceFiles()
  const changed = []
  for (const file of files)
  {
    const source = await readFile(file, 'utf8')
    const result = file.endsWith('.vue') ? await formatVue(source, file) : await formatScript(source)
    if (result === source) continue
    changed.push(relative(projectRoot, file))
    if (write) await writeFile(file, result)
  }
  console.log(`编码规范${write ? '整理' : '检查'}：${files.length} 个文件，${changed.length} 个${write ? '已更新' : '待整理'}。`)
  if (!write && changed.length)
  {
    console.log(changed.join('\n'))
    process.exitCode = 1
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
{
  main().catch((error) =>
  {
    console.error(error)
    process.exitCode = 1
  })
}
