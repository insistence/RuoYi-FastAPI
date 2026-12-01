import { testMobileBehavior } from '../../../../ruoyi-fastapi-test/frontend/mobile-behavior.mjs'
import { runUserInfoSessionTests } from '../../../../ruoyi-fastapi-test/frontend/logout-behavior.mjs'

const root = new URL('../', import.meta.url)
testMobileBehavior(root, 'vue3')
runUserInfoSessionTests(root, 'vue3-mobile')
