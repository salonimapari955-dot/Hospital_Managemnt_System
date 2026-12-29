export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

export function serializeUser(user) {
  if (!user) {
    return null;
  }

  const source = typeof user.toObject === 'function' ? user.toObject() : user;

  return {
    _id: source._id,
    fullName: source.fullName,
    email: source.email,
    phone: source.phone || '',
    role: source.role,
    department: source.department || null,
    profileImage: source.profileImage || '',
    status: source.status,
    createdAt: source.createdAt,
    updatedAt: source.updatedAt,
  };
}
