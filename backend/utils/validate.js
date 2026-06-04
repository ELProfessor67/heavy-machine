import { body, param, query, validationResult } from 'express-validator';

export const validate = (validations) => {
  console.log("Here")
  return async (req, res, next) => {
    await Promise.all(validations.map(validation => validation.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    res.status(400).json({
      message: 'Validation Error',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  };
};

export const registerValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role')
    .optional()
    .isIn(['customer', 'owner', 'driver']).withMessage('Role must be customer, owner, or driver')
];

export const loginValidation = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required')
];

export const machineryValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Machinery name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
  body('category')
    .notEmpty().withMessage('Category is required')
    .isIn(['Excavators', 'Cranes', 'Bulldozers', 'Forklifts', 'Loaders', 'DumpTrucks', 'Tractors', 'Mixers', 'Generators', 'Compressors'])
    .withMessage('Invalid category'),
  body('dailyRate')
    .notEmpty().withMessage('Daily rate is required')
    .isNumeric().withMessage('Daily rate must be a number')
    .custom(val => val > 0).withMessage('Daily rate must be positive'),
  body('availability')
    .optional()
    .isIn(['available', 'unavailable']).withMessage('Invalid availability'),
  body('condition')
    .optional()
    .isIn(['excellent', 'good', 'fair', 'poor']).withMessage('Invalid condition'),
  body('stock')
    .optional()
    .isNumeric().withMessage('Stock must be a number'),
  body('images')
    .optional()
    .isArray().withMessage('Images must be an array')
];

export const bookingValidation = [
  body('machineryId')
    .notEmpty().withMessage('Machinery ID is required')
    .isMongoId().withMessage('Invalid machinery ID'),
  body('startDate')
    .notEmpty().withMessage('Start date is required')
    .isISO8601().withMessage('Invalid start date format'),
  body('endDate')
    .notEmpty().withMessage('End date is required')
    .isISO8601().withMessage('Invalid end date format')
    .custom((value, { req }) => {
      return new Date(value) > new Date(req.body.startDate);
    }).withMessage('End date must be after start date'),
  body('notes')
    .optional()
    .isLength({ max: 500 }).withMessage('Notes must be less than 500 characters')
];

export const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer')
    .toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be 1-100')
    .toInt()
];

export const createPaymentValidation = [
  body('bookingId')
    .notEmpty().withMessage('Booking ID is required')
    .isMongoId().withMessage('Invalid booking ID'),
  body('customerId')
    .notEmpty().withMessage('Customer ID is required')
    .isMongoId().withMessage('Invalid customer ID'),
  body('ownerId')
    .notEmpty().withMessage('Owner ID is required')
    .isMongoId().withMessage('Invalid owner ID'),
  body('amount')
    .notEmpty().withMessage('Amount is required')
    .isNumeric().withMessage('Amount must be a number')
    .custom(val => val > 0).withMessage('Amount must be positive'),
  body('method')
    .optional()
    .isIn(['card', 'bank_transfer', 'cash', 'other']).withMessage('Invalid payment method')
];