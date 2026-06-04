import express from 'express';
import * as paymentController from '../controllers/payment.controller.js';
import { protect } from '../utils/auth.middleware.js';

const router = express.Router();

router.get('/stats', protect, paymentController.getPaymentStats);
router.get('/', protect, paymentController.getPayments);
router.get('/:id', protect, paymentController.getPaymentById);
router.post('/', protect, ...paymentController.createPayment);
router.put('/:id/status', protect, paymentController.updatePaymentStatus);

export default router;