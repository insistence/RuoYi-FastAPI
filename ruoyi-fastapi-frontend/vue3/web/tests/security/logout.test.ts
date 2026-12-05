import { test } from 'vitest'
import {
  runLogoutTests,
  runUserInfoSessionTests,
} from '../../../../../ruoyi-fastapi-test/frontend/logout-behavior.mts'

runLogoutTests(new URL('../../', import.meta.url), 'vue3', test)
runUserInfoSessionTests(new URL('../../', import.meta.url), 'vue3', test)
