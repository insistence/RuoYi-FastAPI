import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'
import postcssPlugins from './postcss.config'

export default defineConfig({
  plugins: [vue()],
  css: { postcss: { plugins: postcssPlugins } },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    include: ['tests/**/*.{test,spec}.?(c|m)[jt]s?(x)'],
    pool: 'forks',
    maxWorkers: 4,
    poolOptions: { forks: { execArgv: ['--experimental-vm-modules'] } },
    restoreMocks: true,
  },
})
