import { paymentService } from '../service/payment.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate, createPaymentValidation } from '../utils/validate.js';

export const createPayment = [
  validate(createPaymentValidation),
  asyncHandler(async (req, res) => {
    const payment = await paymentService.createPayment(req.body);
    res.status(201).json(payment);
  })
];

export const getPaymentById = asyncHandler(async (req, res) => {
  const payment = await paymentService.getPaymentById(req.params.id);
  if (!payment) {
    return res.status(404).json({ message: 'Payment not found' });
  }
  res.json(payment);
});

export const getPayments = asyncHandler(async (req, res) => {
  const payments = await paymentService.getPayments(req.query);
  res.json(payments);
});

export const updatePaymentStatus = asyncHandler(async (req, res) => {
  const { status, transactionId } = req.body;
  const payment = await paymentService.updatePaymentStatus(req.params.id, status, transactionId);
  if (!payment) {
    return res.status(404).json({ message: 'Payment not found' });
  }
  res.json(payment);
});

export const getPaymentStats = asyncHandler(async (req, res) => {
  const stats = await paymentService.getPaymentStats();
  res.json(stats);
});