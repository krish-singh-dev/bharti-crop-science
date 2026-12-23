import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import {
  createCollection,
  getCollectionById,
  getMyCollections,
  listAllCollections,
} from '../controllers/collectionController.js';
import {
  createCollectionSchema,
  listCollectionsQuerySchema,
} from '../validators/collectionValidator.js';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  requireRole('employee'),
  validate({ body: createCollectionSchema }),
  asyncHandler(createCollection)
);
router.get(
  '/my',
  requireRole('employee'),
  validate({ query: listCollectionsQuerySchema }),
  asyncHandler(getMyCollections)
);
router.get(
  '/',
  requireRole('admin'),
  validate({ query: listCollectionsQuerySchema }),
  asyncHandler(listAllCollections)
);
router.get('/:id', asyncHandler(getCollectionById));

export default router;
