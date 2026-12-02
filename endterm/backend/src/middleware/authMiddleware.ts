import type { Request, RequestHandler } from 'express';
import { AppError } from '../errors/AppError.js';
import { verifyAuthToken, type AuthTokenPayload } from '../services/authService.js';
import { AUTH_COOKIE_NAME } from '../utils/authCookie.js';

interface AuthenticatedRequest extends Request {
  authUser?: AuthTokenPayload;
}

/** Validates the httpOnly session cookie and attaches the authenticated user to the request. */
export const requireAuth: RequestHandler = (req, _res, next) => {
  const token = req.cookies?.[AUTH_COOKIE_NAME] as string | undefined;
  if (!token) {
    throw new AppError(401, 'Authentication cookie is missing');
  }

  (req as AuthenticatedRequest).authUser = verifyAuthToken(token);
  next();
};

/** Returns the verified auth payload attached by requireAuth, or throws 401. */
export function getAuthUser(req: Request): AuthTokenPayload {
  const authUser = (req as AuthenticatedRequest).authUser;
  if (!authUser) {
    throw new AppError(401, 'Authentication is required');
  }
  return authUser;
}
