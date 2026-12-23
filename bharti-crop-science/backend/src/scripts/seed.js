import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../config/db.js';
import { User } from '../models/User.js';

async function seedAdmin() {
  await connectDB();

  const employeeId = (process.env.SEED_ADMIN_EMP_ID || 'BCS-ADMIN-001').toUpperCase();
  const email = (process.env.SEED_ADMIN_EMAIL || 'admin@bharticrop.local').toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD || 'ChangeMe@12345';

  const existing = await User.findOne({ $or: [{ employeeId }, { email }] });
  if (existing) {
    console.log(`Admin already exists: ${existing.employeeId} (${existing.email})`);
  } else {
    const passwordHash = await bcrypt.hash(password, 12);
    const admin = await User.create({
      employeeId,
      name: process.env.SEED_ADMIN_NAME || 'System Administrator',
      email,
      phone: process.env.SEED_ADMIN_PHONE || '9876543210',
      department: 'Administration',
      passwordHash,
      role: 'admin',
      isActive: true,
    });
    console.log(`Admin created: ${admin.employeeId} (${admin.email})`);
  }

  await disconnectDB();
}

seedAdmin().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
