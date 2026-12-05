import hooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'

// References: https://github.com/facebook/react/blob/main/.eslintrc.js
// https://react.dev/reference/eslint-plugin-react-hooks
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
    files: ['**/*.{js,cjs,mjs,jsx,ts,cts,mts,tsx}'],
    rules: {
      'no-debugger': 'error',
      'no-dupe-keys': 'error',
      'no-dupe-args': 'error',
      'no-func-assign': 'error',
      'no-sparse-arrays': 'error',
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-unreachable': 'error',
      'use-isnan': 'error',
    },
  },
  {
    files: ['**/*.{ts,cts,mts,tsx}'],
    languageOptions: { parser: tseslint.parser },
  },
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    plugins: { 'react-hooks': hooks },
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },
]
