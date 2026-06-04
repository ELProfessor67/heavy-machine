import { Owner } from './models/owner.model.js';
import { User } from './models/user.model.js';

export const ownerService = {
  async getAllOwners(filters = {}) {
    const { search, verified, page = 1, limit = 10 } = filters;

    const query = {};

    if (search) {
      query.$or = [
        { companyName: { $regex: search, $options: 'i' } },
        { contactEmail: { $regex: search, $options: 'i' } }
      ];
    }

    if (verified !== undefined) {
      query.verified = verified === 'true';
    }

    const skip = (page - 1) * limit;

    const [owners, total] = await Promise.all([
      Owner.find(query)
        .populate('userId', 'name email phone isActive createdAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Owner.countDocuments(query)
    ]);

    return {
      data: owners,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  },

  async getOwnerById(id) {
    const owner = await Owner.findById(id)
      .populate('userId', 'name email phone isActive createdAt')
      .lean();

    if (!owner) {
      const error = new Error('Owner not found');
      error.statusCode = 404;
      throw error;
    }

    return owner;
  },

  async getOwnerByUserId(userId) {
    const owner = await Owner.findOne({ userId })
      .populate('userId', 'name email phone isActive createdAt')
      .lean();

    if (!owner) {
      const error = new Error('Owner profile not found');
      error.statusCode = 404;
      throw error;
    }

    return owner;
  },

  async updateOwner(id, data, userId, userRole) {
    const owner = await Owner.findById(id);
    if (!owner) {
      const error = new Error('Owner not found');
      error.statusCode = 404;
      throw error;
    }

    // Check ownership or admin
    if (userRole !== 'admin' && owner.userId.toString() !== userId) {
      const error = new Error('Not authorized to update this owner profile');
      error.statusCode = 403;
      throw error;
    }

    // Update allowed fields
    const allowedFields = ['companyName', 'contactEmail', 'phone', 'address'];
    allowedFields.forEach(field => {
      if (data[field] !== undefined) {
        owner[field] = data[field];
      }
    });

    await owner.save();
    return owner.populate('userId', 'name email phone isActive createdAt');
  },

  async verifyOwner(id) {
    const owner = await Owner.findById(id);
    if (!owner) {
      const error = new Error('Owner not found');
      error.statusCode = 404;
      throw error;
    }

    owner.verified = true;
    await owner.save();
    return owner.populate('userId', 'name email phone isActive createdAt');
  },

  async getStats() {
    const [total, verified, unverified] = await Promise.all([
      Owner.countDocuments(),
      Owner.countDocuments({ verified: true }),
      Owner.countDocuments({ verified: false })
    ]);

    return { total, verified, unverified };
  }
};