import { authService } from '../service/auth.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate, registerValidation, loginValidation } from '../utils/validate.js';

export const register = [
  validate(registerValidation),
  asyncHandler(async (req, res) => {
    const { name, email, password, role, phone } = req.body;
    const result = await authService.register({ name, email, password, role, phone });
    res.status(201).json(result);
  })
];

export const login = [
  validate(loginValidation),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    res.json(result);
  })
];

export const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getMe(req.user._id);
  res.json(user);
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await authService.updateProfile(req.user._id, req.body);
  res.json(user);
});

export const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const result = await authService.changePassword(req.user._id, oldPassword, newPassword);
  res.json(result);
});