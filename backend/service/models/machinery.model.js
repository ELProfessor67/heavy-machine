import mongoose from 'mongoose';

const machinerySchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: [true, 'Machinery name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Excavators', 'Cranes', 'Bulldozers', 'Forklifts', 'Loaders', 'DumpTrucks', 'Tractors', 'Mixers', 'Generators', 'Compressors']
  },
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Owner',
    required: [true, 'Owner ID is required']
  },
  dailyRate: {
    type: Number,
    required: [true, 'Daily rate is required'],
    min: [0, 'Daily rate cannot be negative']
  },
  currency: {
    type: String,
    default: 'INR'
  },
  availability: {
    type: String,
    enum: ['available', 'unavailable'],
    default: 'available'
  },
  // Multiple images support
  images: {
    type: [String],
    default: []
  },
  // Legacy single image (kept for compatibility)
  imageUrl: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  // Condition status
  condition: {
    type: String,
    enum: ['excellent', 'good', 'fair', 'poor'],
    default: 'good'
  },
  // Stock / number of units available
  stock: {
    type: Number,
    default: 1,
    min: 0
  },
  // Rating
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  ratingCount: {
    type: Number,
    default: 0
  },
  specifications: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  location: {
    type: String,
    default: ''
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for searching and filtering
machinerySchema.index({ name: 'text', code: 'text', description: 'text' });
machinerySchema.index({ category: 1 });
machinerySchema.index({ availability: 1 });
machinerySchema.index({ ownerId: 1 });
machinerySchema.index({ dailyRate: 1 });
machinerySchema.index({ condition: 1 });
machinerySchema.index({ rating: -1 });

// Generate machinery code before validation
machinerySchema.pre('validate', async function(next) {
  if (!this.code) {
    const count = await mongoose.model('Machinery').countDocuments();
    this.code = `MCH-${1000 + count + 1}`;
  }
  // Sync imageUrl with first image
  if (this.images && this.images.length > 0 && !this.imageUrl) {
    this.imageUrl = this.images[0];
  }
  next();
});

export const Machinery = mongoose.model('Machinery', machinerySchema);