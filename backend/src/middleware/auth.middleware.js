import User from '../models/User.js';
import { ACCESS_TOKEN_COOKIE } from '../utils/cookies.js';
import { HttpError } from '../utils/httpError.js';
import { USER_STATUS } from '../utils/roles.js';
import { verifyAccessToken } from '../utils/token.js';

function getAccessToken(req) {
  const cookieToken = req.cookies?.[ACCESS_TOKEN_COOKIE];

  if (cookieToken) {
    return cookieToken;
  }

  const authorizationHeader = req.headers.authorization;

  if (typeof authorizationHeader === 'string' && authorizationHeader.startsWith('Bearer ')) {
    const token = authorizationHeader.slice(7).trim();
    return token || null;
  }

  return null;
}

export async function authenticateUser(req, res, next) {
  try {
    const token = getAccessToken(req);

    if (!token) {
      throw new HttpError(401, 'Authentication required');
    }

    let payload;

    try {
      payload = verifyAccessToken(token);
    } catch (error) {
      throw new HttpError(401, 'Session is invalid or has expired');
    }

    const user = await User.findById(payload.sub);

    if (!user) {
      throw new HttpError(401, 'Session is invalid or has expired');
    }

    if (user.status !== USER_STATUS.ACTIVE) {
      throw new HttpError(403, 'Your account is inactive');
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new HttpError(401, 'Authentication required'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new HttpError(403, 'You do not have permission to perform this action'));
    }

    return next();
  };
}

export async function optionalAuth(req, res, next) {
  try {
    const token = getAccessToken(req);

    if (!token) {
      return next();
    }

    try {
      const payload = verifyAccessToken(token);
      const user = await User.findById(payload.sub);

      if (user && user.status === USER_STATUS.ACTIVE) {
        req.user = user;
      }
    } catch (error) {
      req.user = undefined;
    }

    return next();
  } catch (error) {
    return next(error);
  }
}
