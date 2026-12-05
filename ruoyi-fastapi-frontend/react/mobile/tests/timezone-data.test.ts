import { expect, test } from 'vitest'
import fs from 'node:fs'
import vm from 'node:vm'
import { createRequire } from 'node:module'
import { inflateRawSync } from 'node:zlib'
const require = createRequire(import.meta.url)
test('packed timezone data preserves every original record and transition', () => {
  let original: unknown
  vm.runInNewContext(
    fs.readFileSync(require.resolve('@formatjs/intl-datetimeformat/add-all-tz.js'), 'utf8'),
    {
      Intl: {
        DateTimeFormat: {
          __addTZData: (value: unknown) => {
            original = JSON.parse(JSON.stringify(value))
          },
        },
      },
    }
  )
  const source = fs.readFileSync(new URL('../src/utils/timezoneData.ts', import.meta.url), 'utf8')
  const packed = source.match(/const packed = ['"]([^'"]+)['"]/)?.[1]
  if (!packed) throw new Error('Missing packed timezone payload')
  expect(JSON.parse(inflateRawSync(Buffer.from(packed, 'base64')).toString())).toStrictEqual(
    original
  )
  expect(Buffer.byteLength(source) < 300000).toBeTruthy()
})
