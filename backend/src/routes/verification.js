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

// GET /api/verification/present-list?workshopId= — matched/unmatched split
router.get('/present-list', async (req, res) => {
  const workshopId = Number(req.query.workshopId);
  if (!Number.isInteger(workshopId)) throw new AppError('VALIDATION_ERROR');
  const out = await ctrl.requestPresentList(workshopId);
  res.json(out);
});

// POST /api/verification/update-entry — {workshopId, nim, action:CORRECT|REMOVE}
router.post('/update-entry', async (req, res) => {
  const { workshopId, nim, action } = req.body ?? {};
  if (!Number.isInteger(Number(workshopId))) throw new AppError('VALIDATION_ERROR');
  if (!nim || !action) throw new AppError('VALIDATION_ERROR');
  const out = await ctrl.updateEntry(nim, Number(workshopId), action);
  if (out.errorType) throw new AppError(out.errorType);
  res.json(out);
});

// POST /api/verification/finalize — {workshopId}
router.post('/finalize', async (req, res) => {
  const { workshopId } = req.body ?? {};
  if (!Number.isInteger(Number(workshopId))) throw new AppError('VALIDATION_ERROR');
  const out = await ctrl.finalizeAttendance(Number(workshopId), req.adminId);
  res.json(out);
});

export default router;
