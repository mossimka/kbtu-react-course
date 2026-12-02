import type { CookieOptions } from 'express';
import { env } from '../config/env.js';

export const AUTH_COOKIE_NAME = 'starpaws_token';
export const AUTH_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const baseCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: env.COOKIE_SAME_SITE,
  path: '/',
};

/** Cookie options used when issuing the session JWT. */
export const authCookieOptions: CookieOptions = {
  ...baseCookieOptions,
  maxAge: AUTH_COOKIE_MAX_AGE_MS,
};

/** Cookie options used when clearing the session JWT. */
export const clearAuthCookieOptions: CookieOptions = baseCookieOptions;
