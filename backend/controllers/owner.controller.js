import { ownerService } from '../service/owner.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { protect, requireRole } from '../utils/auth.middleware.js';

export const getOwners = asyncHandler(async (req, res) => {
  const { search, verified, page, limit } = req.query;
  const result = await ownerService.getAllOwners({
    search,
    verified,
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 10
  });
  res.json(result);
});

export const getOwnerById = asyncHandler(async (req, res) => {
  const owner = await ownerService.getOwnerById(req.params.id);
  res.json(owner);
});

export const updateOwner = asyncHandler(async (req, res) => {
  const owner = await ownerService.updateOwner(req.params.id, req.body, req.user._id, req.user.role);
  res.json(owner);
});

export const verifyOwner = [
  asyncHandler(async (req, res) => {
    const owner = await ownerService.verifyOwner(req.params.id);
    res.json(owner);
  })
];

export const getOwnerStats = asyncHandler(async (req, res) => {
  const stats = await ownerService.getStats();
  res.json(stats);
});