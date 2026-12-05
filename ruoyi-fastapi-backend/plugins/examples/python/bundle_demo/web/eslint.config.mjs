import tseslint from 'typescript-eslint'

// Adapted from https://github.com/vuejs/core/blob/main/eslint.config.js
export default [
  { ignores: ['dist/**', 'coverage/**', '**/*.config.*.timestamp-*.{mjs,cjs}'] },
  {
    files: ['**/*.{js,mjs,ts}'],
    rules: {
      'no-debugger': 'error',
      'no-console': ['error', { allow: ['warn', 'error', 'info'] }],
      'no-dupe-keys': 'error',
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-unreachable': 'error',
      'use-isnan': 'error',
    },
  },
  { files: ['**/*.{js,mjs}'], rules: { 'no-unused-vars': 'error' } },
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { '@typescript-eslint': tseslint.plugin },
    rules: { '@typescript-eslint/no-unused-vars': 'error' },
  },
]
