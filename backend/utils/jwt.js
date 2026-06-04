import jwt from 'jsonwebtoken';

export const generateToken = (payload, expiresIn = '7d') => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn });
};

export const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

export const generateAccessToken = (user) => {
  return generateToken(
    { id: user._id, email: user.email, role: user.role },
    '24h'
  );
};

export const generateRefreshToken = (user) => {
  return generateToken({ id: user._id }, '7d');
};