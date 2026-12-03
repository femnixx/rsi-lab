import express from 'express';
import { pool } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import { resolveStudent } from '../middleware/resolveActor.js';
import { AttendanceController } from '../controllers/AttendanceController.js';
import { AppError } from '../errors.js';

const router = express.Router();
router.use(requireAuth, requireRole('student'), resolveStudent);

const ctrl = new AttendanceController(pool);

// POST /api/attendance — check-in {workshopId}, NIM from session (SR-10)
router.post('/', async (req, res) => {
  const { workshopId } = req.body ?? {};
  if (!Number.isInteger(Number(workshopId))) throw new AppError('VALIDATION_ERROR');
  const out = await ctrl.recordAttendance(req.nim, Number(workshopId));
  if (out.errorType) throw new AppError(out.errorType);
  res.status(201).json({ status: out.status, attendanceId: out.attendanceId });
});

// GET /api/participation/me — participation history
router.get('/participation/me', async (req, res) => {
  const participation = await ctrl.getMyParticipation(req.nim);
  res.json(participation);
});

export default router;
