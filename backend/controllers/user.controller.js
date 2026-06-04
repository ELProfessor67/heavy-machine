import { userService } from '../service/user.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getUsers = asyncHandler(async (req, res) => {
  const { search, role, status, page, limit } = req.query;
  const result = await userService.getAllUsers({
    search,
    role,
    status,
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 10
  });
  res.json(result);
});

export const getUserById = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id);
  res.json(user);
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await userService.updateUser(req.params.id, req.body);
  res.json(user);
});

export const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await userService.toggleUserStatus(req.params.id);
  res.json(user);
});

export const getUserStats = asyncHandler(async (req, res) => {
  const stats = await userService.getStats();
  res.json(stats);
});