import express from 'express';
import { pool } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import { resolveAdmin } from '../middleware/resolveActor.js';
import { VerificationController } from '../controllers/VerificationController.js';
import { AppError } from '../errors.js';

const router = express.Router();
router.use(requireAuth, requireRole('admin'), resolveAdmin);

const ctrl = new VerificationController(pool);

// GET /api/verification/:workshopId/present — matched/unmatched split
router.get('/:workshopId/present', async (req, res) => {
  const workshopId = Number(req.params.workshopId);
  if (!Number.isInteger(workshopId)) throw new AppError('VALIDATION_ERROR');
  const out = await ctrl.requestPresentList(workshopId);
  res.json(out);
});

// POST /api/verification/:workshopId/entries — {nim, action:CORRECT|REMOVE}
router.post('/:workshopId/entries', async (req, res) => {
  const workshopId = Number(req.params.workshopId);
  if (!Number.isInteger(workshopId)) throw new AppError('VALIDATION_ERROR');
  const { nim, action } = req.body ?? {};
  if (!nim || !action) throw new AppError('VALIDATION_ERROR');
  const out = await ctrl.updateEntry(nim, workshopId, action);
  if (out.errorType) throw new AppError(out.errorType);
  res.json(out);
});

// POST /api/verification/:workshopId/finalize
router.post('/:workshopId/finalize', async (req, res) => {
  const workshopId = Number(req.params.workshopId);
  if (!Number.isInteger(workshopId)) throw new AppError('VALIDATION_ERROR');
  const out = await ctrl.finalizeAttendance(workshopId, req.adminId);
  res.json(out);
});

export default router;
