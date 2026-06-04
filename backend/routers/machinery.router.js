import express from 'express';
import * as machineryController from '../controllers/machinery.controller.js';
import { protect, requireRole } from '../utils/auth.middleware.js';

const router = express.Router();

router.get('/', machineryController.getMachinery);
router.get('/categories', machineryController.getCategories);
router.get('/stats', machineryController.getMachineryStats);
router.get('/:id', machineryController.getMachineryById);

// Protected routes
router.post('/', protect, requireRole('owner', 'admin'), ...machineryController.createMachinery);
router.put('/:id', protect, requireRole('owner', 'admin'), machineryController.updateMachinery);
router.delete('/:id', protect, requireRole('owner', 'admin'), machineryController.deleteMachinery);

export default router;