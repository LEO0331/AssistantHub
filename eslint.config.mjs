import globals from 'globals';
import pluginJs from '@eslint/js';
import pluginReact from 'eslint-plugin-react';

export default [
  pluginJs.configs.recommended,
  { ...pluginReact.configs.flat.recommended, files: ['src/**/*.{js,jsx}'], settings: { react: { version: 'detect' } } },
  { files: ['src/**/*.{js,jsx}'], languageOptions: { globals: globals.browser } },
  { files: ['api/**/*.mjs', 'scripts/**/*.mjs', 'shared/**/*.mjs', '*.mjs'],
    languageOptions: { globals: globals.node },
    rules: { 'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' }] } }
];
