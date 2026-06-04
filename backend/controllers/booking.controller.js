import { bookingService } from '../service/booking.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate, bookingValidation } from '../utils/validate.js';

export const getBookings = asyncHandler(async (req, res) => {
  const { status, search, page, limit } = req.query;
  const result = await bookingService.getAllBookings(
    { status, search, page: parseInt(page) || 1, limit: parseInt(limit) || 10 },
    req.user._id,
    req.user.role
  );
  res.json(result);
});

export const getBookingById = asyncHandler(async (req, res) => {
  const booking = await bookingService.getBookingById(req.params.id, req.user._id, req.user.role);
  res.json(booking);
});

export const createBooking = [
  validate(bookingValidation),
  asyncHandler(async (req, res) => {
    const booking = await bookingService.createBooking(req.body, req.user._id);
    res.status(201).json(booking);
  })
];

export const updateBookingStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const booking = await bookingService.updateBookingStatus(
    req.params.id,
    status,
    req.user._id,
    req.user.role
  );
  res.json(booking);
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.cancelBooking(req.params.id, req.user._id, req.user.role);
  res.json(booking);
});

export const getBookingStats = asyncHandler(async (req, res) => {
  const stats = await bookingService.getStats(req.user._id, req.user.role);
  res.json(stats);
});