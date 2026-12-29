import { z } from 'zod';
import { ROLE_VALUES, ROLES, USER_STATUS_VALUES, USER_STATUS } from '../utils/roles.js';

const emailSchema = z
  .string()
  .trim()
  .min(1, 'Email is required')
  .max(254, 'Email cannot exceed 254 characters')
  .email('Please provide a valid email address')
  .transform((value) => value.toLowerCase());

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password cannot exceed 72 characters');

const phoneSchema = z
  .string()
  .trim()
  .max(20, 'Phone number cannot exceed 20 characters');

const departmentSchema = z
  .union([
    z.string().trim().regex(/^[a-fA-F0-9]{24}$/, 'Invalid department id'),
    z.literal(''),
    z.null(),
  ])
  .optional()
  .transform((value) => {
    if (value === undefined) {
      return undefined;
    }

    if (value === '' || value === null) {
      return null;
    }

    return value;
  });

const profileImageSchema = z
  .string()
  .trim()
  .max(500, 'Profile image URL cannot exceed 500 characters');

const roleQuerySchema = z
  .union([z.enum(ROLE_VALUES), z.literal('')])
  .optional()
  .transform((value) => (value === '' || value === undefined ? undefined : value));

const statusQuerySchema = z
  .union([z.enum(USER_STATUS_VALUES), z.literal('')])
  .optional()
  .transform((value) => (value === '' || value === undefined ? undefined : value));

export const createUserSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(120, 'Full name cannot exceed 120 characters'),
  email: emailSchema,
  password: passwordSchema,
  phone: phoneSchema.optional().default(''),
  role: z.enum(ROLE_VALUES).optional().default(ROLES.RECEPTIONIST),
  department: departmentSchema,
  profileImage: profileImageSchema.optional().default(''),
  status: z.enum(USER_STATUS_VALUES).optional().default(USER_STATUS.ACTIVE),
});

export const updateUserSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Full name must be at least 2 characters')
      .max(120, 'Full name cannot exceed 120 characters')
      .optional(),
    email: emailSchema.optional(),
    phone: phoneSchema.optional(),
    role: z.enum(ROLE_VALUES).optional(),
    department: departmentSchema,
    profileImage: profileImageSchema.optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: 'At least one field is required to update',
  });

export const updateUserStatusSchema = z.object({
  status: z.enum(USER_STATUS_VALUES),
});

export const listUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1, 'Page must be at least 1').default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1, 'Limit must be at least 1')
    .max(100, 'Limit cannot exceed 100')
    .default(10),
  search: z
    .string()
    .trim()
    .max(120, 'Search term cannot exceed 120 characters')
    .optional()
    .default(''),
  role: roleQuerySchema,
  status: statusQuerySchema,
});
