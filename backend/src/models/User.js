import { pool } from '../db.js';

export class User {
  constructor(p = pool) {
    this.pool = p;
  }

  async findByEmail(email) {
    const { rows } = await this.pool.query(
      'SELECT id, email, password_hash AS "passwordHash", role, full_name AS "fullName", created_at AS "createdAt" FROM users WHERE LOWER(email) = LOWER($1)',
      [email]
    );
    return rows[0] ?? null;
  }

  async findById(id) {
    const { rows } = await this.pool.query(
      'SELECT id, email, password_hash AS "passwordHash", role, full_name AS "fullName", created_at AS "createdAt" FROM users WHERE id = $1',
      [id]
    );
    return rows[0] ?? null;
  }

  async create({ email, passwordHash, role, fullName }) {
    const { rows } = await this.pool.query(
      'INSERT INTO users (email, password_hash, role, full_name) VALUES ($1, $2, $3, $4) RETURNING id, email, role, full_name AS "fullName"',
      [email, passwordHash, role, fullName]
    );
    return rows[0];
  }
}
