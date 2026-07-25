import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      // eslint-plugin-react-hooks v7: the flat-config presets live under
      // `.configs.flat`. The bare `.configs['recommended-latest']` key is still
      // the old eslintrc shape and blows up flat config with
      // "plugins must be an object".
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      // Core no-unused-vars does not count JSX references, so every imported
      // component reads as unused. Components are capitalised, so exempting
      // capitalised names is the fix that does not need eslint-plugin-react.
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]', argsIgnorePattern: '^_' }],
      // v7 rule. It fires on the boot/session effects, where the setState call
      // is the whole point of the effect. Worth seeing, not worth failing on.
      'react-hooks/set-state-in-effect': 'warn',
    },
  },
])
