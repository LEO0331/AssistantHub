import { isApplicationId, isApplicationVersion, isIdempotencyKey } from './refinements.mjs';
import type { TransitionAttempt, OperationOutcome } from './types.js';

declare const raw: unknown;
if (isApplicationId(raw)) {
  const id: TransitionAttempt['applicationId'] = raw;
  void id;
}
if (isApplicationVersion(raw)) {
  const version: TransitionAttempt['expectedVersion'] = raw;
  void version;
}
if (isIdempotencyKey(raw)) {
  const key: TransitionAttempt['idempotencyKey'] = raw;
  void key;
}
// @ts-expect-error an unvalidated string is not a branded identifier
const invalidId: TransitionAttempt['applicationId'] = 'raw';
// @ts-expect-error unknown outcome requires the original attempt for safe replay
const invalidOutcome: OperationOutcome = { kind: 'unknown' };
void invalidId;
void invalidOutcome;
