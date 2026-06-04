import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

dotenv.config();

// Models
import { User } from './service/models/user.model.js';
import { Owner } from './service/models/owner.model.js';
import { Machinery } from './service/models/machinery.model.js';
import { Booking } from './service/models/booking.model.js';

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected for seeding');
  } catch (error) {
    console.error('MongoDB Connection Error:', error);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Owner.deleteMany({});
    await Machinery.deleteMany({});
    await Booking.deleteMany({});
    console.log('Cleared existing data');

    // Create Admin User
    const admin = await User.create({
      name: 'Rahul Sharma',
      email: 'admin@heavyrent.io',
      passwordHash: await bcrypt.hash('admin123', 10),
      role: 'admin',
      phone: '+91 1700 000 001',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200'
    });
    console.log('Created admin user');

    // Create Owner Users
    const ownerUser1 = await User.create({
      name: 'Rajesh Patel',
      email: 'owner1@heavyrent.io',
      passwordHash: await bcrypt.hash('owner123', 10),
      role: 'owner',
      phone: '+91 1700 000 002'
    });

    const ownerUser2 = await User.create({
      name: 'Priya Sharma',
      email: 'owner2@heavyrent.io',
      passwordHash: await bcrypt.hash('owner123', 10),
      role: 'owner',
      phone: '+91 1700 000 003'
    });

    const ownerUser3 = await User.create({
      name: 'Vikram Singh',
      email: 'owner3@heavyrent.io',
      passwordHash: await bcrypt.hash('owner123', 10),
      role: 'owner',
      phone: '+91 1700 000 004'
    });
    console.log('Created owner users');

    // Create Owner Profiles
    const owner1 = await Owner.create({
      userId: ownerUser1._id,
      companyName: 'BuildPro Rentals',
      contactEmail: 'owner1@heavyrent.io',
      phone: '+91 1700 000 002',
      verified: true,
      rating: 4.8,
      totalMachinery: 0
    });

    const owner2 = await Owner.create({
      userId: ownerUser2._id,
      companyName: 'Skyline Equip Co.',
      contactEmail: 'owner2@heavyrent.io',
      phone: '+91 1700 000 003',
      verified: true,
      rating: 4.5,
      totalMachinery: 0
    });

    const owner3 = await Owner.create({
      userId: ownerUser3._id,
      companyName: 'EarthMovers Ltd.',
      contactEmail: 'owner3@heavyrent.io',
      phone: '+91 1700 000 004',
      verified: true,
      rating: 4.7,
      totalMachinery: 0
    });
    console.log('Created owner profiles');

    // Create Machinery
    const machineryData = [
      {
        code: 'MCH-1042',
        name: 'CAT 320 Excavator',
        category: 'Excavators',
        ownerId: owner1._id,
        dailyRate: 480,
        availability: 'available',
        imageUrl: 'https://images.unsplash.com/photo-1768678123167-4c8347817f10?w=400',
        description: 'High-performance hydraulic excavator suitable for heavy-duty construction work.',
        location: 'Uttar Pradesh, India'
      },
      {
        code: 'MCH-1043',
        name: 'Liebherr Tower Crane',
        category: 'Cranes',
        ownerId: owner2._id,
        dailyRate: 1250,
        availability: 'unavailable',
        imageUrl: 'https://images.unsplash.com/photo-1643308012242-704341800ef3?w=400',
        description: 'Professional tower crane for high-rise construction projects.',
        location: 'Uttar Pradesh, India'
      },
      {
        code: 'MCH-1044',
        name: 'Komatsu D65 Bulldozer',
        category: 'Bulldozers',
        ownerId: owner3._id,
        dailyRate: 620,
        availability: 'available',
        imageUrl: 'https://images.unsplash.com/photo-1737470548178-b389c450b8f0?w=400',
        description: 'Powerful bulldozer for earthmoving and site clearing.',
        location: 'Uttar Pradesh, India'
      },
      {
        code: 'MCH-1045',
        name: 'Toyota 8FGU25 Forklift',
        category: 'Forklifts',
        ownerId: owner1._id,
        dailyRate: 180,
        availability: 'available',
        imageUrl: 'https://images.unsplash.com/photo-1645736315000-6f788915923b?w=400',
        description: 'Reliable forklift for warehouse and material handling.',
        location: 'Uttar Pradesh, India'
      },
      {
        code: 'MCH-1046',
        name: 'Volvo L120 Wheel Loader',
        category: 'Loaders',
        ownerId: owner1._id,
        dailyRate: 540,
        availability: 'unavailable',
        imageUrl: 'https://images.unsplash.com/photo-1617993200403-7d241cfcbab9?w=400',
        description: 'Efficient wheel loader for loading and material handling.',
        location: 'Uttar Pradesh, India'
      },
      {
        code: 'MCH-1047',
        name: 'CAT 745 Dump Truck',
        category: 'DumpTrucks',
        ownerId: owner3._id,
        dailyRate: 890,
        availability: 'available',
        imageUrl: 'https://images.unsplash.com/photo-1701637657912-9e23e32155d1?w=400',
        description: 'Heavy-duty articulated dump truck for large-scale earthmoving.',
        location: 'Uttar Pradesh, India'
      }
    ];

    const machinery = await Machinery.insertMany(machineryData);
    console.log('Created machinery');

    // Update owner machinery counts
    await Owner.findByIdAndUpdate(owner1._id, { totalMachinery: 3 });
    await Owner.findByIdAndUpdate(owner2._id, { totalMachinery: 1 });
    await Owner.findByIdAndUpdate(owner3._id, { totalMachinery: 2 });
    console.log('Updated owner machinery counts');

    // Create Customer Users
    const customerUser1 = await User.create({
      name: 'Arjun Das',
      email: 'rafiul.k@gmail.com',
      passwordHash: await bcrypt.hash('customer123', 10),
      role: 'customer',
      phone: '+91 1711 245 678',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200'
    });

    const customerUser2 = await User.create({
      name: 'Neha Gupta',
      email: 'sadia.ahmed@outlook.com',
      passwordHash: await bcrypt.hash('customer123', 10),
      role: 'customer',
      phone: '+91 1822 119 034',
      avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200'
    });

    const customerUser3 = await User.create({
      name: 'Sanjay Verma',
      email: 'tanvir.h@gmail.com',
      passwordHash: await bcrypt.hash('customer123', 10),
      role: 'customer',
      phone: '+91 1933 770 221',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200'
    });
    console.log('Created customer users');

    // Create Bookings
    const bookings = [
      {
        code: 'BK-10248',
        customerId: customerUser1._id,
        machineryId: machinery[0]._id,
        ownerId: owner1._id,
        startDate: new Date('2025-01-04'),
        endDate: new Date('2025-01-09'),
        totalDays: 5,
        totalCost: 2400,
        status: 'completed',
        notes: 'Construction project in DLF Phase 3'
      },
      {
        code: 'BK-10247',
        customerId: customerUser2._id,
        machineryId: machinery[2]._id,
        ownerId: owner3._id,
        startDate: new Date('2025-01-06'),
        endDate: new Date('2025-01-08'),
        totalDays: 2,
        totalCost: 1240,
        status: 'pending',
        notes: 'Site clearing work'
      },
      {
        code: 'BK-10246',
        customerId: customerUser3._id,
        machineryId: machinery[3]._id,
        ownerId: owner1._id,
        startDate: new Date('2024-12-28'),
        endDate: new Date('2025-01-05'),
        totalDays: 8,
        totalCost: 1440,
        status: 'completed',
        notes: 'Warehouse relocation'
      },
      {
        code: 'BK-10245',
        customerId: customerUser1._id,
        machineryId: machinery[1]._id,
        ownerId: owner2._id,
        startDate: new Date('2025-01-02'),
        endDate: new Date('2025-01-12'),
        totalDays: 10,
        totalCost: 12500,
        status: 'approved',
        notes: 'High-rise construction project'
      }
    ];

    await Booking.insertMany(bookings);
    console.log('Created bookings');

    console.log('\n✅ Seed completed successfully!');
    console.log('\nTest Accounts:');
    console.log('Admin: admin@heavyrent.io / admin123');
    console.log('Owner: owner1@heavyrent.io / owner123');
    console.log('Customer: rafiul.k@gmail.com / customer123');

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

connectDB().then(seedData);