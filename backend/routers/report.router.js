import express from 'express';
import * as reportController from '../controllers/report.controller.js';
import { protect, requireRole } from '../utils/auth.middleware.js';

const router = express.Router();

router.get('/summary', protect, requireRole('admin', 'owner'), reportController.getSummary);
router.get('/owner-summary', protect, requireRole('owner'), reportController.getOwnerSummary);
router.get('/revenue', protect, requireRole('admin', 'owner'), reportController.getRevenueReport);
router.get('/machinery', protect, requireRole('admin', 'owner'), reportController.getMachineryReport);

export default router;