import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';

const DEFAULT_ACCESS_EXPIRY_MS = 15 * 60 * 1000;
const DEFAULT_REFRESH_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000;

const DURATION_UNIT_MS = {
  ms: 1,
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

function parseDurationToMilliseconds(value, fallbackMs) {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return value * 1000;
  }

  if (typeof value !== 'string') {
    return fallbackMs;
  }

  const normalized = value.trim().toLowerCase();

  if (!normalized) {
    return fallbackMs;
  }

  if (/^\d+$/.test(normalized)) {
    const seconds = Number(normalized);
    return seconds > 0 ? seconds * 1000 : fallbackMs;
  }

  const match = /^(\d+)(ms|s|m|h|d)$/.exec(normalized);

  if (!match) {
    return fallbackMs;
  }

  const amount = Number(match[1]);

  if (!Number.isFinite(amount) || amount <= 0) {
    return fallbackMs;
  }

  return amount * DURATION_UNIT_MS[match[2]];
}

function getRequiredSecret(variableName) {
  const secret = process.env[variableName]?.trim();

  if (!secret) {
    throw new Error(`${variableName} is not configured in environment variables`);
  }

  return secret;
}

export function getAccessTokenExpiryMs() {
  return parseDurationToMilliseconds(process.env.JWT_ACCESS_EXPIRES_IN, DEFAULT_ACCESS_EXPIRY_MS);
}

export function getRefreshTokenExpiryMs() {
  return parseDurationToMilliseconds(process.env.JWT_REFRESH_EXPIRES_IN, DEFAULT_REFRESH_EXPIRY_MS);
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

export function generateAccessToken(user) {
  const expiresIn = Math.max(1, Math.floor(getAccessTokenExpiryMs() / 1000));

  return jwt.sign(
    {
      sub: String(user._id),
      role: user.role,
      type: 'access',
      jti: crypto.randomUUID(),
    },
    getRequiredSecret('JWT_ACCESS_SECRET'),
    {
      algorithm: 'HS256',
      expiresIn,
    },
  );
}

export function generateRefreshToken(user) {
  const jti = crypto.randomUUID();
  const expiresIn = Math.max(1, Math.floor(getRefreshTokenExpiryMs() / 1000));
  const token = jwt.sign(
    {
      sub: String(user._id),
      jti,
      type: 'refresh',
    },
    getRequiredSecret('JWT_REFRESH_SECRET'),
    {
      algorithm: 'HS256',
      expiresIn,
    },
  );
  const decoded = jwt.decode(token);
  const expiresAt = new Date(decoded.exp * 1000);

  return {
    token,
    tokenHash: hashToken(token),
    expiresAt,
  };
}

export function verifyAccessToken(token) {
  const payload = jwt.verify(token, getRequiredSecret('JWT_ACCESS_SECRET'), {
    algorithms: ['HS256'],
  });

  if (
    !payload ||
    typeof payload !== 'object' ||
    payload.type !== 'access' ||
    typeof payload.sub !== 'string'
  ) {
    throw new Error('Invalid access token');
  }

  return payload;
}

export function verifyRefreshToken(token) {
  const payload = jwt.verify(token, getRequiredSecret('JWT_REFRESH_SECRET'), {
    algorithms: ['HS256'],
  });

  if (
    !payload ||
    typeof payload !== 'object' ||
    payload.type !== 'refresh' ||
    typeof payload.sub !== 'string' ||
    typeof payload.jti !== 'string'
  ) {
    throw new Error('Invalid refresh token');
  }

  return payload;
}
