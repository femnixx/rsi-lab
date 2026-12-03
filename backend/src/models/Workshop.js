import { pool } from '../db.js';

// PC-SP-11/12 │ UC-SP-02/05 │ §15.2 DDL
export class Workshop {
  constructor(p = pool) {
    this.pool = p;
  }

  async getWorkshop(id) {
    const { rows } = await this.pool.query(
      'SELECT id, title, description, startTime AS "startTime", endTime AS "endTime", location, status FROM Workshop WHERE id = $1',
      [id]
    );
    return rows[0] ?? null;
  }

  async isRegistrationOpen(id) {
    const { rows } = await this.pool.query(
      'SELECT status FROM Workshop WHERE id = $1',
      [id]
    );
    return rows[0] ? rows[0].status === 'REGISTRATION_OPEN' : false;
  }

  async checkSessionOngoing(id) {
    const { rows } = await this.pool.query(
      'SELECT status FROM Workshop WHERE id = $1',
      [id]
    );
    return rows[0] ? rows[0].status === 'ONGOING' : false;
  }

  async list(filter) {
    if (filter && filter.status) {
      const { rows } = await this.pool.query(
        'SELECT id, title, description, startTime AS "startTime", endTime AS "endTime", location, status FROM Workshop WHERE status = $1 ORDER BY startTime ASC',
        [filter.status]
      );
      return rows;
    }
    const { rows } = await this.pool.query(
      'SELECT id, title, description, startTime AS "startTime", endTime AS "endTime", location, status FROM Workshop ORDER BY startTime ASC'
    );
    return rows;
  }

  async create(data) {
    const { rows } = await this.pool.query(
      'INSERT INTO Workshop (title, description, startTime, endTime, location, status) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, title, description, startTime AS "startTime", endTime AS "endTime", location, status',
      [data.title, data.description, data.startTime, data.endTime, data.location, data.status ?? 'REGISTRATION_OPEN']
    );
    return rows[0];
  }

  async update(id, data) {
    const fields = [];
    const params = [];
    let i = 1;
    if (data.title !== undefined) { fields.push(`title = $${i++}`); params.push(data.title); }
    if (data.description !== undefined) { fields.push(`description = $${i++}`); params.push(data.description); }
    if (data.startTime !== undefined) { fields.push(`startTime = $${i++}`); params.push(data.startTime); }
    if (data.endTime !== undefined) { fields.push(`endTime = $${i++}`); params.push(data.endTime); }
    if (data.location !== undefined) { fields.push(`location = $${i++}`); params.push(data.location); }
    if (data.status !== undefined) { fields.push(`status = $${i++}`); params.push(data.status); }
    if (fields.length === 0) return null;
    params.push(id);
    const { rows } = await this.pool.query(
      `UPDATE Workshop SET ${fields.join(', ')} WHERE id = $${i} RETURNING id, title, description, startTime AS "startTime", endTime AS "endTime", location, status`,
      params
    );
    return rows[0] ?? null;
  }

  async setStatus(id, status) {
    const { rows } = await this.pool.query(
      'UPDATE Workshop SET status = $2 WHERE id = $1 RETURNING id, status',
      [id, status]
    );
    return rows[0] ?? null;
  }
}
