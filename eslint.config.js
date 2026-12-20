import js from '@eslint/js'
import globals from 'globals'

export default [
  { ignores: ['dist/**', 'backups/**'] },
  js.configs.recommended,
  { files: ['src/**/*.js'], languageOptions: { globals: globals.browser },
    rules: { 'no-empty': ['error', { allowEmptyCatch: true }], 'no-unused-vars': ['error', { caughtErrors: 'none' }] } },
  { files: ['audit.mjs','smoke.mjs'], languageOptions: { globals: globals.browser } },
  { files: ['*.js','*.mjs'], languageOptions: { globals: { ...globals.node, HTMLCanvasElement: "readonly" } } }
]
