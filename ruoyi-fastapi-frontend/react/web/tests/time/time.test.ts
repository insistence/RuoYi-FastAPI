import { test } from 'vitest'
import * as time from '../../src/utils/time.ts'
import { testTimeContract } from '../../../../../ruoyi-fastapi-test/time-contract/contract.mts'

testTimeContract(time, test)
