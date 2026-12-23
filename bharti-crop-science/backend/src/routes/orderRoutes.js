import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  listAllOrders,
} from '../controllers/orderController.js';
import { createOrderSchema, listOrdersQuerySchema } from '../validators/orderValidator.js';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  requireRole('employee'),
  validate({ body: createOrderSchema }),
  asyncHandler(createOrder)
);
router.get(
  '/my',
  requireRole('employee'),
  validate({ query: listOrdersQuerySchema }),
  asyncHandler(getMyOrders)
);
router.get(
  '/',
  requireRole('admin'),
  validate({ query: listOrdersQuerySchema }),
  asyncHandler(listAllOrders)
);
router.get('/:id', asyncHandler(getOrderById));

export default router;
