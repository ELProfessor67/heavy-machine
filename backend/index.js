import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import connectDB from './utils/db.js';
import authRouter from './routers/auth.router.js';
import machineryRouter from './routers/machinery.router.js';
import bookingRouter from './routers/booking.router.js';
import ownerRouter from './routers/owner.router.js';
import userRouter from './routers/user.router.js';
import reportRouter from './routers/report.router.js';
import paymentRouter from './routers/payment.router.js';
import driverRouter from './routers/driver.router.js';
import { errorHandler } from './utils/error.middleware.js';

dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.use('/api/auth', authRouter);
app.use('/api/machinery', machineryRouter);
app.use('/api/bookings', bookingRouter);
app.use('/api/owners', ownerRouter);
app.use('/api/users', userRouter);
app.use('/api/reports', reportRouter);
app.use('/api/payments', paymentRouter);
app.use('/api/drivers', driverRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'HeavyRent API is running' });
});

// Error handler
app.use(errorHandler);

// Connect to DB and start server
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 HeavyRent API running on port ${PORT}`);
  });
}).catch((err) => {
  console.error('Failed to connect to database:', err);
  process.exit(1);
});