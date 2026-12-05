import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    pool: 'forks',
    maxWorkers: 2,
    poolOptions: { forks: { execArgv: ['--experimental-vm-modules'] } },
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['tests/**/*.{test,spec}.?(c|m)[jt]s?(x)'],
          exclude: ['tests/i18n/**', 'tests/time.test.ts', 'tests/time-polyfill.test.ts'],
        },
      },
      {
        extends: true,
        test: {
          name: 'i18n',
          testTimeout: 30000,
          include: ['tests/i18n/**/*.{test,spec}.?(c|m)[jt]s?(x)'],
        },
      },
      {
        extends: true,
        test: {
          name: 'contract',
          include: ['tests/time.test.ts', 'tests/time-polyfill.test.ts'],
        },
      },
    ],
  },
})
