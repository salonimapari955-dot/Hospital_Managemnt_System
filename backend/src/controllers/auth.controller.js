import {
  loginUser,
  logoutSession,
  refreshSession,
} from '../services/auth.service.js';
import {
  clearAuthCookies,
  REFRESH_TOKEN_COOKIE,
  setAuthCookies,
} from '../utils/cookies.js';
import { serializeUser } from '../utils/user.js';

function getRequestMetadata(req) {
  return {
    ip: req.ip || null,
    userAgent: req.get('user-agent') || null,
  };
}

export async function login(req, res) {
  const session = await loginUser(req.body, getRequestMetadata(req));

  setAuthCookies(res, session.accessToken, session.refreshToken);

  return res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      user: serializeUser(session.user),
    },
  });
}

export async function refresh(req, res) {
  try {
    const session = await refreshSession(
      req.cookies?.[REFRESH_TOKEN_COOKIE],
      getRequestMetadata(req),
    );

    setAuthCookies(res, session.accessToken, session.refreshToken);

    return res.status(200).json({
      success: true,
      message: 'Session refreshed successfully',
      data: {
        user: serializeUser(session.user),
      },
    });
  } catch (error) {
    clearAuthCookies(res);
    throw error;
  }
}

export async function logout(req, res) {
  await logoutSession(req.cookies?.[REFRESH_TOKEN_COOKIE]);

  clearAuthCookies(res);

  return res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
}

export async function getMe(req, res) {
  return res.status(200).json({
    success: true,
    data: {
      user: serializeUser(req.user),
    },
  });
}
