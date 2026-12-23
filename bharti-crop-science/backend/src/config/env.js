import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT) || 5001,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/bharti_crop_science',
  jwtSecret: process.env.JWT_SECRET || 'dev_secret_change_in_production_min_32_chars',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:5174,http://localhost:5175',
  companyTimezone: process.env.COMPANY_TIMEZONE || 'Asia/Kolkata',
  cookieName: process.env.COOKIE_NAME || 'bcs_token',
};
