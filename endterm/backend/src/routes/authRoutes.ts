import { Router } from 'express';
import { getAuthUser, requireAuth } from '../middleware/authMiddleware.js';
import { loginSchema, signupSchema } from '../schemas/authSchemas.js';
import { getCurrentUser, login, signup } from '../services/authService.js';
import {
  AUTH_COOKIE_NAME,
  authCookieOptions,
  clearAuthCookieOptions,
} from '../utils/authCookie.js';
import { parseSchema } from '../utils/validate.js';

export const authRouter = Router();

authRouter.post('/signup', async (req, res) => {
  const input = parseSchema(signupSchema, req.body);
  const { token, user } = await signup(input);
  res.cookie(AUTH_COOKIE_NAME, token, authCookieOptions);
  res.status(201).json({ user });
});

authRouter.post('/login', async (req, res) => {
  const input = parseSchema(loginSchema, req.body);
  const { token, user } = await login(input);
  res.cookie(AUTH_COOKIE_NAME, token, authCookieOptions);
  res.json({ user });
});

authRouter.post('/logout', (_req, res) => {
  res.clearCookie(AUTH_COOKIE_NAME, clearAuthCookieOptions);
  res.json({ message: 'Logged out' });
});

authRouter.get('/me', requireAuth, async (req, res) => {
  const { id } = getAuthUser(req);
  const user = await getCurrentUser(id);
  res.json({ user });
});
