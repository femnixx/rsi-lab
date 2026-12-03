import { createPool } from '../../src/db.js';

const TEST_URL = process.env.TEST_DATABASE_URL ?? 'postgres://postgres:postgres@localhost:5432/sikom_workshop_test';

export const testPool = createPool(TEST_URL);

const TABLES = [
  'Attendance',
  'Registration',
  'WorkshopMaterial',
  'Workshop',
  'Student',
  'Admin',
  'users',
];

export async function resetTables(pool = testPool) {
  for (const table of TABLES) {
    await pool.query(`TRUNCATE TABLE ${table} RESTART IDENTITY CASCADE`);
  }
}

export async function closeTestPool() {
  await testPool.end();
}
