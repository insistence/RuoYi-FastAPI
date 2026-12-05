import { test } from 'vitest'
import { testMobileBehavior } from '../../../../ruoyi-fastapi-test/frontend/mobile-behavior.mts'
import { runUserInfoSessionTests } from '../../../../ruoyi-fastapi-test/frontend/logout-behavior.mts'

const root = new URL('../', import.meta.url)
testMobileBehavior(root, 'vue3', test)
runUserInfoSessionTests(root, 'vue3-mobile', test)
