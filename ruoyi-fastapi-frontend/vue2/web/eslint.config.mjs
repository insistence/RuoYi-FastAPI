import vue from 'eslint-plugin-vue'
import tseslint from 'typescript-eslint'
import vueParser from 'vue-eslint-parser'

// Rule reference: https://github.com/vuejs/core/blob/main/eslint.config.js
export default [
  {
    ignores: [
      '**/{dist,coverage,.cache,.vite,target,playwright-report,test-results}/**',
      '**/*.min.js',
      '**/*.config.*.timestamp-*.{mjs,cjs}',
      'tests/plugins/fixtures/bridge-b0d16a3e/pluginBridge.js',
    ],
  },
  {
    files: ['**/*.{js,cjs,mjs,jsx,ts,cts,mts,tsx,vue}'],
    rules: {
      'no-debugger': 'error',
      'no-dupe-keys': 'error',
      'no-unsafe-finally': 'error',
      'no-unreachable': 'error',
      'use-isnan': 'error',
      'valid-typeof': 'error',
    },
  },
  {
    files: ['{src,plugins}/**/*.{js,jsx,ts,tsx,vue}'],
    rules: { 'no-console': ['error', { allow: ['warn', 'error', 'info'] }] },
  },
  {
    files: ['**/*.{ts,cts,mts,tsx,vue}'],
    plugins: { '@typescript-eslint': tseslint.plugin },
    languageOptions: { parser: tseslint.parser },
    rules: {
      '@typescript-eslint/ban-ts-comment': ['error', { minimumDescriptionLength: 0 }],
      '@typescript-eslint/no-import-type-side-effects': 'error',
    },
  },
  {
    files: ['**/*.vue'],
    plugins: { vue },
    languageOptions: {
      parser: vueParser,
      parserOptions: {
        parser: {
          js: tseslint.parser,
          ts: tseslint.parser,
          // A .vue filename alone doesn't tell TypeScript to parse JSX.
          tsx: {
            parseForESLint(code, options) {
              return tseslint.parser.parseForESLint(code, {
                ...options,
                ecmaFeatures: { ...options.ecmaFeatures, jsx: true },
              })
            },
          },
        },
      },
    },
    rules: {
      'vue/no-duplicate-attributes': 'error',
      'vue/no-parsing-error': 'error',
      'vue/no-multiple-template-root': 'error',
      'vue/valid-v-else': 'error',
      'vue/valid-v-else-if': 'error',
      'vue/valid-v-if': 'error',
    },
  },
]
