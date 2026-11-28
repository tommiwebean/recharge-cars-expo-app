// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier/flat');

module.exports = defineConfig([
  expoConfig,
  // Turns off the stylistic rules that Prettier owns.
  prettierConfig,
  {
    ignores: [
      'dist/*',
      '.expo/*',
      'coverage/*',
      'playwright-report/*',
      'test-results/*',
      'expo-env.d.ts',
    ],
  },
  {
    // Configuration files at the root run in Node as CommonJS modules.
    files: ['*.config.js'],
    languageOptions: { globals: { __dirname: 'readonly' } },
  },
  {
    rules: {
      // Open work is tracked in issues, not in comments (AGENTS.md, Comments and docs).
      'no-warning-comments': ['error', { terms: ['todo', 'fixme'], location: 'anywhere' }],
      // Errors are logged in one place, src/lib/logError.ts (AGENTS.md, Error handling).
      'no-console': 'error',
    },
  },
  {
    files: ['src/lib/logError.ts'],
    rules: { 'no-console': 'off' },
  },
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      // Type information for the rules below; the Expo config parses TypeScript without it.
      parserOptions: { projectService: true, tsconfigRootDir: __dirname },
    },
    rules: {
      // Every promise is awaited, returned or explicitly handled (AGENTS.md, Error handling).
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/only-throw-error': 'error',
      '@typescript-eslint/prefer-promise-reject-errors': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      // Metro bundles an image only through a static require(), so nothing else may use require.
      '@typescript-eslint/no-require-imports': ['error', { allow: ['\\.(jpg|png)$'] }],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/config/env.ts', '**/__tests__/**'],
    rules: {
      // Environment configuration has one reader (AGENTS.md, Conventions).
      'no-restricted-properties': [
        'error',
        {
          object: 'process',
          property: 'env',
          message: 'Read environment configuration through src/config/env.ts.',
        },
      ],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: [
      'src/features/cars/api/bundledCars.ts',
      'src/features/cars/carRoutes.ts',
      '**/__tests__/**',
    ],
    rules: {
      // One source for the cars at runtime: screens read them through the cars query. Only the
      // bundled data source and the build-time route data import the file (AGENTS.md,
      // Conventions).
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/public/api/cars.json'],
              message: 'Read the cars through the cars query, not from the file.',
            },
          ],
        },
      ],
    },
  },
]);
