import express from 'express';
import * as authController from '../controllers/auth.controller.js';
import { protect } from '../utils/auth.middleware.js';

const router = express.Router();

router.post('/register', ...authController.register);
router.post('/login', ...authController.login);
router.get('/me', protect, authController.getMe);
router.put('/profile', protect, authController.updateProfile);
router.post('/change-password', protect, authController.changePassword);

export default router;