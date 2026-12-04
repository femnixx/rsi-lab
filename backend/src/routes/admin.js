import express from 'express';
import multer from 'multer';
import { pool } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import { resolveAdmin } from '../middleware/resolveActor.js';
import { WorkshopController } from '../controllers/WorkshopController.js';
import { MaterialController } from '../controllers/MaterialController.js';
import { AppError } from '../errors.js';

const router = express.Router();
router.use(requireAuth);
router.use(requireRole('admin'));
router.use(resolveAdmin);

const workshop = new WorkshopController(pool);
const material = new MaterialController(pool);

const upload = multer({ dest: './uploads', limits: { fileSize: 20 * 1024 * 1024 } });

// POST /api/admin/workshops — create workshop
router.post('/workshops', async (req, res) => {
  const out = await workshop.createWorkshop(req.body);
  res.status(201).json(out);
});

// PATCH /api/admin/workshops/:id — edit workshop
router.patch('/workshops/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw new AppError('VALIDATION_ERROR');
  const out = await workshop.updateWorkshop(id, req.body);
  if (out === null) throw new AppError('WORKSHOP_NOT_FOUND');
  res.json(out);
});

// PATCH /api/admin/workshops/:id/status — {status} transition
router.patch('/workshops/:id/status', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw new AppError('VALIDATION_ERROR');
  const { status } = req.body ?? {};
  if (!status) throw new AppError('VALIDATION_ERROR');
  const out = await workshop.changeStatus(id, status);
  res.json(out);
});

// GET /api/admin/workshops/:id/roster — registered participants
router.get('/workshops/:id/roster', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw new AppError('VALIDATION_ERROR');
  const out = await workshop.getRoster(id);
  res.json(out);
});

// POST /api/admin/workshops/:id/materials — upload/add material
router.post('/workshops/:id/materials', upload.single('file'), async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw new AppError('VALIDATION_ERROR');
  if (!req.file) throw new AppError('VALIDATION_ERROR');
  const out = await material.uploadMaterial(id, req.file, req.adminId);
  res.status(201).json({ id: out });
});

// DELETE /api/admin/materials/:id — remove material
router.delete('/materials/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw new AppError('VALIDATION_ERROR');
  const ok = await material.deleteMaterial(id);
  if (!ok) throw new AppError('MATERIAL_NOT_FOUND');
  res.status(204).end();
});

export default router;
