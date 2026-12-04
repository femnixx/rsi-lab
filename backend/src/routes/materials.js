import express from 'express';
import { pool } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { resolveStudent } from '../middleware/resolveActor.js';
import { MaterialController } from '../controllers/MaterialController.js';
import { AppError } from '../errors.js';

const router = express.Router();

const ctrl = new MaterialController(pool);

// GET /api/workshops/:id/materials — list materials (eligibility checked)
router.get('/workshops/:id/materials', requireAuth, resolveStudent, async (req, res) => {
  const workshopId = Number(req.params.id);
  if (!Number.isInteger(workshopId)) throw new AppError('VALIDATION_ERROR');
  const items = await ctrl.listMaterials(workshopId, req.nim);
  res.json(items);
});

// GET /api/materials/:id/download — stream file (eligibility + path validation)
router.get('/materials/:id/download', requireAuth, resolveStudent, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) throw new AppError('VALIDATION_ERROR');
    const { stream, fileName } = await ctrl.downloadMaterial(id, req.nim);
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.setHeader('Content-Type', 'application/octet-stream');
    stream.pipe(res);
    stream.on('error', () => res.status(404).json({ message: 'MATERIAL_NOT_FOUND' }));
  } catch (err) {
    next(err);
  }
});

export default router;
