import type { ApplicationId, ApplicationVersion, IdempotencyKey } from './refinements.mjs';

export type Status = 'New' | 'Contacted' | 'Interview' | 'Hired' | 'Rejected';
export type TransitionTarget = Exclude<Status, 'New'>;
export type Role = 'viewer' | 'recruiter' | 'admin';
export type Session =
  | { kind: 'anonymous' }
  | { kind: 'authenticated'; token: string; role: Role };
export type TransitionAttempt = Readonly<{
  applicationId: ApplicationId;
  expectedVersion: ApplicationVersion;
  idempotencyKey: IdempotencyKey;
  toStatus: TransitionTarget;
  reason: string;
}>;
export type OperationOutcome =
  | { kind: 'idle' }
  | { kind: 'pending'; attempt: TransitionAttempt }
  | { kind: 'unknown'; attempt: TransitionAttempt }
  | { kind: 'confirmed'; replayed: boolean }
  | { kind: 'rejected'; code: string };
