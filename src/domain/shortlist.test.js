/* eslint-disable no-undef */
import { addShortlist, advanceShortlist, getShortlistStatus } from './shortlist';
const candidate = { id: 'one', name: 'Synthetic Candidate', role: 'Assistant', email: 'one@example.test' };
test('first advance shortlists, progression stops at Hired, and duplicate adds do not create rows', () => {
  let rows = advanceShortlist([], candidate.id, [candidate]);
  expect(getShortlistStatus(rows, candidate.id)).toBe('Contacted');
  expect(addShortlist(rows, candidate)).toBe(rows);
  for (let n = 0; n < 5; n++) rows = advanceShortlist(rows, candidate.id, [candidate]);
  expect(rows).toHaveLength(1);
  expect(getShortlistStatus(rows, candidate.id)).toBe('Hired');
  expect(advanceShortlist(rows, 'missing', [candidate])).toBe(rows);
});
