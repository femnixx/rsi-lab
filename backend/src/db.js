import { Pool } from 'pg';
import { config } from './config.js';

export function createPool(connectionString = config.databaseUrl) {
  return new Pool({ connectionString });
}

export const pool = createPool();

export async function query(text, params) {
  return pool.query(text, params);
}

export async function getClient() {
  return pool.connect();
}
