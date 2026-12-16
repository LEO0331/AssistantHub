import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const contract = require('../../../shared/hiring-workflow.json');
export const ALLOWED_TRANSITIONS = Object.freeze(Object.fromEntries(
  Object.entries(contract.transitions).map(([status, targets]) => [status, Object.freeze(targets)])
));
export const TRANSITION_TARGETS = Object.freeze([...new Set(Object.values(ALLOWED_TRANSITIONS).flat())]);
export const MAX_EXPECTED_VERSION = contract.maxExpectedVersion;
