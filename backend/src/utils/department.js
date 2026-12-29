export const DEPARTMENT_STATUS = Object.freeze({
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
});

export const DEPARTMENT_STATUS_VALUES = Object.freeze(Object.values(DEPARTMENT_STATUS));

function referenceId(value) {
  if (!value) {
    return null;
  }

  if (typeof value === 'object' && value._id) {
    return String(value._id);
  }

  return String(value);
}

export function serializeDepartment(department) {
  if (!department) {
    return null;
  }

  const source =
    typeof department.toObject === 'function' ? department.toObject() : department;

  return {
    _id: source._id,
    departmentName: source.departmentName,
    departmentCode: source.departmentCode,
    description: source.description || '',
    headOfDepartment: referenceId(source.headOfDepartment),
    location: source.location || '',
    contactNumber: source.contactNumber || '',
    status: source.status,
    createdBy: referenceId(source.createdBy),
    createdAt: source.createdAt,
    updatedAt: source.updatedAt,
  };
}
