import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import {
  exportAttendanceReport,
  exportCollectionsReport,
  exportOrdersReport,
  getAdminDashboard,
  getEmployeeDashboard,
} from '../controllers/reportController.js';

const router = Router();

router.use(authenticate);

router.get('/my-dashboard', requireRole('employee'), asyncHandler(getEmployeeDashboard));
router.get('/dashboard', requireRole('admin'), asyncHandler(getAdminDashboard));
router.get('/attendance', requireRole('admin'), asyncHandler(exportAttendanceReport));
router.get('/orders', requireRole('admin'), asyncHandler(exportOrdersReport));
router.get('/collections', requireRole('admin'), asyncHandler(exportCollectionsReport));

export default router;
