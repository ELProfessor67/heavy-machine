import { Booking } from './models/booking.model.js';
import { Machinery } from './models/machinery.model.js';
import { User } from './models/user.model.js';
import { Owner } from './models/owner.model.js';

// Haversine distance calculation (in km)
function getDistance(lat1, lng1, lat2, lng2) {
  if (!lat1 || !lng1 || !lat2 || !lng2) return Infinity;
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) *
    Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Find nearest available driver to the customer
async function findNearestDriver(customer) {
  const drivers = await User.find({ role: 'driver', isActive: true, isAvailable: true });

  if (!drivers.length) return null;

  // If customer has lat/lng, use GPS distance
  if (customer.location?.lat && customer.location?.lng) {
    let nearest = null;
    let minDist = Infinity;
    for (const driver of drivers) {
      if (driver.location?.lat && driver.location?.lng) {
        const dist = getDistance(
          customer.location.lat, customer.location.lng,
          driver.location.lat, driver.location.lng
        );
        if (dist < minDist) {
          minDist = dist;
          nearest = driver;
        }
      }
    }
    if (nearest) return nearest;
  }

  // Fallback: match by city
  if (customer.city) {
    const sameCity = drivers.find(d =>
      d.city && d.city.toLowerCase() === customer.city.toLowerCase()
    );
    if (sameCity) return sameCity;
  }

  // Fallback: return first available driver
  return drivers[0];
}

