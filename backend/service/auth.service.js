import { User } from './models/user.model.js';
import { Owner } from './models/owner.model.js';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt.js';

export const authService = {
  async register(userData) {
    const { name, email, password, role = 'customer', phone, address, city, vehicleType } = userData;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      const error = new Error('User with this email already exists');
      error.statusCode = 400;
      throw error;
    }

    // Validate role
    const allowedRoles = ['customer', 'owner', 'driver'];
    if (!allowedRoles.includes(role)) {
      const error = new Error('Invalid role. Must be customer, owner, or driver');
      error.statusCode = 400;
      throw error;
    }

    // Create user
    const user = new User({
      name,
      email,
      passwordHash: password,
      role,
      phone,
      address: address || '',
      city: city || '',
      vehicleType: vehicleType || '',
      isAvailable: role === 'driver' ? true : undefined
    });

    await user.save();

    // If registering as owner, create owner profile
    if (role === 'owner') {
      const owner = new Owner({
        userId: user._id,
        companyName: name,
        contactEmail: email,
        phone: phone || '',
        address: address || ''
      });
      await owner.save();
    }

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    return {
      user: user.toJSON(),
      accessToken,
      refreshToken
    };
  },

  async login(email, password) {
    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      const error = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }

    // Check if user is active
    if (!user.isActive) {
      const error = new Error('Account is deactivated. Please contact support.');
      error.statusCode = 401;
      throw error;
    }

    // Verify password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      const error = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    return {
      user: user.toJSON(),
      accessToken,
      refreshToken
    };
  },

  async getMe(userId) {
    const user = await User.findById(userId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }
    return user.toJSON();
  },

  async updateProfile(userId, updateData) {
    const user = await User.findById(userId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    // Update allowed fields
    const allowedFields = ['name', 'phone', 'avatarUrl', 'address', 'city', 'vehicleType', 'isAvailable'];
    allowedFields.forEach(field => {
      if (updateData[field] !== undefined) {
        user[field] = updateData[field];
      }
    });

    await user.save();
    return user.toJSON();
  },

  async changePassword(userId, oldPassword, newPassword) {
    const user = await User.findById(userId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    const isMatch = await user.comparePassword(oldPassword);
    if (!isMatch) {
      const error = new Error('Current password is incorrect');
      error.statusCode = 400;
      throw error;
    }

    user.passwordHash = newPassword;
    await user.save();

    return { message: 'Password changed successfully' };
  }
};