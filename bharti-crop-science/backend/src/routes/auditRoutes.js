import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { listAuditLogs } from '../controllers/auditController.js';

const router = Router();

router.use(authenticate, requireRole('admin'));
router.get('/', asyncHandler(listAuditLogs));

export default router;
