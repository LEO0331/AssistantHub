import assert from 'node:assert/strict';
import { test } from 'node:test';
import { databaseConfig } from '../src/config.mjs';
import { createSequelize } from '../src/db/connection.mjs';
import { defineModels } from '../src/db/models.mjs';
import { ALLOWED_TRANSITIONS } from '../src/domain/hiringContract.mjs';
test('migrated MySQL columns and unique workflow indexes match model contract', async t => {
  assert.equal(process.env.NODE_ENV, 'test');
  const db = createSequelize(databaseConfig());
  t.after(() => db.close());
  const models = defineModels(db);
  const qi = db.getQueryInterface();
  for (const model of Object.values(models)) {
    const table = await qi.describeTable(model.getTableName());
    assert.deepEqual(Object.keys(table).sort(), Object.keys(model.rawAttributes).sort());
    for (const [name, definition] of Object.entries(model.rawAttributes)) {
      assert.equal(table[name].allowNull, definition.allowNull !== false, model.name + '.' + name);
    }
  }
  const applications = await qi.describeTable('applications');
  assert.deepEqual(Object.keys(ALLOWED_TRANSITIONS), [...applications.status.type.matchAll(/'([^']+)'/g)].map(m => m[1]));
  assert.match(applications.version.type.toLowerCase(), /unsigned/);
  const indexes = await qi.showIndex('idempotency_records');
  assert.ok(indexes.some(i => i.unique && i.fields.map(f => f.attribute).join(',') === 'actor_id,idempotency_key'));
});
