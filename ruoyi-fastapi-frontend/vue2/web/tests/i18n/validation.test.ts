import { createRequire } from 'node:module'
import { expect, test } from 'vitest'
import LocaleForms from '../../src/i18n/forms.ts'
import { resolveRuleMessages } from '../../src/i18n/validation.ts'

const require = createRequire(import.meta.url)
const elementRequire = createRequire(require.resolve('element-ui/package.json'))
const ValidatorModule = elementRequire('async-validator')
const Validator = ValidatorModule.default || ValidatorModule

function errors(rules: Record<string, unknown>, model: Record<string, unknown>) {
  return new Promise<Array<{ message: string }>>((resolve) => {
    new Validator(rules).validate(model, (failures: Array<{ message: string }> | null) =>
      resolve(failures || [])
    )
  })
}

test('Element UI receives translated error strings on every validation', async () => {
  let locale: 'zh-CN' | 'en-US' = 'zh-CN'
  const messages = { 'zh-CN': '请输入密钥编号', 'en-US': 'Enter a key ID' }
  const rule = Object.freeze({ required: true, message: () => messages[locale], trigger: 'blur' })
  type LocaleMixin = { created: (this: typeof field) => void }
  let mixin!: LocaleMixin
  LocaleForms.install({ mixin: (value: LocaleMixin) => (mixin = value) } as unknown as Parameters<
    typeof LocaleForms.install
  >[0])
  const field = { $options: { name: 'ElFormItem' }, getRules: () => [rule] }
  mixin.created.call(field)
  expect((await errors({ kid: field.getRules() }, { kid: '' }))[0].message).toBe(messages['zh-CN'])
  locale = 'en-US'
  expect((await errors({ kid: field.getRules() }, { kid: '' }))[0].message).toBe(messages['en-US'])
  expect(await errors({ kid: field.getRules() }, { kid: 'primary-2026' })).toStrictEqual([])
  expect(typeof rule.message).toBe('function')
  expect(field.getRules()[0].trigger).toBe('blur')
})

test('nested and array rules keep validators and values while translating messages', async () => {
  const pattern = /^[a-z]+$/
  const validator = (_rule: unknown, value: string, callback: (error?: string) => void) =>
    callback(value === 'kept' ? undefined : 'invalid')
  const source = {
    type: 'object',
    fields: {
      name: { pattern, message: () => 'Letters only' },
      tags: { type: 'array', defaultField: { required: true, message: () => 'Enter a tag' } },
      custom: { validator },
    },
  }
  const normalized = resolveRuleMessages(source) as typeof source
  expect(normalized.fields.name.pattern).toBe(pattern)
  expect(normalized.fields.custom.validator).toBe(validator)
  expect(typeof source.fields.name.message).toBe('function')
  expect(typeof source.fields.tags.defaultField.message).toBe('function')
  const model = { profile: { name: '123', tags: [''], custom: 'kept' } }
  const before = structuredClone(model)
  const failures = await errors({ profile: normalized }, model)
  expect(failures.map((failure) => failure.message).sort()).toStrictEqual([
    'Enter a tag',
    'Letters only',
  ])
  expect(model).toStrictEqual(before)
})
