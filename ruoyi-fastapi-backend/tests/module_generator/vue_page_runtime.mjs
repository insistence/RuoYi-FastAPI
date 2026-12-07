import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire, stripTypeScriptTypes } from 'node:module'
import { resolve } from 'node:path'
import { runInNewContext } from 'node:vm'

const pages = JSON.parse(readFileSync(0, 'utf8'))
const vue3 = process.argv[2] === 'vue3'
const vue = createRequire(resolve('package.json'))('vue')
const tick = () => new Promise((done) => setImmediate(done))
const noop = () => {}
const modal = { msgSuccess: noop, msgError: assert.fail }
const lists = []
const details = []
const writes = []
const downloads = []
const formRef = { validate: (callback) => callback(true), resetFields: noop }

function pending(queue) {
  const request = Promise.withResolvers()
  queue.push(request)
  return request.promise
}

function load(page, bindings) {
  const script = page.match(/<script\b[^>]*>([\s\S]+?)<\/script>/)[1]
    .replace(/^import .+$/gm, '')
    .replace('export default defineComponent(', 'const component = defineComponent(')
  const context = {
    ...vue,
    onMounted: noop,
    watch: noop,
    defineExpose: noop,
    useLocaleForm: noop,
    useDict: () => ({}),
    useTemplateRef: () => vue.shallowRef(formRef),
    t: (key) => key,
    getDisplayTimezone: () => 'UTC',
    formatBusinessTime: String,
    getTimeFieldsTimezone: () => 'UTC',
    prepareTimeFields: (data) => ({ ...data }),
    serializeTimeFieldsForSubmit: async (data) => ({ ...data }),
    handleTree: (rows) => rows,
    BusinessDateTimePicker: {},
    ItemViewDrawer: {},
    Treeselect: {},
    listItem: () => pending(lists),
    download: (...args) => downloads.push(args),
    getItem: () => pending(details),
    addItem: async (record) => writes.push(['add', record]),
    updateItem: async (record) => writes.push(['update', record]),
    modal,
  }
  const result = runInNewContext(
    stripTypeScriptTypes(script) + (vue3 ? '\n;({' + bindings + '})' : '\n;component'),
    context
  )
  if (vue3) return vue.proxyRefs(result)
  return Object.assign(result.data(), result.methods, {
    handleTree: context.handleTree,
    download: context.download,
    $modal: modal,
    $refs: { form: formRef },
    resetForm: noop,
  })
}

const page = load(pages.crud, 'getList, loading, itemList, total, form, handleAdd, renderField, submitForm')
const first = page.getList()
const second = page.getList()
await tick()
lists[1].resolve({ rows: [{ itemId: 'latest' }], total: 1 })
await second
lists[0].resolve({ rows: [], total: 0 })
await first
assert.equal(page.itemList[0].itemId, 'latest')
assert.equal(page.total, 1)
const failing = page.getList()
await tick()
lists.at(-1).reject(new Error('offline'))
await assert.rejects(failing, /offline/)
assert.equal(page.loading, false)

page.handleAdd()
page.form.itemId = 'manual-id'
assert.equal(page.renderField(true, false), true)
page.submitForm()
await tick()
assert.equal(writes.at(-1)[0], 'add')
assert.equal(writes.at(-1)[1].itemId, 'manual-id')

const tree = load(pages.tree, 'handleUpdate, handleAdd, form, itemOptions, renderField, queryParams, daterangeBirthday, handleExport')
tree.queryParams.itemName = 'selected'
tree.daterangeBirthday = ['2026-01-01', '2026-03-31']
await tree.handleExport()
const [url, filters, filename] = downloads.at(-1)
assert.equal(url, 'test/item/export')
assert.equal(filters.itemName, 'selected')
assert.equal(filters.beginBirthday, '2026-01-01')
assert.equal(filters.endBirthday, '2026-03-31')
assert.match(filename, /\.xlsx$/)
const editing = tree.handleUpdate({ itemId: 'branch' })
lists.at(-1).resolve({ data: [
  { itemId: 'top', children: [{ itemId: 'branch', children: [{ itemId: 'descendant' }] }, { itemId: 'sibling' }] },
] })
details.at(-1).resolve({ data: { itemId: 'branch', parentId: 'top' } })
await editing
assert.equal(tree.renderField(true, false), false)
assert.equal(tree.itemOptions[0].itemId, '0')
assert.deepEqual(Array.from(tree.itemOptions[0].children[0].children, (row) => row.itemId), ['sibling'])
const adding = tree.handleAdd()
lists.at(-1).resolve({ data: [] })
await adding
assert.equal(tree.form.parentId, '0')

const sub = load(pages.sub, 'handleUpdate, handleAddTimeDetail, timedetailList, existingRows, submitForm')
const editSub = sub.handleUpdate({ itemId: 'main' })
details.at(-1).resolve({ data: {
  itemId: 'main', timedetailList: [{ detailId: 'original', readOnly: 'preserved' }],
} })
await editSub
assert.ok(sub.existingRows.has(sub.timedetailList[0]))
sub.handleAddTimeDetail()
sub.timedetailList[1].detailId = 'child-key'
assert.ok(!sub.existingRows.has(sub.timedetailList[1]))
sub.submitForm()
await tick()
const [method, payload] = writes.at(-1)
assert.equal(method, 'update')
assert.equal(payload.timedetailList[0].readOnly, 'preserved')
assert.equal(payload.timedetailList[1].detailId, 'child-key')

const drawer = load(pages.drawer, 'open, info, loading, handleClose')
const old = drawer.open('old')
const newer = drawer.open('new')
details.at(-1).resolve({ data: { itemId: 'new' } })
await newer
details.at(-2).resolve({ data: { itemId: 'old' } })
await old
assert.equal(drawer.info.itemId, 'new')
const closing = drawer.open('closing')
drawer.handleClose(noop)
details.at(-1).resolve({ data: { itemId: 'closing' } })
await closing
assert.equal(drawer.info.itemId, undefined)
assert.equal(drawer.loading, false)
