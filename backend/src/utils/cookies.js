import { getAccessTokenExpiryMs, getRefreshTokenExpiryMs } from './token.js';

export const ACCESS_TOKEN_COOKIE = 'accessToken';
export const REFRESH_TOKEN_COOKIE = 'refreshToken';

function getBaseCookieOptions() {
  const isProduction = process.env.NODE_ENV === 'production';

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/',
  };
}

export function setAuthCookies(res, accessToken, refreshToken) {
  res.cookie(ACCESS_TOKEN_COOKIE, accessToken, {
    ...getBaseCookieOptions(),
    maxAge: getAccessTokenExpiryMs(),
  });

  res.cookie(REFRESH_TOKEN_COOKIE, refreshToken, {
    ...getBaseCookieOptions(),
    maxAge: getRefreshTokenExpiryMs(),
  });
}

export function clearAuthCookies(res) {
  const options = getBaseCookieOptions();
  res.clearCookie(ACCESS_TOKEN_COOKIE, options);
  res.clearCookie(REFRESH_TOKEN_COOKIE, options);
}
