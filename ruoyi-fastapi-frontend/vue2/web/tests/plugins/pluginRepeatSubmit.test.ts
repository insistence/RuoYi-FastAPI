import { test } from 'vitest'
import { checkRepeatSubmit } from '../../../../../ruoyi-fastapi-test/frontend/request-repeat-submit.mts'

test('detects duplicate plugin requests without blocking distinct submissions', async ({
  expect,
}) => {
  await checkRepeatSubmit(new URL('../../', import.meta.url), expect)
})
