import { User } from './models/user.model.js';
import { Booking } from './models/booking.model.js';

export const userService = {
  async getAllUsers(filters = {}) {
    const { search, role, status, page = 1, limit = 10 } = filters;

    const query = {};

    if (role && role !== 'All') {
      query.role = role.toLowerCase();
    }

    if (status === 'active') {
      query.isActive = true;
    } else if (status === 'suspended') {
      query.isActive = false;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find(query)
        .select('-passwordHash')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(query)
    ]);

    // Get booking counts for each user
    const userIds = users.map(u => u._id);
    const bookingCounts = await Booking.aggregate([
      { $match: { customerId: { $in: userIds } } },
      { $group: { _id: '$customerId', count: { $sum: 1 } } }
    ]);

    const countMap = bookingCounts.reduce((acc, item) => {
      acc[item._id.toString()] = item.count;
      return acc;
    }, {});

    const usersWithCounts = users.map(user => ({
      ...user,
      bookingCount: countMap[user._id.toString()] || 0
    }));

    return {
      data: usersWithCounts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  },

  async getUserById(id) {
    const user = await User.findById(id).select('-passwordHash').lean();
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    const bookingCount = await Booking.countDocuments({ customerId: id });
    return { ...user, bookingCount };
  },

  async updateUser(id, data) {
    const user = await User.findById(id);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    // Update allowed fields
    const allowedFields = ['name', 'phone', 'avatarUrl', 'isActive'];
    allowedFields.forEach(field => {
      if (data[field] !== undefined) {
        user[field] = data[field];
      }
    });

    await user.save();
    return user.toJSON();
  },

  async toggleUserStatus(id) {
    const user = await User.findById(id);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    user.isActive = !user.isActive;
    await user.save();
    return user.toJSON();
  },

  async getStats() {
    const [total, customers, owners, active, suspended] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'owner' }),
      User.countDocuments({ isActive: true }),
      User.countDocuments({ isActive: false })
    ]);

    return { total, customers, owners, active, suspended };
  }
};