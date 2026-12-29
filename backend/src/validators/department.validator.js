import { z } from 'zod';
import {
  DEPARTMENT_STATUS,
  DEPARTMENT_STATUS_VALUES,
} from '../utils/department.js';

const objectIdPattern = /^[a-fA-F0-9]{24}$/;

const headOfDepartmentSchema = z
  .union([
    z.string().trim().regex(objectIdPattern, 'Invalid head of department id'),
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

const contactNumberSchema = z
  .string()
  .trim()
  .max(20, 'Contact number cannot exceed 20 characters')
  .refine(
    (value) => value === '' || /^[0-9+\-() ]{5,20}$/.test(value),
    'Contact number must be a valid phone number',
  );

const statusQuerySchema = z
  .union([z.enum(DEPARTMENT_STATUS_VALUES), z.literal('')])
  .optional()
  .transform((value) => (value === '' || value === undefined ? undefined : value));

const locationQuerySchema = z
  .string()
  .trim()
  .max(150, 'Location filter cannot exceed 150 characters')
  .optional()
  .transform((value) => (value === '' || value === undefined ? undefined : value));

const sortBySchema = z
  .union([z.enum(['departmentName', 'createdAt']), z.literal('')])
  .optional()
  .transform((value) => value || 'createdAt');

const sortOrderSchema = z
  .union([z.enum(['asc', 'desc']), z.literal('')])
  .optional()
  .transform((value) => value || 'desc');

export const createDepartmentSchema = z.object({
  departmentName: z
    .string()
    .trim()
    .min(2, 'Department name must be at least 2 characters')
    .max(100, 'Department name cannot exceed 100 characters'),
  departmentCode: z
    .string()
    .trim()
    .min(2, 'Department code must be at least 2 characters')
    .max(30, 'Department code cannot exceed 30 characters')
    .regex(
      /^[A-Za-z0-9][A-Za-z0-9_-]*$/,
      'Department code may only contain letters, numbers, hyphens and underscores',
    ),
  description: z
    .string()
    .trim()
    .max(1000, 'Description cannot exceed 1000 characters')
    .optional()
    .default(''),
  headOfDepartment: headOfDepartmentSchema,
  location: z
    .string()
    .trim()
    .max(150, 'Location cannot exceed 150 characters')
    .optional()
    .default(''),
  contactNumber: contactNumberSchema.optional().default(''),
  status: z.enum(DEPARTMENT_STATUS_VALUES).optional().default(DEPARTMENT_STATUS.ACTIVE),
});

export const updateDepartmentSchema = z
  .object({
    departmentName: z
      .string()
      .trim()
      .min(2, 'Department name must be at least 2 characters')
      .max(100, 'Department name cannot exceed 100 characters')
      .optional(),
    departmentCode: z
      .string()
      .trim()
      .min(2, 'Department code must be at least 2 characters')
      .max(30, 'Department code cannot exceed 30 characters')
      .regex(
        /^[A-Za-z0-9][A-Za-z0-9_-]*$/,
        'Department code may only contain letters, numbers, hyphens and underscores',
      )
      .optional(),
    description: z
      .string()
      .trim()
      .max(1000, 'Description cannot exceed 1000 characters')
      .optional(),
    headOfDepartment: headOfDepartmentSchema,
    location: z
      .string()
      .trim()
      .max(150, 'Location cannot exceed 150 characters')
      .optional(),
    contactNumber: contactNumberSchema.optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: 'At least one field is required to update',
  });

export const updateDepartmentStatusSchema = z.object({
  status: z.enum(DEPARTMENT_STATUS_VALUES),
});

export const listDepartmentsQuerySchema = z.object({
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
  status: statusQuerySchema,
  location: locationQuerySchema,
  sortBy: sortBySchema,
  sortOrder: sortOrderSchema,
});
