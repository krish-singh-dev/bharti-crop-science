import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import { clearAuthCookie, setAuthCookie, signAuthToken } from '../middleware/auth.js';

export async function login(req, res) {
  const { identifier, password } = req.body;
  const trimmed = identifier.trim();

  const user = await User.findOne({
    $or: [
      { email: trimmed.toLowerCase() },
      { employeeId: trimmed.toUpperCase() },
    ],
  }).select('+passwordHash');

  if (!user) {
    throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
  }

  if (!user.isActive) {
    throw new AppError('Account is deactivated. Contact administrator.', 403, 'ACCOUNT_DEACTIVATED');
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
  }

  const token = signAuthToken(user);
  setAuthCookie(res, token);

  const safeUser = user.toJSON();
  return sendSuccess(res, { user: safeUser }, 'Logged in successfully');
}

export async function logout(_req, res) {
  clearAuthCookie(res);
  return sendSuccess(res, null, 'Logged out successfully');
}

export async function getMe(req, res) {
  return sendSuccess(res, { user: req.user.toJSON() }, 'Current user fetched');
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+passwordHash');

  const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isMatch) {
    throw new AppError('Current password is incorrect', 400, 'INVALID_PASSWORD');
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  await user.save();

  return sendSuccess(res, null, 'Password updated successfully');
}
