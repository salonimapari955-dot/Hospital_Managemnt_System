export const ROLES = Object.freeze({
  SUPER_ADMIN: 'SUPER_ADMIN',
  HOSPITAL_ADMIN: 'HOSPITAL_ADMIN',
  DOCTOR: 'DOCTOR',
  RECEPTIONIST: 'RECEPTIONIST',
  NURSE: 'NURSE',
  PHARMACIST: 'PHARMACIST',
  LAB_TECHNICIAN: 'LAB_TECHNICIAN',
  ACCOUNTANT: 'ACCOUNTANT',
  HR_MANAGER: 'HR_MANAGER',
});

export const ROLE_VALUES = Object.freeze(Object.values(ROLES));

export const USER_STATUS = Object.freeze({
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
});

export const USER_STATUS_VALUES = Object.freeze(Object.values(USER_STATUS));

export const ADMIN_ROLES = Object.freeze([ROLES.SUPER_ADMIN, ROLES.HOSPITAL_ADMIN]);

export function isAdminRole(role) {
  return ADMIN_ROLES.includes(role);
}

export function canAssignRole(actorRole, targetRole) {
  if (!ROLE_VALUES.includes(targetRole)) {
    return false;
  }

  if (actorRole === ROLES.SUPER_ADMIN) {
    return true;
  }

  if (actorRole === ROLES.HOSPITAL_ADMIN) {
    return !isAdminRole(targetRole);
  }

  return false;
}

export function canManageUser(actorRole, targetRole) {
  if (actorRole === ROLES.SUPER_ADMIN) {
    return true;
  }

  if (actorRole === ROLES.HOSPITAL_ADMIN) {
    return !isAdminRole(targetRole);
  }

  return false;
}
