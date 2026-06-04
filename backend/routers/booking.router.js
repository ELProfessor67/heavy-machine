import express from 'express';
import * as bookingController from '../controllers/booking.controller.js';
import { protect, isCustomer, isOwner } from '../utils/auth.middleware.js';

const router = express.Router();

router.get('/', protect, bookingController.getBookings);
router.get('/stats', protect, bookingController.getBookingStats);
router.get('/:id', protect, bookingController.getBookingById);

// Customer can create bookings
router.post('/', protect, isCustomer, ...bookingController.createBooking);

// Owner/Admin can update booking status
router.patch('/:id/status', protect, isOwner, bookingController.updateBookingStatus);

// Customer can cancel their own bookings
router.patch('/:id/cancel', protect, bookingController.cancelBooking);

export default router;