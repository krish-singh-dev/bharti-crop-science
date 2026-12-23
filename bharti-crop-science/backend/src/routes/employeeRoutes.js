import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import {
  createEmployee,
  getEmployeeById,
  listEmployees,
  updateEmployee,
  updateEmployeeStatus,
} from '../controllers/employeeController.js';
import {
  createEmployeeSchema,
  listEmployeesQuerySchema,
  updateEmployeeSchema,
  updateEmployeeStatusSchema,
} from '../validators/employeeValidator.js';

const router = Router();

router.use(authenticate, requireRole('admin'));

router.post('/', validate({ body: createEmployeeSchema }), asyncHandler(createEmployee));
router.get('/', validate({ query: listEmployeesQuerySchema }), asyncHandler(listEmployees));
router.get('/:id', asyncHandler(getEmployeeById));
router.patch('/:id', validate({ body: updateEmployeeSchema }), asyncHandler(updateEmployee));
router.patch(
  '/:id/status',
  validate({ body: updateEmployeeStatusSchema }),
  asyncHandler(updateEmployeeStatus)
);

export default router;
