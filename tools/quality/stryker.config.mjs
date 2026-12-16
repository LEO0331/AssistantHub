export default {
  mutate: ['shared/refinements.mjs'],
  testRunner: 'command',
  commandRunner: { command: 'node --test tools/quality/tests/refinements.test.mjs' },
  reporters: ['clear-text', 'progress', 'json'],
  jsonReporter: { fileName: 'reports/mutation/mutation.json' },
  thresholds: { high: 80, low: 60, break: 80 },
  concurrency: 2,
  timeoutMS: 10000,
  timeoutFactor: 2,
  ignorePatterns: ['build', 'test-results', 'playwright-report']
};
