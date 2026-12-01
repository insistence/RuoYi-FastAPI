import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { setImmediate } from 'node:timers/promises'
import { compileFunction } from 'node:vm'
import { reactive, ref } from 'vue'
import { compileScript, parse } from 'vue/compiler-sfc'

function loadView(view, bindings, exports, functionsOnly = false) {
  const source = readFileSync(new URL(`../../src/views/${view}.vue`, import.meta.url), 'utf8')
  const { descriptor } = parse(source)
  const { scriptSetupAst } = compileScript(descriptor, { id: view })
  const body = scriptSetupAst
    .filter((node) =>
      functionsOnly
        ? node.type === 'FunctionDeclaration' && exports.includes(node.id.name)
        : node.type !== 'ImportDeclaration'
    )
    .map((node) => descriptor.scriptSetup.content.slice(node.start, node.end))
    .join('\n')
  return compileFunction(
    `${stripTypeScriptTypes(body)}\nreturn { ${exports.join(', ')} }`,
    Object.keys(bindings)
  )(...Object.values(bindings))
}

// Role IDs coming from the router must reach both lists and every mutation without rounding.
{
  const roleId = '9007199254740993'
  const calls = {}
  const api = (name) => async (params) => {
    calls[name] = params.roleId
    return { rows: [], total: 0 }
  }
  const bindings = {
    ref,
    reactive,
    useDict: () => ({}),
    modal: { confirm: async () => {}, msgSuccess() {} },
    t: (key) => key,
  }
  const page = loadView(
    'system/role/authUser',
    {
      ...bindings,
      useRoute: () => ({ params: { roleId } }),
      allocatedUserList: api('allocated'),
      authUserCancel: api('cancel'),
      authUserCancelAll: api('cancelAll'),
    },
    ['queryParams', 'handleSelectionChange', 'cancelAuthUser', 'cancelAuthUserAll']
  )
  const dialog = loadView(
    'system/role/selectUser',
    {
      ...bindings,
      defineProps: () => ({ roleId: page.queryParams.roleId }),
      defineExpose() {},
      defineEmits: () => () => {},
      unallocatedUserList: api('unallocated'),
      authUserSelectAll: api('grant'),
    },
    ['show', 'handleSelectionChange', 'handleSelectUser']
  )
  const user = { userId: 7 }
  dialog.show()
  dialog.handleSelectionChange([user])
  dialog.handleSelectUser()
  page.cancelAuthUser(user)
  page.handleSelectionChange([user])
  page.cancelAuthUserAll()
  await setImmediate()
  assert.deepEqual(calls, {
    allocated: roleId,
    unallocated: roleId,
    grant: roleId,
    cancel: roleId,
    cancelAll: roleId,
  })
}

// Switching accounts with an unencryptable password still logs in and clears prior credentials.
{
  const cookies = new Map([
    ['username', 'old-user'],
    ['password', 'old-ciphertext'],
    ['rememberMe', 'true'],
  ])
  const loginForm = ref({ username: 'new-user', password: 'new-password', rememberMe: true })
  let submittedUser
  const { handleLogin } = loadView(
    'login',
    {
      loginRef: ref({ validate: (callback) => callback(true) }),
      loading: ref(false),
      loginForm,
      Cookies: {
        set: (key, value) => cookies.set(key, value),
        remove: (key) => cookies.delete(key),
      },
      encrypt: () => false,
      userStore: {
        async login(form) {
          submittedUser = form.username
        },
      },
      route: { query: {} },
      redirect: ref(''),
      router: { push() {} },
    },
    ['handleLogin'],
    true
  )
  handleLogin()
  assert.equal(submittedUser, 'new-user')
  assert.equal(loginForm.value.rememberMe, false)
  assert.equal(cookies.size, 0)
}
