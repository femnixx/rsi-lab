import { pool } from '../db.js';
import { config } from '../config.js';
import { AppError } from '../errors.js';
import path from 'path';
import fs from 'fs/promises';

// PC-SP-15/16 │ UC-SP-05 │ STD-FR-05 │ MAT-FR-01/02
export class WorkshopMaterial {
  constructor(p = pool) {
    this.pool = p;
  }

  async listByWorkshop(workshopId) {
    const { rows } = await this.pool.query(
      'SELECT id, workshopId AS "workshopId", title, fileName AS "fileName", filePath AS "filePath", fileType AS "fileType", uploadedBy AS "uploadedBy", uploadedAt AS "uploadedAt" FROM WorkshopMaterial WHERE workshopId = $1 ORDER BY uploadedAt DESC',
      [workshopId]
    );
    return rows;
  }

  async findById(id) {
    const { rows } = await this.pool.query(
      'SELECT id, workshopId AS "workshopId", title, fileName AS "fileName", filePath AS "filePath", fileType AS "fileType", uploadedBy AS "uploadedBy", uploadedAt AS "uploadedAt" FROM WorkshopMaterial WHERE id = $1',
      [id]
    );
    return rows[0] ?? null;
  }

  async save({ workshopId, title, fileName, filePath, fileType, uploadedBy }) {
    const { rows } = await this.pool.query(
      'INSERT INTO WorkshopMaterial (workshopId, title, fileName, filePath, fileType, uploadedBy) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
      [workshopId, title, fileName, filePath, fileType, uploadedBy]
    );
    return rows[0].id;
  }

  async remove(id) {
    const { rowCount } = await this.pool.query(
      'DELETE FROM WorkshopMaterial WHERE id = $1 RETURNING id',
      [id]
    );
    return rowCount > 0;
  }
}

// Local disk storage with path-traversal protection (§17.7 #assertEligible pattern)
export class MaterialStorage {
  constructor(uploadDir = config.uploadDir) {
    this.uploadDir = path.resolve(uploadDir);
  }

  assertEligible(filePath) {
    const resolved = path.resolve(filePath);
    if (!resolved.startsWith(this.uploadDir + path.sep) && resolved !== this.uploadDir) {
      throw new AppError('MATERIAL_ACCESS_DENIED');
    }
    return resolved;
  }

  async stream(filePath) {
    const resolved = this.assertEligible(filePath);
    const stat = await fs.stat(resolved);
    if (!stat.isFile()) throw new AppError('MATERIAL_NOT_FOUND');
    return fs.createReadStream(resolved);
  }
}
