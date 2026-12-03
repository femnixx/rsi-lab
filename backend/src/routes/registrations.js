import express from 'express';
import { pool } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import { resolveStudent } from '../middleware/resolveActor.js';
import { RegistrationController } from '../controllers/RegistrationController.js';
import { AppError } from '../errors.js';

const router = express.Router();
router.use(requireAuth, requireRole('student'), resolveStudent);

const ctrl = new RegistrationController(pool);

// GET /api/registrations/prefill?workshopId= — pre-fill + history
router.get('/prefill', async (req, res) => {
  const workshopId = Number(req.query.workshopId);
  if (!Number.isInteger(workshopId)) throw new AppError('VALIDATION_ERROR');
  const out = await ctrl.requestPrefill(req.nim, workshopId);
  if (out === null) throw new AppError('WORKSHOP_NOT_FOUND');
  if (out.errorType) throw new AppError(out.errorType);
  res.json(out);
});

// POST /api/registrations — register {workshopId, registrationDetails?}
router.post('/', async (req, res) => {
  const { workshopId, registrationDetails } = req.body ?? {};
  if (!Number.isInteger(Number(workshopId))) throw new AppError('VALIDATION_ERROR');
  const out = await ctrl.processRegistration(
    req.nim, Number(workshopId), registrationDetails ?? null);
  if (out.status === 'success') return res.status(201).json({ registrationId: out.registrationId });
  throw new AppError(out.errorType);
});

// GET /api/registrations/me — registration history
router.get('/me', async (req, res) => {
  const history = await ctrl.getMyHistory(req.nim);
  res.json(history);
});

export default router;
