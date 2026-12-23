import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import {
  approveAttendance,
  correctAttendance,
  getMyAttendance,
  listAllAttendance,
  markAttendance,
} from '../controllers/attendanceController.js';
import {
  approveAttendanceSchema,
  correctAttendanceSchema,
  listAttendanceQuerySchema,
  markAttendanceSchema,
} from '../validators/attendanceValidator.js';

const router = Router();

router.use(authenticate);

// Employee routes
router.post(
  '/',
  requireRole('employee'),
  validate({ body: markAttendanceSchema }),
  asyncHandler(markAttendance)
);
router.get(
  '/my',
  requireRole('employee'),
  validate({ query: listAttendanceQuerySchema }),
  asyncHandler(getMyAttendance)
);

// Admin routes
router.get(
  '/',
  requireRole('admin'),
  validate({ query: listAttendanceQuerySchema }),
  asyncHandler(listAllAttendance)
);
router.patch(
  '/:id',
  requireRole('admin'),
  validate({ body: correctAttendanceSchema }),
  asyncHandler(correctAttendance)
);
router.patch(
  '/:id/approval',
  requireRole('admin'),
  validate({ body: approveAttendanceSchema }),
  asyncHandler(approveAttendance)
);

export default router;
