import { readFileSync, readdirSync } from 'node:fs'
import { createLocaleRuntime } from '../../src/i18n/runtime.ts'

const meta: import('../../src/i18n/runtime').LocaleMetadata = JSON.parse(
  readFileSync(new URL('../../src/i18n/locale-meta.json', import.meta.url), 'utf8')
)
const resources = Object.fromEntries(
  meta.locales.map(({ code }) => [
    code,
    Object.fromEntries(
      readdirSync(new URL(`../../src/i18n/locales/${code}/`, import.meta.url))
        .filter((file) => file.endsWith('.json'))
        .map((file) => [
          file.slice(0, -5),
          JSON.parse(
            readFileSync(new URL(`../../src/i18n/locales/${code}/${file}`, import.meta.url), 'utf8')
          ),
        ])
    ),
  ])
)
export const testLocale = createLocaleRuntime({
  meta,
  resources,
  scope: 'fixture',
  storage: { get: () => null, set() {} },
})
