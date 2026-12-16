import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createOutcomeMetrics } from '../src/observability/outcomeMetrics.mjs';
test('operational metrics have bounded fields and never retain request or actor data', () => {
  const metrics = createOutcomeMetrics();
  metrics.observe({ outcome: 'committed', status: 200, durationMs: 5, requestId: 'private' });
  metrics.observe({ outcome: 'replay', status: 200, durationMs: 3 });
  metrics.observe({ outcome: 'VERSION_CONFLICT', status: 409, durationMs: 2 });
  metrics.observe({ outcome: 'normal', status: 403, durationMs: 1 });
  metrics.observe({ outcome: 'SERVICE_UNAVAILABLE', status: 503, durationMs: 9 });
  assert.deepEqual(metrics.snapshot(), { requests: 5, serverErrors: 1, authDenied: 1,
    committed: 1, replayed: 1, versionConflict: 1, invalidTransition: 0, unavailable: 1, durationTotalMs: 20 });
});
