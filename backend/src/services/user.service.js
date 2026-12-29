import User from '../models/User.js';
import { HttpError } from '../utils/httpError.js';
import {
  ROLES,
  USER_STATUS,
  canAssignRole,
  canManageUser,
} from '../utils/roles.js';
import { serializeUser } from '../utils/user.js';
import { revokeAllUserRefreshTokens } from './auth.service.js';
import { assertDepartmentAssignable } from './department.service.js';

function validateUserId(userId) {
  if (typeof userId !== 'string' || !/^[a-fA-F0-9]{24}$/.test(userId)) {
    throw new HttpError(422, 'Invalid user id');
  }
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function mapDuplicateKeyError(error) {
  if (!error || error.code !== 11000) {
    return error;
  }

  const duplicateField = Object.keys(error.keyPattern || error.keyValue || {})[0];

  if (duplicateField === 'email') {
    return new HttpError(409, 'A user with this email already exists');
  }

  if (duplicateField === 'role') {
    return new HttpError(409, 'A Super Admin account already exists');
  }

  return new HttpError(409, 'A duplicate record already exists');
}

async function findUserByIdOrThrow(userId) {
  validateUserId(userId);

  const user = await User.findById(userId);

  if (!user) {
    throw new HttpError(404, 'User not found');
  }

  return user;
}

export async function createUser(actor, payload) {
  if (!canAssignRole(actor.role, payload.role)) {
    throw new HttpError(403, 'You do not have permission to assign this role');
  }

  if (payload.role === ROLES.SUPER_ADMIN) {
    const existingSuperAdmin = await User.exists({ role: ROLES.SUPER_ADMIN });

    if (existingSuperAdmin) {
      throw new HttpError(409, 'A Super Admin account already exists');
    }
  }

  if (payload.department) {
    await assertDepartmentAssignable(payload.department);
  }

  const existingEmail = await User.exists({ email: payload.email });

  if (existingEmail) {
    throw new HttpError(409, 'A user with this email already exists');
  }

  try {
    const user = await User.create({
      fullName: payload.fullName,
      email: payload.email,
      password: payload.password,
      phone: payload.phone,
      role: payload.role,
      department: payload.department ?? null,
      profileImage: payload.profileImage,
      status: payload.status,
    });

    return serializeUser(user);
  } catch (error) {
    throw mapDuplicateKeyError(error);
  }
}

export async function listUsers(query) {
  const { page, limit, search, role, status } = query;
  const filter = {};

  if (role) {
    filter.role = role;
  }

  if (status) {
    filter.status = status;
  }

  if (search) {
    const searchPattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [
      { fullName: searchPattern },
      { email: searchPattern },
      { phone: searchPattern },
    ];
  }

  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  return {
    users: users.map(serializeUser),
    pagination: {
      page,
      limit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / limit),
    },
  };
}

export async function getUserById(userId) {
  const user = await findUserByIdOrThrow(userId);
  return serializeUser(user);
}

export async function updateUser(actor, userId, payload) {
  const targetUser = await findUserByIdOrThrow(userId);
  const isSelf = String(targetUser._id) === String(actor._id);
  const roleChanged = payload.role !== undefined && payload.role !== targetUser.role;

  if (isSelf) {
    if (roleChanged) {
      throw new HttpError(403, 'You cannot change your own role');
    }
  } else {
    if (!canManageUser(actor.role, targetUser.role)) {
      throw new HttpError(403, 'You do not have permission to manage this user');
    }

    if (roleChanged && !canAssignRole(actor.role, payload.role)) {
      throw new HttpError(403, 'You do not have permission to assign this role');
    }
  }

  if (roleChanged && payload.role === ROLES.SUPER_ADMIN) {
    const existingSuperAdmin = await User.exists({
      role: ROLES.SUPER_ADMIN,
      _id: { $ne: targetUser._id },
    });

    if (existingSuperAdmin) {
      throw new HttpError(409, 'A Super Admin account already exists');
    }
  }

  if (payload.email !== undefined && payload.email !== targetUser.email) {
    const existingEmail = await User.exists({
      email: payload.email,
      _id: { $ne: targetUser._id },
    });

    if (existingEmail) {
      throw new HttpError(409, 'A user with this email already exists');
    }
  }

  if (payload.department !== undefined) {
    const incomingDepartmentId = payload.department
      ? String(payload.department)
      : null;
    const currentDepartmentId = targetUser.department
      ? String(targetUser.department)
      : null;

    if (
      incomingDepartmentId !== null &&
      incomingDepartmentId !== currentDepartmentId
    ) {
      await assertDepartmentAssignable(incomingDepartmentId);
    }
  }

  const updatableFields = [
    'fullName',
    'email',
    'phone',
    'role',
    'department',
    'profileImage',
  ];

  for (const field of updatableFields) {
    if (payload[field] !== undefined) {
      targetUser[field] = payload[field];
    }
  }

  try {
    await targetUser.save();
  } catch (error) {
    throw mapDuplicateKeyError(error);
  }

  if (roleChanged) {
    await revokeAllUserRefreshTokens(targetUser._id);
  }

  return serializeUser(targetUser);
}

export async function updateUserStatus(actor, userId, status) {
  const targetUser = await findUserByIdOrThrow(userId);

  if (String(targetUser._id) === String(actor._id)) {
    throw new HttpError(403, 'You cannot change your own account status');
  }

  if (!canManageUser(actor.role, targetUser.role)) {
    throw new HttpError(403, 'You do not have permission to manage this user');
  }

  if (targetUser.status === status) {
    return serializeUser(targetUser);
  }

  targetUser.status = status;

  try {
    await targetUser.save();
  } catch (error) {
    throw mapDuplicateKeyError(error);
  }

  if (status === USER_STATUS.INACTIVE) {
    await revokeAllUserRefreshTokens(targetUser._id);
  }

  return serializeUser(targetUser);
}
