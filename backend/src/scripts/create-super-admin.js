import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import User from '../models/User.js';
import { ROLES, USER_STATUS } from '../utils/roles.js';
import { normalizeEmail } from '../utils/user.js';

function readSuperAdminConfig() {
  const fullName = process.env.SUPER_ADMIN_NAME?.trim() || '';
  const email = normalizeEmail(process.env.SUPER_ADMIN_EMAIL);
  const password = process.env.SUPER_ADMIN_PASSWORD || '';
  const phone = process.env.SUPER_ADMIN_PHONE?.trim() || '';
  const missingVariables = [];

  if (!fullName) {
    missingVariables.push('SUPER_ADMIN_NAME');
  }

  if (!email) {
    missingVariables.push('SUPER_ADMIN_EMAIL');
  }

  if (!password) {
    missingVariables.push('SUPER_ADMIN_PASSWORD');
  }

  if (missingVariables.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingVariables.join(', ')}`,
    );
  }

  if (fullName.length < 2 || fullName.length > 120) {
    throw new Error('SUPER_ADMIN_NAME must be between 2 and 120 characters');
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    throw new Error('SUPER_ADMIN_EMAIL must be a valid email address');
  }

  if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error(
      'SUPER_ADMIN_PASSWORD must be at least 8 characters and at most 72 bytes',
    );
  }

  if (phone.length > 20) {
    throw new Error('SUPER_ADMIN_PHONE cannot exceed 20 characters');
  }

  return {
    fullName,
    email,
    password,
    phone,
  };
}

async function createSuperAdmin() {
  const config = readSuperAdminConfig();

  await connectDatabase();

  const existingSuperAdmin = await User.findOne({ role: ROLES.SUPER_ADMIN }).select(
    'email',
  );

  if (existingSuperAdmin) {
    console.log(`Super Admin already exists: ${existingSuperAdmin.email}`);
    return;
  }

  const existingEmail = await User.findOne({ email: config.email }).select('email');

  if (existingEmail) {
    throw new Error('A user with this email already exists');
  }

  const superAdmin = await User.create({
    fullName: config.fullName,
    email: config.email,
    password: config.password,
    phone: config.phone,
    role: ROLES.SUPER_ADMIN,
    status: USER_STATUS.ACTIVE,
  });

  console.log(
    `Super Admin created successfully: ${superAdmin.email} (${superAdmin._id})`,
  );
}

try {
  await createSuperAdmin();
} catch (error) {
  console.error(`Failed to create Super Admin: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect().catch(() => {});
}
