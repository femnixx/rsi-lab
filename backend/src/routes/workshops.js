import express from 'express';
import { pool } from '../db.js';
import { WorkshopController } from '../controllers/WorkshopController.js';
import { AppError } from '../errors.js';

const router = express.Router();
const workshop = new WorkshopController(pool);

// GET /api/workshops — list with optional ?status= filter
router.get('/', async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : undefined;
  const items = await workshop.listWorkshops(filter);
  res.json(items);
});

// GET /api/workshops/:id — workshop detail
router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw new AppError('VALIDATION_ERROR');
  const item = await workshop.getWorkshop(id);
  if (item === null) throw new AppError('WORKSHOP_NOT_FOUND');
  res.json(item);
});

export default router;
