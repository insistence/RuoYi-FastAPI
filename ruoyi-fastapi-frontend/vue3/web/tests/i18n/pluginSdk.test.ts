import { expect, test } from 'vitest'
import { mkdtemp, copyFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createRequire } from 'node:module'

test('the copied bridge SDK imports without host modules', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'ruoyi-vue3-plugin-sdk-'))
  try {
    const file = join(directory, 'pluginBridge.mjs')
    await copyFile(new URL('../../src/utils/pluginBridge.js', import.meta.url), file)
    const sdk = createRequire(file)(file)
    expect(typeof sdk.createPluginClient).toBe('function')
    expect(typeof sdk.setPluginBridgeTranslator).toBe('function')
    sdk.setPluginBridgeTranslator((key: string) => key)
    expect(() => sdk.validatePluginApiPath('../invalid')).toThrow()
    sdk.setPluginBridgeTranslator(undefined)
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})
