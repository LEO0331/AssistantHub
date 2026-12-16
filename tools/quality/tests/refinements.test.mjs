import assert from 'node:assert/strict';
import { test } from 'node:test';
import fc from 'fast-check';
import {
  isApplicationId,
  isApplicationVersion,
  isIdempotencyKey,
  hasAsciiControl,
} from '../../../shared/refinements.mjs';
import { parseTransitionBody } from '../../../api/src/validators/workflow.mjs';
import { ALLOWED_TRANSITIONS } from '../../../api/src/domain/hiringContract.mjs';
const numRuns = Number(process.env.PROPERTY_RUNS || 300);
const options = { seed: 424242, numRuns };
test('version boundaries and parser agree for generated inputs', () => {
  fc.assert(
    fc.property(
      fc.oneof(
        fc.integer({ min: -100, max: 4294967394 }),
        fc.string(),
        fc.double(),
        fc.constant(null),
      ),
      (value) => {
        const expected =
          typeof value === 'number' &&
          Number.isSafeInteger(value) &&
          value >= 1 &&
          value <= 4294967294;
        assert.equal(isApplicationVersion(value), expected);
        if (expected)
          assert.equal(
            parseTransitionBody({ toStatus: 'Contacted', expectedVersion: value }).expectedVersion,
            value,
          );
        else
          assert.throws(() =>
            parseTransitionBody({ toStatus: 'Contacted', expectedVersion: value }),
          );
      },
    ),
    options,
  );
});
test('random malformed UUID strings are rejected consistently', () => {
  fc.assert(
    fc.property(fc.string(), (value) => {
      if (!isApplicationId(value)) assert.equal(isIdempotencyKey(value), false);
    }),
    options,
  );
  assert.equal(isApplicationId('00000000-0000-4000-8000-000000000001'), true);
  assert.equal(isIdempotencyKey('00000000-0000-1000-8000-000000000001'), false);
  assert.equal(isIdempotencyKey('00000000-0000-4000-8000-000000000001'), true);
});
test('generated transitions cannot escape terminal states or go backwards', () => {
  const rank = { New: 0, Contacted: 1, Interview: 2, Hired: 3, Rejected: 4 };
  fc.assert(
    fc.property(fc.array(fc.constantFrom(...Object.keys(rank)), { maxLength: 50 }), (targets) => {
      let state = 'New',
        version = 1;
      for (const target of targets) {
        if (ALLOWED_TRANSITIONS[state].includes(target)) {
          assert.ok(rank[target] > rank[state]);
          state = target;
          version++;
        }
        if (state === 'Hired' || state === 'Rejected')
          assert.equal(ALLOWED_TRANSITIONS[state].length, 0);
        assert.ok(version <= 4);
      }
    }),
    options,
  );
});

test('explicit UUID boundaries, types, and version bounds', () => {
  const valid = '00000000-0000-4000-8000-000000000001';
  for (const value of [
    null,
    undefined,
    {},
    1,
    [],
    true,
    valid + 'x',
    'x' + valid,
    valid.replace('-4000-', '-0000-'),
    valid.replace('-8000-', '-7000-'),
    valid.replace('000001', '00000g'),
  ]) {
    assert.equal(isApplicationId(value), false);
    assert.equal(isIdempotencyKey(value), false);
  }
  assert.equal(isApplicationId(valid.toUpperCase()), true);
  assert.equal(isApplicationId(valid.replace('-4000-', '-8000-')), true);
  assert.equal(isIdempotencyKey(valid.replace('-4000-', '-8000-')), false);
  for (const value of [1, 2, 4294967294]) assert.equal(isApplicationVersion(value), true);
  for (const value of [0, -1, 1.5, 4294967295, NaN, Infinity, '1', null])
    assert.equal(isApplicationVersion(value), false);
  for (const code of [0, 1, 31, 127])
    assert.equal(hasAsciiControl(String.fromCharCode(code)), true);
  for (const code of [32, 65, 126, 128])
    assert.equal(hasAsciiControl(String.fromCharCode(code)), false);
});
