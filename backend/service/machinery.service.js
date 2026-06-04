import { Machinery } from './models/machinery.model.js';
import { Owner } from './models/owner.model.js';

export const machineryService = {
  async getAllMachinery(filters = {}) {
    const {
      category,
      search,
      availability,
      ownerId,
      condition,
      minPrice,
      maxPrice,
      minRating,
      page = 1,
      limit = 10
    } = filters;

    const query = { isActive: true };

    if (category && category !== 'All') {
      query.category = category;
    }

    if (availability) {
      query.availability = availability;
    }

    if (ownerId) {
      query.ownerId = ownerId;
    }

    if (condition && condition !== 'All') {
      query.condition = condition;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      query.dailyRate = {};
      if (minPrice !== undefined) query.dailyRate.$gte = Number(minPrice);
      if (maxPrice !== undefined) query.dailyRate.$lte = Number(maxPrice);
    }

    if (minRating !== undefined) {
      query.rating = { $gte: Number(minRating) };
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;

    const [machinery, total] = await Promise.all([
      Machinery.find(query)
        .populate('ownerId', 'companyName verified phone')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Machinery.countDocuments(query)
    ]);

    return {
      data: machinery,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  },

  async getMachineryById(id) {
    const machinery = await Machinery.findById(id)
      .populate('ownerId', 'companyName contactEmail phone verified address')
      .lean();

    if (!machinery) {
      const error = new Error('Machinery not found');
      error.statusCode = 404;
      throw error;
    }

    return machinery;
  },

  async createMachinery(data, userId) {
    // Find owner by userId
    const owner = await Owner.findOne({ userId });
    if (!owner) {
      const error = new Error('Owner profile not found. Please complete your owner registration.');
      error.statusCode = 404;
      throw error;
    }

    const { images, imageUrl, ...rest } = data;

    // Handle images array
    const imagesList = images || (imageUrl ? [imageUrl] : []);

    const machinery = new Machinery({
      ...rest,
      ownerId: owner._id,
      images: imagesList,
      imageUrl: imagesList[0] || ''
    });

    await machinery.save();

    // Update owner's machinery count
    await Owner.findByIdAndUpdate(owner._id, {
      $inc: { totalMachinery: 1 }
    });

    return machinery.populate('ownerId', 'companyName verified');
  },

  async updateMachinery(id, data, userId, userRole) {
    const machinery = await Machinery.findById(id);
    if (!machinery) {
      const error = new Error('Machinery not found');
      error.statusCode = 404;
      throw error;
    }

    // Check ownership or admin
    if (userRole !== 'admin') {
      const owner = await Owner.findOne({ userId });
      if (!owner || machinery.ownerId.toString() !== owner._id.toString()) {
        const error = new Error('Not authorized to update this machinery');
        error.statusCode = 403;
        throw error;
      }
    }

    // Update allowed fields
    const allowedFields = ['name', 'category', 'dailyRate', 'availability', 'images', 'imageUrl', 'description', 'specifications', 'location', 'condition', 'stock'];
    allowedFields.forEach(field => {
      if (data[field] !== undefined) {
        machinery[field] = data[field];
      }
    });

    // Sync imageUrl with first image
    if (machinery.images && machinery.images.length > 0) {
      machinery.imageUrl = machinery.images[0];
    }

    await machinery.save();
    return machinery.populate('ownerId', 'companyName verified');
  },

  async deleteMachinery(id, userId, userRole) {
    const machinery = await Machinery.findById(id);
    if (!machinery) {
      const error = new Error('Machinery not found');
      error.statusCode = 404;
      throw error;
    }

    // Check ownership or admin
    if (userRole !== 'admin') {
      const owner = await Owner.findOne({ userId });
      if (!owner || machinery.ownerId.toString() !== owner._id.toString()) {
        const error = new Error('Not authorized to delete this machinery');
        error.statusCode = 403;
        throw error;
      }
    }

    // Soft delete
    machinery.isActive = false;
    await machinery.save();

    // Update owner's machinery count
    await Owner.findByIdAndUpdate(machinery.ownerId, {
      $inc: { totalMachinery: -1 }
    });

    return { message: 'Machinery deleted successfully' };
  },

  async getCategories() {
    return ['All', 'Excavators', 'Cranes', 'Bulldozers', 'Forklifts', 'Loaders', 'DumpTrucks', 'Tractors', 'Mixers', 'Generators', 'Compressors'];
  },

  async getStats(ownerId) {
    const query = { isActive: true };
    if (ownerId) query.ownerId = ownerId;

    const [total, available, unavailable] = await Promise.all([
      Machinery.countDocuments(query),
      Machinery.countDocuments({ ...query, availability: 'available' }),
      Machinery.countDocuments({ ...query, availability: 'unavailable' })
    ]);

    return { total, available, unavailable };
  },

  async addRating(machineryId, rating) {
    const machinery = await Machinery.findById(machineryId);
    if (!machinery) return;

    const newCount = machinery.ratingCount + 1;
    const newRating = ((machinery.rating * machinery.ratingCount) + rating) / newCount;

    machinery.rating = Math.round(newRating * 10) / 10;
    machinery.ratingCount = newCount;
    await machinery.save();

    return machinery;
  }
};