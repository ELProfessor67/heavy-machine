import express from 'express';
import * as ownerController from '../controllers/owner.controller.js';
import { protect, requireRole } from '../utils/auth.middleware.js';

const router = express.Router();

router.get('/', protect, requireRole('admin'), ownerController.getOwners);
router.get('/stats', protect, requireRole('admin'), ownerController.getOwnerStats);
router.get('/:id', protect, ownerController.getOwnerById);
router.put('/:id', protect, ownerController.updateOwner);

// Admin only
router.patch('/:id/verify', protect, requireRole('admin'), ownerController.verifyOwner);

export default router;