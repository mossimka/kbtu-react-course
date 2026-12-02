import type { AuthResponse, LoginCredentials, SignupCredentials, User } from '../types/auth.ts';
import { apiRequest } from './apiClient.ts';

/** Registers a new account; the server sets the httpOnly session cookie. */
export function signup(credentials: SignupCredentials): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/api/auth/signup', {
    method: 'POST',
    body: credentials,
  });
}

/** Authenticates an existing user; the server sets the httpOnly session cookie. */
export function login(credentials: LoginCredentials): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: credentials,
  });
}

/** Clears the server-side session cookie. */
export function logout(): Promise<{ message: string }> {
  return apiRequest<{ message: string }>('/api/auth/logout', { method: 'POST' });
}

/** Loads the current user using the session cookie. */
export async function fetchCurrentUser(signal?: AbortSignal): Promise<User> {
  const response = await apiRequest<{ user: User }>('/api/auth/me', { signal });
  return response.user;
}
