import assert from 'node:assert/strict';
const results = JSON.parse(process.env.RESULTS || '{}');
const expected = ['frontend','api','advanced','security','lighthouse','formal'];
assert.deepEqual(Object.keys(results).sort(), expected.sort());
for (const [name, value] of Object.entries(results)) assert.equal(value.result, 'success', name + ' failed');
console.log('All required lanes succeeded');
