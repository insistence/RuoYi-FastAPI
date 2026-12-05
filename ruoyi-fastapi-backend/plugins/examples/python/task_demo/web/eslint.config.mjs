import tseslint from 'typescript-eslint'

// Console and debugger rules follow https://github.com/vuejs/core/blob/main/eslint.config.js.
export default [
  { ignores: ['dist/**', 'coverage/**', '.vite/**'] },
  {
    files: ['**/*.{js,mjs,ts}'],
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
    files: ['{src,dev}/**/*.js'],
    rules: {
      'no-console': ['error', { allow: ['warn', 'error', 'info'] }],
      'no-unused-vars': ['error', { args: 'none' }],
    },
  },
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { '@typescript-eslint': tseslint.plugin },
    rules: {
      '@typescript-eslint/ban-ts-comment': ['error', { minimumDescriptionLength: 0 }],
      '@typescript-eslint/no-import-type-side-effects': 'error',
    },
  },
]
