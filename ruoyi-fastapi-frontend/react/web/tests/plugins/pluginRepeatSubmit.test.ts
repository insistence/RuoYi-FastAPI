import { test } from 'vitest'
import { checkRepeatSubmit } from '../../../../../ruoyi-fastapi-test/frontend/request-repeat-submit.mts'

test('prevents repeated plugin submissions', async ({ expect }) => {
  await checkRepeatSubmit(new URL('../../', import.meta.url), expect)
})
