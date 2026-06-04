import { Booking } from './models/booking.model.js';
import { Machinery } from './models/machinery.model.js';
import { User } from './models/user.model.js';
import { Owner } from './models/owner.model.js';

export const reportService = {
  async getSummary(userId, userRole) {
    if (userRole === 'owner') {
      return reportService.getOwnerSummary(userId);
    }

    const [
      totalMachinery,
      totalUsers,
      totalOwners,
      totalDrivers,
      totalBookings,
      totalRevenue
    ] = await Promise.all([
      Machinery.countDocuments({ isActive: true }),
      User.countDocuments({ role: 'customer' }),
      Owner.countDocuments(),
      User.countDocuments({ role: 'driver' }),
      Booking.countDocuments(),
      Booking.aggregate([
        { $match: { status: { $in: ['approved', 'completed'] } } },
        { $group: { _id: null, total: { $sum: '$totalCost' } } }
      ])
    ]);

    const monthlyRevenue = await getMonthlyRevenue({});

    const recentBookings = await Booking.find()
      .populate('customerId', 'name')
      .populate('machineryId', 'name')
      .sort({ createdAt: -1 })
      .limit(6)
      .lean();

    const bookingsByStatus = await Booking.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const statusCounts = bookingsByStatus.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, { pending: 0, approved: 0, rejected: 0, completed: 0, cancelled: 0 });

    return {
      totalMachinery,
      totalUsers,
      totalOwners,
      totalDrivers,
      totalBookings,
      totalRevenue: totalRevenue[0]?.total || 0,
      monthlyRevenue,
      recentBookings,
      bookingsByStatus: statusCounts
    };
  },

  async getOwnerSummary(userId, dateFrom, dateTo) {
    const owner = await Owner.findOne({ userId });
    if (!owner) return getEmptyOwnerSummary();

    const ownerId = owner._id;
    const baseQuery = { ownerId };

    const dateFilter = {};
    if (dateFrom) dateFilter.$gte = new Date(dateFrom);
    if (dateTo) dateFilter.$lte = new Date(dateTo);

    const query = { ...baseQuery };
    if (Object.keys(dateFilter).length) query.createdAt = dateFilter;

    const [
      totalMachinery,
      totalBookings,
      pendingBookings,
      approvedBookings,
      completedBookings,
      revenueResult
    ] = await Promise.all([
      Machinery.countDocuments({ ownerId, isActive: true }),
      Booking.countDocuments(query),
      Booking.countDocuments({ ...query, status: 'pending' }),
      Booking.countDocuments({ ...query, status: 'approved' }),
      Booking.countDocuments({ ...query, status: 'completed' }),
      Booking.aggregate([
        { $match: { ownerId, status: { $in: ['approved', 'completed'] }, ...(Object.keys(dateFilter).length ? { createdAt: dateFilter } : {}) } },
        { $group: { _id: null, total: { $sum: '$totalCost' } } }
      ])
    ]);

    const monthlyRevenue = await getMonthlyRevenue({ ownerId }, dateFrom, dateTo);

    const recentBookings = await Booking.find({ ownerId })
      .populate('customerId', 'name phone')
      .populate('machineryId', 'name images imageUrl')
      .sort({ createdAt: -1 })
      .limit(6)
      .lean();

    return {
      totalMachinery,
      totalBookings,
      pendingBookings,
      approvedBookings,
      completedBookings,
      totalRevenue: revenueResult[0]?.total || 0,
      monthlyRevenue,
      recentBookings,
      isOwnerView: true
    };
  },

  async getRevenueReport(startDate, endDate, userId, userRole) {
    const query = {
      status: { $in: ['approved', 'completed'] }
    };

    if (userRole === 'owner') {
      const owner = await Owner.findOne({ userId });
      if (owner) query.ownerId = owner._id;
    }

    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const revenue = await Booking.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalCost' },
          totalBookings: { $sum: 1 },
          avgBookingValue: { $avg: '$totalCost' }
        }
      }
    ]);

    return revenue[0] || { totalRevenue: 0, totalBookings: 0, avgBookingValue: 0 };
  },

  async getMachineryReport(userId, userRole) {
    const query = { isActive: true };
    if (userRole === 'owner') {
      const owner = await Owner.findOne({ userId });
      if (owner) query.ownerId = owner._id;
    }

    const categoryBreakdown = await Machinery.aggregate([
      { $match: query },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const availabilityBreakdown = await Machinery.aggregate([
      { $match: query },
      { $group: { _id: '$availability', count: { $sum: 1 } } }
    ]);

    const conditionBreakdown = await Machinery.aggregate([
      { $match: query },
      { $group: { _id: '$condition', count: { $sum: 1 } } }
    ]);

    return {
      byCategory: categoryBreakdown,
      byAvailability: availabilityBreakdown,
      byCondition: conditionBreakdown
    };
  }
};

async function getMonthlyRevenue(matchQuery = {}, dateFrom, dateTo) {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const match = {
    ...matchQuery,
    status: { $in: ['approved', 'completed'] },
    createdAt: { $gte: dateFrom ? new Date(dateFrom) : sixMonthsAgo }
  };

  if (dateTo) match.createdAt.$lte = new Date(dateTo);

  const monthlyRevenue = await Booking.aggregate([
    { $match: match },
    {
      $group: {
        _id: {
          month: { $month: '$createdAt' },
          year: { $year: '$createdAt' }
        },
        revenue: { $sum: '$totalCost' },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ]);

  return monthlyRevenue.map(item => ({
    month: item._id.month,
    year: item._id.year,
    revenue: item.revenue,
    count: item.count
  }));
}

function getEmptyOwnerSummary() {
  return {
    totalMachinery: 0,
    totalBookings: 0,
    pendingBookings: 0,
    approvedBookings: 0,
    completedBookings: 0,
    totalRevenue: 0,
    monthlyRevenue: [],
    recentBookings: [],
    isOwnerView: true
  };
}