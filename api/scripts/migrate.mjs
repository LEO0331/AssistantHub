import { databaseConfig } from '../src/config.mjs';
import { createSequelize } from '../src/db/connection.mjs';
import { createMigrator } from '../src/db/migrator.mjs';

async function main() {
  const db = createSequelize(databaseConfig());
  try {
    await db.authenticate();
    const migrated = await createMigrator(db).up();
    console.log('Migrations applied: ' + migrated.length);
  } finally {
    await db.close();
  }
}

main().catch(error => {
  // Do not echo connection errors: database credentials may appear in some drivers.
  if ([error, error?.original, error?.parent, error?.cause].some(err => err?.code === 'PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED')) {
    console.error('Database authentication requires a trusted RSA public key; configure DB_SERVER_PUBLIC_KEY_FILE (see api/README.md).');
  } else {
    console.error('Database migration failed; inspect database availability and schema before retrying.');
  }
  process.exitCode = 1;
});
