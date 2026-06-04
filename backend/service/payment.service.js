import { Payment } from './models/payment.model.js';
import { Booking } from './models/booking.model.js';

export const paymentService = {
  async createPayment(paymentData) {
    return await Payment.create(paymentData);
  },

  async getPaymentById(id) {
    return await Payment.findById(id).populate('bookingId customerId ownerId');
  },

  async getPaymentByCode(code) {
    return await Payment.findOne({ code }).populate('bookingId customerId ownerId');
  },

  async getPayments(filters = {}) {
    const { status, customerId, ownerId, startDate, endDate, page = 1, limit = 10 } = filters;

    const query = {};
    if (status) query.status = status;
    if (customerId) query.customerId = customerId;
    if (ownerId) query.ownerId = ownerId;

    if (startDate || endDate) {
      query.paidAt = {};
      if (startDate) query.paidAt.$gte = new Date(startDate);
      if (endDate) query.paidAt.$lte = new Date(endDate);
    }

    const skip = (page - 1) * limit;
    const [payments, total] = await Promise.all([
      Payment.find(query)
        .populate('bookingId')
        .populate('customerId', 'name email phone')
        .populate('ownerId')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Payment.countDocuments(query)
    ]);

    return {
      data: payments,
      pagination: {
        page,
        pages: Math.ceil(total / limit),
        total
      }
    };
  },

  async updatePaymentStatus(id, status, transactionId) {
    const updateData = { status };
    if (transactionId) updateData.transactionId = transactionId;
    if (status === 'completed') updateData.paidAt = new Date();

    return await Payment.findByIdAndUpdate(id, updateData, { new: true });
  },

  async getPaymentStats() {
    const [totalPayments, completedPayments, pendingPayments, totalRevenue] = await Promise.all([
      Payment.countDocuments(),
      Payment.countDocuments({ status: 'completed' }),
      Payment.countDocuments({ status: 'pending' }),
      Payment.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ])
    ]);

    return {
      totalPayments,
      completedPayments,
      pendingPayments,
      totalRevenue: totalRevenue[0]?.total || 0
    };
  }
};