import express from 'express';
import * as driverController from '../controllers/driver.controller.js';
import { protect, requireRole } from '../utils/auth.middleware.js';

const router = express.Router();

// Public: get nearby drivers
router.get('/nearby', driverController.getNearbyDrivers);
router.get('/', protect, requireRole('admin', 'owner'), driverController.getAllDrivers);
router.get('/:id', driverController.getDriverById);

// Driver-only routes
router.put('/availability', protect, requireRole('driver'), driverController.updateAvailability);

export default router;
