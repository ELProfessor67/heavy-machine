import { reportService } from '../service/report.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getSummary = asyncHandler(async (req, res) => {
  const summary = await reportService.getSummary(req.user._id, req.user.role);
  res.json(summary);
});

export const getOwnerSummary = asyncHandler(async (req, res) => {
  const { dateFrom, dateTo } = req.query;
  const summary = await reportService.getOwnerSummary(req.user._id, dateFrom, dateTo);
  res.json(summary);
});

export const getRevenueReport = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const report = await reportService.getRevenueReport(startDate, endDate, req.user._id, req.user.role);
  res.json(report);
});

export const getMachineryReport = asyncHandler(async (req, res) => {
  const report = await reportService.getMachineryReport(req.user._id, req.user.role);
  res.json(report);
});