import { expect, test } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { transformSync } from '@babel/core'
import { createRequire } from 'node:module'
import { nativeStyles } from '../src/utils/nativeStyles.ts'

const nativeClasses = createRequire(import.meta.url).resolve('../scripts/native-classes.cjs')

test('native equivalents cover every literal utility used by the mobile pages', () => {
  function visit(directory: string) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const file = path.join(directory, entry.name)
      if (entry.isDirectory()) visit(file)
      else if (/\.[jt]sx$/.test(file))
        for (const match of readFileSync(file, 'utf8').matchAll(/className="([^"]+)"/g))
          expect(nativeStyles(match[1]).unknown, `${file}: ${match[1]}`).toStrictEqual([])
    }
  }
  visit(new URL('../src/pages/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'))
})
test('native grid, gradient, opacity colors and fractional spacing retain layout values', () => {
  const result = nativeStyles(
    'grid grid-cols-4 gap-x-2 gap-y-6 bg-linear-to-r from-blue-500 to-indigo-600 text-white/50 -mt-12 top-2.5'
  )
  expect(result.meta.columns).toBe(4)
  expect(result.meta.from).toBe('#3b82f6')
  expect(result.meta.to).toBe('#4f46e5')
  expect(result.style.columnGap).toBe(8)
  expect(result.style.rowGap).toBe(24)
  expect(result.style.marginTop).toBe(-48)
  expect(result.style.top).toBe(10)
  expect(result.style.color).toBe('rgba(255,255,255,0.5)')
})

test('native TSX pages use adapted primitives without redirecting the primitives themselves', () => {
  const source = `import { View } from '@tarojs/components'; export const page = <View className="flex" />`
  function transform(filename: string) {
    return transformSync(source, {
      babelrc: false,
      configFile: false,
      filename: path.resolve('src', filename),
      parserOpts: { plugins: ['jsx', 'typescript'] },
      plugins: [nativeClasses],
    })?.code
  }
  const page = transform('pages/index.tsx')
  expect(page).toMatch(/from ["']@\/components\/primitives["']/)
  expect(page).toMatch(/utilityClass="flex"/)
  const primitives = transform('components/primitives.rn.tsx')
  expect(primitives).toMatch(/from ["']@tarojs\/components["']/)
})
