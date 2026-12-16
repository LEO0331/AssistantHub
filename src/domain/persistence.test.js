/* eslint-disable no-undef */
import { shortlistCodec, seedCodec, sourceCodec } from './persistence';
const item = { id: 'a', name: 'Synthetic Person', role: 'Assistant', email: 'synthetic@example.test', hireStatus: 'Hired' };
test('legacy and versioned storage decode the same synthetic shortlist', () => {
  const raw = shortlistCodec.decode([item]);
  expect(shortlistCodec.decode({ storageVersion: 1, value: [item] })).toEqual(raw);
  expect(shortlistCodec.encode(raw)).toEqual(raw);
  expect(raw[0].hireStatus).toBe('Hired');
});
test('unknown versions, invalid state and duplicates fail closed', () => {
  expect(() => shortlistCodec.decode({ storageVersion: 2, value: [item] })).toThrow();
  expect(() => shortlistCodec.decode([{ ...item, hireStatus: 'Rejected' }])).toThrow();
  expect(() => shortlistCodec.decode([item, item])).toThrow();
  expect(() => shortlistCodec.decode([item, { ...item, id: ' a ' }])).toThrow();
  expect(() => shortlistCodec.decode([{ ...item, name: {} }])).toThrow();
  expect(() => seedCodec.decode('7331')).toThrow();
  expect(() => sourceCodec.decode('remote')).toThrow();
  expect(seedCodec.decode(7331)).toBe(7331);
  expect(sourceCodec.decode('local')).toBe('local');
});
