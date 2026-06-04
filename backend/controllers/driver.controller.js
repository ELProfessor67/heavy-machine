import { User } from '../service/models/user.model.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Get all drivers
export const getAllDrivers = asyncHandler(async (req, res) => {
  const { city, available } = req.query;
  const query = { role: 'driver', isActive: true };

  if (city) {
    query.city = { $regex: city, $options: 'i' };
  }

  if (available !== undefined) {
    query.isAvailable = available === 'true';
  }

  const drivers = await User.find(query)
    .select('-passwordHash')
    .sort({ createdAt: -1 })
    .lean();

  res.json({ data: drivers, total: drivers.length });
});

// Get nearby drivers (based on city or lat/lng)
export const getNearbyDrivers = asyncHandler(async (req, res) => {
  const { city, lat, lng } = req.query;

  const query = { role: 'driver', isActive: true, isAvailable: true };

  if (city) {
    query.city = { $regex: city, $options: 'i' };
  }

  const drivers = await User.find(query)
    .select('name phone city address vehicleType location isAvailable')
    .lean();

  // If lat/lng provided, sort by distance
  if (lat && lng) {
    const userLat = parseFloat(lat);
    const userLng = parseFloat(lng);

    drivers.sort((a, b) => {
      const distA = getDistance(userLat, userLng, a.location?.lat, a.location?.lng);
      const distB = getDistance(userLat, userLng, b.location?.lat, b.location?.lng);
      return distA - distB;
    });
  }

  res.json({ data: drivers });
});

// Update driver availability
export const updateAvailability = asyncHandler(async (req, res) => {
  const { isAvailable } = req.body;

  if (req.user.role !== 'driver') {
    return res.status(403).json({ message: 'Only drivers can update availability' });
  }

  const driver = await User.findByIdAndUpdate(
    req.user._id,
    { isAvailable },
    { new: true }
  ).select('-passwordHash');

  res.json(driver);
});

// Get driver by ID
export const getDriverById = asyncHandler(async (req, res) => {
  const driver = await User.findOne({ _id: req.params.id, role: 'driver' })
    .select('name phone city address vehicleType isAvailable location')
    .lean();

  if (!driver) {
    return res.status(404).json({ message: 'Driver not found' });
  }

  res.json(driver);
});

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
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