export const bookingService = {
  async getAllBookings(filters = {}, userId, userRole) {
    const {
      status,
      search,
      page = 1,
      limit = 10,
      dateFrom,
      dateTo
    } = filters;

    const query = {};

    // Role-based filtering
    if (userRole === 'customer') {
      query.customerId = userId;
    } else if (userRole === 'owner') {
      // Find owner profile
      const owner = await Owner.findOne({ userId });
      if (owner) {
        query.ownerId = owner._id;
      } else {
        query.ownerId = userId; // fallback
      }
    } else if (userRole === 'driver') {
      query.driverId = userId;
    }

    if (status && status !== 'All') {
      query.status = status.toLowerCase();
    }

    if (dateFrom || dateTo) {
      query.createdAt = {};
      if (dateFrom) query.createdAt.$gte = new Date(dateFrom);
      if (dateTo) query.createdAt.$lte = new Date(dateTo);
    }

    if (search) {
      query.$or = [
        { code: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;

    const [bookings, total] = await Promise.all([
      Booking.find(query)
        .populate('customerId', 'name email phone address city')
        .populate('machineryId', 'name code category images imageUrl dailyRate')
        .populate('ownerId', 'companyName phone')
        .populate('driverId', 'name phone city address')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Booking.countDocuments(query)
    ]);

    return {
      data: bookings,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  },

  async getBookingById(id, userId, userRole) {
    const booking = await Booking.findById(id)
      .populate('customerId', 'name email phone address city')
      .populate('machineryId', 'name code category images imageUrl dailyRate')
      .populate('ownerId', 'companyName contactEmail phone')
      .populate('driverId', 'name phone city address vehicleType')
      .lean();

    if (!booking) {
      const error = new Error('Booking not found');
      error.statusCode = 404;
      throw error;
    }

    // Check access
    if (userRole === 'customer' && booking.customerId._id.toString() !== userId) {
      const error = new Error('Not authorized to view this booking');
      error.statusCode = 403;
      throw error;
    }

    return booking;
  },

  async createBooking(data, customerId) {
    const { machineryId, startDate, endDate, notes, deliveryAddress } = data;

    // Get machinery
    const machinery = await Machinery.findById(machineryId);
    if (!machinery) {
      const error = new Error('Machinery not found');
      error.statusCode = 404;
      throw error;
    }

    if (machinery.availability !== 'available') {
      const error = new Error('Machinery is not available for booking');
      error.statusCode = 400;
      throw error;
    }

    if (machinery.stock !== undefined && machinery.stock <= 0) {
      const error = new Error('Machinery is out of stock');
      error.statusCode = 400;
      throw error;
    }

    // Calculate total cost
    const start = new Date(startDate);
    const end = new Date(endDate);
    const totalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) || 1;
    const totalCost = totalDays * machinery.dailyRate;

    // Get customer for driver matching
    const customer = await User.findById(customerId);

    // Find nearest driver
    const driver = await findNearestDriver(customer || {});

    const booking = new Booking({
      customerId,
      machineryId,
      ownerId: machinery.ownerId,
      driverId: driver ? driver._id : null,
      driverAssigned: !!driver,
      startDate,
      endDate,
      totalDays,
      totalCost,
      notes,
      deliveryAddress: deliveryAddress || customer?.address || '',
      status: 'pending'
    });

    await booking.save();

    // Decrement stock; if stock hits 0, mark machinery unavailable
    const newStock = Math.max(0, (machinery.stock ?? 1) - 1);
    const stockUpdate = { $inc: { stock: -1 } };
    if (newStock === 0) {
      await Machinery.findByIdAndUpdate(machineryId, {
        stock: newStock,
        availability: 'unavailable'
      });
    } else {
      await Machinery.findByIdAndUpdate(machineryId, stockUpdate);
    }

    return booking.populate([
      { path: 'customerId', select: 'name email phone' },
      { path: 'machineryId', select: 'name code category images imageUrl' },
      { path: 'ownerId', select: 'companyName' },
      { path: 'driverId', select: 'name phone city address vehicleType' }
    ]);
  },

  async updateBookingStatus(id, status, userId, userRole) {
    const booking = await Booking.findById(id);
    if (!booking) {
      const error = new Error('Booking not found');
      error.statusCode = 404;
      throw error;
    }

    // Check authorization
    if (userRole === 'owner') {
      const owner = await Owner.findOne({ userId });
      const ownerIdStr = owner ? owner._id.toString() : userId;
      if (booking.ownerId.toString() !== ownerIdStr) {
        const error = new Error('Not authorized to update this booking');
        error.statusCode = 403;
        throw error;
      }
    } else if (userRole !== 'admin') {
      const error = new Error('Not authorized to update this booking');
      error.statusCode = 403;
      throw error;
    }

    // Update machinery availability based on status
    if (status === 'approved') {
      // Already handled by stock decrement on booking creation
      // Only mark unavailable if stock is 0 (already done there)
    } else if (['rejected', 'cancelled', 'completed'].includes(status)) {
      // Restore stock and re-mark available if stock > 0
      const updatedMachinery = await Machinery.findByIdAndUpdate(
        booking.machineryId,
        { $inc: { stock: 1 } },
        { new: true }
      );
      if (updatedMachinery && updatedMachinery.stock > 0) {
        await Machinery.findByIdAndUpdate(booking.machineryId, {
          availability: 'available'
        });
      }
    }

    booking.status = status;
    await booking.save();

    return booking.populate([
      { path: 'customerId', select: 'name email phone' },
      { path: 'machineryId', select: 'name code category images imageUrl' },
      { path: 'ownerId', select: 'companyName' },
      { path: 'driverId', select: 'name phone city vehicleType' }
    ]);
  },

  async cancelBooking(id, userId, userRole) {
    const booking = await Booking.findById(id);
    if (!booking) {
      const error = new Error('Booking not found');
      error.statusCode = 404;
      throw error;
    }

    // Check authorization
    if (userRole === 'customer' && booking.customerId.toString() !== userId) {
      const error = new Error('Not authorized to cancel this booking');
      error.statusCode = 403;
      throw error;
    }

    if (!['pending', 'approved'].includes(booking.status)) {
      const error = new Error('Cannot cancel booking with this status');
      error.statusCode = 400;
      throw error;
    }

    booking.status = 'cancelled';
    await booking.save();

    // Restore stock and re-mark available if stock > 0
    const updatedMachinery = await Machinery.findByIdAndUpdate(
      booking.machineryId,
      { $inc: { stock: 1 } },
      { new: true }
    );
    if (updatedMachinery && updatedMachinery.stock > 0) {
      await Machinery.findByIdAndUpdate(booking.machineryId, {
        availability: 'available'
      });
    }

    return booking;
  },

  async getStats(userId, userRole) {
    const query = {};

    if (userRole === 'customer') {
      query.customerId = userId;
    } else if (userRole === 'owner') {
      const owner = await Owner.findOne({ userId });
      if (owner) {
        query.ownerId = owner._id;
      }
    } else if (userRole === 'driver') {
      query.driverId = userId;
    }

    const [total, pending, approved, completed, cancelled] = await Promise.all([
      Booking.countDocuments(query),
      Booking.countDocuments({ ...query, status: 'pending' }),
      Booking.countDocuments({ ...query, status: 'approved' }),
      Booking.countDocuments({ ...query, status: 'completed' }),
      Booking.countDocuments({ ...query, status: 'cancelled' })
    ]);

    // Revenue for owner
    let totalRevenue = 0;
    if (userRole === 'owner' || userRole === 'admin') {
      const revenueResult = await Booking.aggregate([
        { $match: { ...query, status: { $in: ['approved', 'completed'] } } },
        { $group: { _id: null, total: { $sum: '$totalCost' } } }
      ]);
      totalRevenue = revenueResult[0]?.total || 0;
    }

    return { total, pending, approved, completed, cancelled, totalRevenue };
  }
};