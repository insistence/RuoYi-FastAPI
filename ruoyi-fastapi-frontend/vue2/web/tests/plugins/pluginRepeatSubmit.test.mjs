import { checkRepeatSubmit } from '../../../../../ruoyi-fastapi-test/frontend/request-repeat-submit.mjs'

await checkRepeatSubmit(new URL('../../', import.meta.url))
