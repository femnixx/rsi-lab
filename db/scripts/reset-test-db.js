import { Pool } from 'pg';
import fs from 'fs';
import path from 'path';

const MAINTENANCE_URL = process.env.DATABASE_URL?.replace(/\/sikom_workshop(?:_test)?$/, '/postgres') ?? 'postgres://postgres:postgres@localhost:5432/postgres';
const TEST_URL = process.env.TEST_DATABASE_URL ?? 'postgres://postgres:postgres@localhost:5432/sikom_workshop_test';
const MIGRATIONS_DIR = path.resolve(process.cwd(), 'db/migrations');

async function runSql(pool, sql) {
  // pg can execute multiple statements in one call.
  await pool.query(sql);
}

async function main() {
  const admin = new Pool({ connectionString: MAINTENANCE_URL });
  try {
    await admin.query('DROP DATABASE IF EXISTS "sikom_workshop_test"');
    await admin.query('CREATE DATABASE "sikom_workshop_test"');
    // eslint-disable-next-line no-console
    console.log('test database sikom_workshop_test created');
  } finally {
    await admin.end();
  }

  const test = new Pool({ connectionString: TEST_URL });
  try {
    const files = fs.readdirSync(MIGRATIONS_DIR).filter((f) => f.endsWith('.sql')).sort();
    for (const file of files) {
      const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
      await runSql(test, sql);
      // eslint-disable-next-line no-console
      console.log(`applied migration: ${file}`);
    }
    // eslint-disable-next-line no-console
    console.log('test database migrated');
  } finally {
    await test.end();
  }
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error('reset-test-db failed:', e.message);
  process.exit(1);
});
