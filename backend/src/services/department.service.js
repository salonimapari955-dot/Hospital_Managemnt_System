import Department from '../models/Department.js';
import User from '../models/User.js';
import { DEPARTMENT_STATUS, serializeDepartment } from '../utils/department.js';
import { HttpError } from '../utils/httpError.js';
import { ROLES } from '../utils/roles.js';
import { serializeUser } from '../utils/user.js';

const OBJECT_ID_PATTERN = /^[a-fA-F0-9]{24}$/;
const CASE_INSENSITIVE_COLLATION = { locale: 'en', strength: 2 };

function validateDepartmentId(departmentId) {
  if (typeof departmentId !== 'string' || !OBJECT_ID_PATTERN.test(departmentId)) {
    throw new HttpError(422, 'Invalid department id');
  }
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function mapDuplicateDepartmentError(error) {
  if (!error || error.code !== 11000) {
    return error;
  }

  const duplicateField = Object.keys(error.keyPattern || error.keyValue || {})[0];

  if (duplicateField === 'departmentName') {
    return new HttpError(409, 'A department with this name already exists');
  }

  if (duplicateField === 'departmentCode') {
    return new HttpError(409, 'A department with this code already exists');
  }

  return new HttpError(409, 'A duplicate department record already exists');
}

async function assertUniqueDepartmentName(departmentName, excludeId) {
  const query = { departmentName };

  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  const existingDepartment = await Department.findOne(query)
    .collation(CASE_INSENSITIVE_COLLATION)
    .select('_id');

  if (existingDepartment) {
    throw new HttpError(409, 'A department with this name already exists');
  }
}

async function assertUniqueDepartmentCode(departmentCode, excludeId) {
  const query = { departmentCode };

  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  const existingDepartment = await Department.findOne(query)
    .collation(CASE_INSENSITIVE_COLLATION)
    .select('_id');

  if (existingDepartment) {
    throw new HttpError(409, 'A department with this code already exists');
  }
}

async function ensureHeadOfDepartmentExists(headOfDepartment) {
  if (!headOfDepartment) {
    return;
  }

  const userExists = await User.exists({ _id: headOfDepartment });

  if (!userExists) {
    throw new HttpError(422, 'Head of department user not found');
  }
}

async function findDepartmentByIdOrThrow(departmentId) {
  validateDepartmentId(departmentId);

  const department = await Department.findById(departmentId);

  if (!department) {
    throw new HttpError(404, 'Department not found');
  }

  return department;
}

export async function assertDepartmentAssignable(departmentId) {
  if (typeof departmentId !== 'string' || !OBJECT_ID_PATTERN.test(departmentId)) {
    throw new HttpError(422, 'Invalid department id');
  }

  const department = await Department.findById(departmentId).select(
    '_id departmentName status',
  );

  if (!department) {
    throw new HttpError(422, 'Department not found');
  }

  if (department.status !== DEPARTMENT_STATUS.ACTIVE) {
    throw new HttpError(422, 'Department is inactive and cannot be assigned');
  }

  return department;
}

export async function createDepartment(actor, payload) {
  await assertUniqueDepartmentName(payload.departmentName);
  await assertUniqueDepartmentCode(payload.departmentCode);
  await ensureHeadOfDepartmentExists(payload.headOfDepartment);

  try {
    const department = await Department.create({
      departmentName: payload.departmentName,
      departmentCode: payload.departmentCode,
      description: payload.description,
      headOfDepartment: payload.headOfDepartment ?? null,
      location: payload.location,
      contactNumber: payload.contactNumber,
      status: payload.status,
      createdBy: actor._id,
    });

    return serializeDepartment(department);
  } catch (error) {
    throw mapDuplicateDepartmentError(error);
  }
}

export async function listDepartments(query) {
  const { page, limit, search, status, location, sortBy, sortOrder } = query;
  const filter = {};

  if (status) {
    filter.status = status;
  }

  if (location) {
    filter.location = new RegExp(escapeRegex(location), 'i');
  }

  if (search) {
    const searchPattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [
      { departmentName: searchPattern },
      { departmentCode: searchPattern },
    ];
  }

  const sortDirection = sortOrder === 'asc' ? 1 : -1;
  const sort =
    sortBy === 'departmentName'
      ? { departmentName: sortDirection, _id: 1 }
      : { createdAt: sortDirection, _id: sortDirection };
  const skip = (page - 1) * limit;

  const [departments, total] = await Promise.all([
    Department.find(filter).sort(sort).skip(skip).limit(limit),
    Department.countDocuments(filter),
  ]);

  return {
    departments: departments.map(serializeDepartment),
    pagination: {
      page,
      limit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / limit),
    },
  };
}

export async function getDepartmentById(departmentId) {
  const department = await findDepartmentByIdOrThrow(departmentId);
  return serializeDepartment(department);
}

export async function updateDepartment(departmentId, payload) {
  const department = await findDepartmentByIdOrThrow(departmentId);

  if (payload.departmentName !== undefined) {
    await assertUniqueDepartmentName(payload.departmentName, department._id);
  }

  if (payload.departmentCode !== undefined) {
    await assertUniqueDepartmentCode(payload.departmentCode, department._id);
  }

  if (payload.headOfDepartment) {
    await ensureHeadOfDepartmentExists(payload.headOfDepartment);
  }

  const updatableFields = [
    'departmentName',
    'departmentCode',
    'description',
    'headOfDepartment',
    'location',
    'contactNumber',
  ];

  for (const field of updatableFields) {
    if (payload[field] !== undefined) {
      department[field] = payload[field];
    }
  }

  try {
    await department.save();
  } catch (error) {
    throw mapDuplicateDepartmentError(error);
  }

  return serializeDepartment(department);
}

export async function updateDepartmentStatus(departmentId, status) {
  const department = await findDepartmentByIdOrThrow(departmentId);

  if (department.status === status) {
    return serializeDepartment(department);
  }

  department.status = status;
  await department.save();

  return serializeDepartment(department);
}

export async function getDepartmentDoctors(departmentId) {
  const department = await findDepartmentByIdOrThrow(departmentId);

  const doctors = await User.find({
    role: ROLES.DOCTOR,
    department: department._id,
  }).sort({ fullName: 1, _id: 1 });

  return {
    department: serializeDepartment(department),
    doctors: doctors.map(serializeUser),
  };
}
