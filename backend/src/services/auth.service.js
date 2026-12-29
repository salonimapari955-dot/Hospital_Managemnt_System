import RefreshToken from '../models/RefreshToken.js';
import User from '../models/User.js';
import { HttpError } from '../utils/httpError.js';
import { USER_STATUS } from '../utils/roles.js';
import {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
  verifyRefreshToken,
} from '../utils/token.js';
import { normalizeEmail } from '../utils/user.js';

function buildClientMetadata(metadata = {}) {
  return {
    createdByIp: metadata.ip ? String(metadata.ip).slice(0, 64) : null,
    userAgent: metadata.userAgent ? String(metadata.userAgent).slice(0, 500) : null,
  };
}

async function createSession(user, metadata) {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  await RefreshToken.create({
    user: user._id,
    tokenHash: refreshToken.tokenHash,
    expiresAt: refreshToken.expiresAt,
    ...buildClientMetadata(metadata),
  });

  return {
    user,
    accessToken,
    refreshToken: refreshToken.token,
  };
}

export async function loginUser(credentials, metadata) {
  const user = await User.findOne({ email: normalizeEmail(credentials.email) }).select('+password');

  if (!user) {
    throw new HttpError(401, 'Invalid email or password');
  }

  const passwordMatches = await user.comparePassword(credentials.password);

  if (!passwordMatches) {
    throw new HttpError(401, 'Invalid email or password');
  }

  if (user.status !== USER_STATUS.ACTIVE) {
    throw new HttpError(403, 'Your account is inactive');
  }

  user.password = undefined;

  return createSession(user, metadata);
}

export async function refreshSession(rawRefreshToken, metadata) {
  if (!rawRefreshToken) {
    throw new HttpError(401, 'Refresh token is required');
  }

  let payload;

  try {
    payload = verifyRefreshToken(rawRefreshToken);
  } catch (error) {
    throw new HttpError(401, 'Refresh token is invalid or has expired');
  }

  const tokenHash = hashToken(rawRefreshToken);
  const storedToken = await RefreshToken.findOne({ tokenHash });

  if (!storedToken) {
    throw new HttpError(401, 'Refresh token is invalid or has expired');
  }

  const now = new Date();

  if (String(storedToken.user) !== payload.sub) {
    await revokeAllUserRefreshTokens(storedToken.user, now);
    throw new HttpError(401, 'Refresh token is invalid or has expired');
  }

  if (storedToken.expiresAt <= now) {
    throw new HttpError(401, 'Refresh token has expired');
  }

  const user = await User.findById(storedToken.user);

  if (!user) {
    await revokeAllUserRefreshTokens(storedToken.user, now);
    throw new HttpError(401, 'User account no longer exists');
  }

  if (user.status !== USER_STATUS.ACTIVE) {
    await revokeAllUserRefreshTokens(user._id, now);
    throw new HttpError(403, 'Your account is inactive');
  }

  if (storedToken.revokedAt) {
    await revokeAllUserRefreshTokens(storedToken.user, now);
    throw new HttpError(401, 'Refresh token has been revoked');
  }

  const consumedToken = await RefreshToken.findOneAndUpdate(
    { _id: storedToken._id, revokedAt: null },
    { $set: { revokedAt: now } },
    { new: true },
  );

  if (!consumedToken) {
    await revokeAllUserRefreshTokens(user._id, now);
    throw new HttpError(401, 'Refresh token has been revoked');
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  await RefreshToken.create({
    user: user._id,
    tokenHash: refreshToken.tokenHash,
    expiresAt: refreshToken.expiresAt,
    ...buildClientMetadata(metadata),
  });

  consumedToken.replacedByTokenHash = refreshToken.tokenHash;
  await consumedToken.save();

  return {
    user,
    accessToken,
    refreshToken: refreshToken.token,
  };
}

export async function logoutSession(rawRefreshToken) {
  if (!rawRefreshToken) {
    return;
  }

  await RefreshToken.updateOne(
    { tokenHash: hashToken(rawRefreshToken), revokedAt: null },
    { $set: { revokedAt: new Date() } },
  );
}

export async function revokeAllUserRefreshTokens(userId, revokedAt = new Date()) {
  await RefreshToken.updateMany(
    { user: userId, revokedAt: null },
    { $set: { revokedAt } },
  );
}
