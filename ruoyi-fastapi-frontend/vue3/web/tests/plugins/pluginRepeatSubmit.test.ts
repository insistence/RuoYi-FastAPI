import { test } from 'vitest'
import { checkRepeatSubmit } from '../../../../../ruoyi-fastapi-test/frontend/request-repeat-submit.mts'

test('rejects duplicate submissions while allowing distinct requests', async ({ expect }) => {
  await checkRepeatSubmit(new URL('../../', import.meta.url), expect)
})
