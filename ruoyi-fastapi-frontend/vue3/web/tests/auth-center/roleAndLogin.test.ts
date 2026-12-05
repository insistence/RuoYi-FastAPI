import { expect, test } from 'vitest'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { setImmediate } from 'node:timers/promises'
import { compileFunction } from 'node:vm'
import { reactive, ref } from 'vue'
import { componentSetup } from '../fixtures/componentSetup'

test('preserves role identifiers and login state in the authorization views', async () => {
  function loadView(
    view: string,
    bindings: Record<string, unknown>,
    exports: string[],
    functionsOnly = false
  ) {
    const source = readFileSync(new URL(`../../src/views/${view}.vue`, import.meta.url), 'utf8')
    const { statements, sourceOf } = componentSetup(source, view)
    const body = statements
      .filter((node) =>
        functionsOnly
          ? node.type === 'FunctionDeclaration' && exports.includes(node.id?.name ?? '')
          : node.type !== 'ImportDeclaration'
      )
      .map(sourceOf)
      .join('\n')
    return compileFunction(
      `${stripTypeScriptTypes(body)}\nreturn { ${exports.join(', ')} }`,
      Object.keys(bindings)
    )(...Object.values(bindings))
  }

  // Role IDs coming from the router must reach both lists and every mutation without rounding.
  {
    const roleId = '9007199254740993'
    const calls: Record<string, string> = {}
    const api = (name: string) => async (params: { roleId: string }) => {
      calls[name] = params.roleId
      return { rows: [], total: 0 }
    }
    const bindings = {
      ref,
      reactive,
      useDict: () => ({}),
      modal: { confirm: async () => {}, msgSuccess() {} },
      t: (key: string) => key,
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
    expect(calls).toStrictEqual({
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
        loginRef: ref({ validate: (callback: (valid: boolean) => void) => callback(true) }),
        loading: ref(false),
        loginForm,
        Cookies: {
          set: (key: string, value: string) => cookies.set(key, value),
          remove: (key: string) => cookies.delete(key),
        },
        encrypt: () => false,
        userStore: {
          async login(form: { username: string }) {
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
    expect(submittedUser).toBe('new-user')
    expect(loginForm.value.rememberMe).toBe(false)
    expect(cookies.size).toBe(0)
  }
})
