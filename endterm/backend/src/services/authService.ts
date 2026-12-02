import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../errors/AppError.js';
import {
  createUser,
  findPublicUserById,
  findUserByEmail,
  type PublicUser,
} from '../repositories/userRepository.js';
import type { LoginInput, SignupInput } from '../schemas/authSchemas.js';

export interface AuthTokenPayload {
  id: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: PublicUser;
}

const SALT_ROUNDS = 10;
const TOKEN_EXPIRES_IN = '7d';

function signAuthToken(user: PublicUser): string {
  return jwt.sign({ email: user.email }, env.JWT_SECRET, {
    subject: user.id,
    expiresIn: TOKEN_EXPIRES_IN,
  });
}

/** Verifies a bearer JWT and returns the authenticated user identity. */
export function verifyAuthToken(token: string): AuthTokenPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    if (
      typeof decoded === 'string' ||
      typeof decoded.sub !== 'string' ||
      typeof decoded.email !== 'string'
    ) {
      throw new AppError(401, 'Invalid authentication token');
    }
    return { id: decoded.sub, email: decoded.email };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(401, 'Invalid or expired authentication token');
  }
}

/** Registers a new user account, hashes the password, and issues a JWT. */
export async function signup(input: SignupInput): Promise<AuthResponse> {
  const existing = await findUserByEmail(input.email);
  if (existing) {
    throw new AppError(409, 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
  const user = await createUser({
    email: input.email,
    passwordHash,
    displayName: input.displayName,
  });

  return { token: signAuthToken(user), user };
}

/** Verifies user credentials and issues a JWT on success. */
export async function login(input: LoginInput): Promise<AuthResponse> {
  const userRecord = await findUserByEmail(input.email);
  if (!userRecord) {
    throw new AppError(401, 'Invalid email or password');
  }

  const isPasswordValid = await bcrypt.compare(input.password, userRecord.passwordHash);
  if (!isPasswordValid) {
    throw new AppError(401, 'Invalid email or password');
  }

  const user: PublicUser = {
    id: userRecord.id,
    email: userRecord.email,
    displayName: userRecord.displayName,
    createdAt: userRecord.createdAt,
  };

  return { token: signAuthToken(user), user };
}

/** Loads the currently authenticated user profile from the database. */
export async function getCurrentUser(userId: string): Promise<PublicUser> {
  const user = await findPublicUserById(userId);
  if (!user) {
    throw new AppError(401, 'User account no longer exists');
  }
  return user;
}
