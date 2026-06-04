import { machineryService } from '../service/machinery.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate, machineryValidation, paginationValidation } from '../utils/validate.js';

export const getMachinery = [
  asyncHandler(async (req, res) => {
    const { category, search, availability, ownerId, condition, minPrice, maxPrice, minRating, page, limit } = req.query;
    const result = await machineryService.getAllMachinery({
      category,
      search,
      availability,
      ownerId,
      condition,
      minPrice,
      maxPrice,
      minRating,
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 10
    });
    res.json(result);
  })
];

export const getMachineryById = asyncHandler(async (req, res) => {
  const machinery = await machineryService.getMachineryById(req.params.id);
  res.json(machinery);
});

export const createMachinery = [
  validate(machineryValidation),
  asyncHandler(async (req, res) => {
    const machinery = await machineryService.createMachinery(req.body, req.user._id);
    res.status(201).json(machinery);
  })
];

export const updateMachinery = asyncHandler(async (req, res) => {
  const machinery = await machineryService.updateMachinery(
    req.params.id,
    req.body,
    req.user._id,
    req.user.role
  );
  res.json(machinery);
});

export const deleteMachinery = asyncHandler(async (req, res) => {
  await machineryService.deleteMachinery(req.params.id, req.user._id, req.user.role);
  res.json({ message: 'Machinery deleted successfully' });
});

export const getCategories = asyncHandler(async (req, res) => {
  const categories = await machineryService.getCategories();
  res.json(categories);
});

export const getMachineryStats = asyncHandler(async (req, res) => {
  // For owner, pass their userId so we can look up owner profile
  const ownerId = req.user?.role === 'owner' ? req.user._id : undefined;
  const stats = await machineryService.getStats(ownerId);
  res.json(stats);
});