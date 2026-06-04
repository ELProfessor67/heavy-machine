import express from 'express';
import * as userController from '../controllers/user.controller.js';
import { protect, requireRole } from '../utils/auth.middleware.js';

const router = express.Router();

router.get('/', protect, requireRole('admin'), userController.getUsers);
router.get('/stats', protect, requireRole('admin'), userController.getUserStats);
router.get('/:id', protect, userController.getUserById);
router.put('/:id', protect, requireRole('admin'), userController.updateUser);
router.patch('/:id/toggle-status', protect, requireRole('admin'), userController.toggleUserStatus);

export default router;