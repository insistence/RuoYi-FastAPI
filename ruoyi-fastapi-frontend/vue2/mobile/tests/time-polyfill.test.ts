import { test } from 'vitest'
import { testTimeContract } from '../../../../ruoyi-fastapi-test/time-contract/contract.mts'
// 在独立测试进程中模拟缺少原生 Intl 的运行时，再加载 App 时间工具。
Object.defineProperty(globalThis, 'Intl', { value: undefined, configurable: true })
const time = await import('../src/utils/time.ts')
testTimeContract(time, test)
