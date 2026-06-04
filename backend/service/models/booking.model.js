import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Customer ID is required']
  },
  machineryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Machinery',
    required: [true, 'Machinery ID is required']
  },
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Owner',
    required: [true, 'Owner ID is required']
  },
  // Assigned driver
  driverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  driverAssigned: {
    type: Boolean,
    default: false
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required']
  },
  endDate: {
    type: Date,
    required: [true, 'End date is required']
  },
  totalDays: {
    type: Number,
    required: true,
    min: 1
  },
  totalCost: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'completed', 'cancelled'],
    default: 'pending'
  },
  notes: {
    type: String,
    default: ''
  },
  deliveryAddress: {
    type: String,
    default: ''
  },
  isPaid: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes
bookingSchema.index({ customerId: 1 });
bookingSchema.index({ machineryId: 1 });
bookingSchema.index({ ownerId: 1 });
bookingSchema.index({ driverId: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ startDate: 1 });
bookingSchema.index({ endDate: 1 });
bookingSchema.index({ createdAt: -1 });

// Generate booking code before validation
bookingSchema.pre('validate', async function(next) {
  if (!this.code) {
    const count = await mongoose.model('Booking').countDocuments();
    this.code = `BK-${10000 + count + 1}`;
  }
  next();
});

// Calculate total days before saving
bookingSchema.pre('save', function(next) {
  if (this.startDate && this.endDate) {
    const start = new Date(this.startDate);
    const end = new Date(this.endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    this.totalDays = diffDays || 1;
  }
  next();
});

export const Booking = mongoose.model('Booking', bookingSchema);