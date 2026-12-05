import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    maxWorkers: 2,
    testTimeout: 15000,
    pool: 'forks',
    execArgv: ['--experimental-vm-modules'],
    projects: [
      {
        extends: true,
        test: {
          name: 'components',
          environment: 'jsdom',
          include: ['tests/react/**/*.{test,spec}.?(c|m)[jt]s?(x)'],
          setupFiles: ['tests/react/setup.ts'],
        },
      },
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['tests/**/*.{test,spec}.?(c|m)[jt]s?(x)'],
          exclude: ['tests/{react,i18n,time}/**'],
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
        test: { name: 'contract', include: ['tests/time/**/*.{test,spec}.?(c|m)[jt]s?(x)'] },
      },
    ],
  },
})
