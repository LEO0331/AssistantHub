// Bounded-cardinality counters; no raw URLs, request IDs, candidate IDs,
// key values, payloads or applicant fields. A hosting operator may export snapshots.
export function createOutcomeMetrics() {
  const counts = { requests: 0, serverErrors: 0, authDenied: 0, committed: 0,
    replayed: 0, versionConflict: 0, invalidTransition: 0, unavailable: 0 };
  let durationTotalMs = 0;
  return {
    observe(event) {
      counts.requests++;
      if (event.status >= 500) counts.serverErrors++;
      if ([401, 403].includes(event.status)) counts.authDenied++;
      if (event.outcome === 'committed') counts.committed++;
      if (event.outcome === 'replay') counts.replayed++;
      if (event.outcome === 'VERSION_CONFLICT') counts.versionConflict++;
      if (event.outcome === 'INVALID_TRANSITION') counts.invalidTransition++;
      if (['SERVICE_UNAVAILABLE', 'OUTCOME_UNAVAILABLE'].includes(event.outcome)) counts.unavailable++;
      if (Number.isFinite(event.durationMs) && event.durationMs >= 0) durationTotalMs += event.durationMs;
    },
    snapshot() { return { ...counts, durationTotalMs }; }
  };
}
