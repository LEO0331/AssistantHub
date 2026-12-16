import globals from 'globals';
import pluginJs from '@eslint/js';
import pluginReact from 'eslint-plugin-react';

export default [
  { ignores: ['tools/quality/node_modules/**', 'api/node_modules/**', 'build/**', 'coverage/**', 'test-results/**', 'playwright-report/**'] },
  pluginJs.configs.recommended,
  { ...pluginReact.configs.flat.recommended, files: ['src/**/*.{js,jsx}'], settings: { react: { version: 'detect' } } },
  { files: ['src/**/*.{js,jsx}'], languageOptions: { globals: globals.browser } },
  { files: ['api/**/*.mjs', 'scripts/**/*.mjs', 'shared/**/*.mjs', 'tools/quality/**/*.mjs', '*.mjs', 'jest.config.js'],
    languageOptions: { globals: globals.node },
    rules: { 'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' }] } },
  { files: ['tools/quality/browser/**/*.mjs'], languageOptions: { globals: { Image: 'readonly', document: 'readonly' } } }
];
