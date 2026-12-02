import { createAsyncThunk, createSlice, isAnyOf } from '@reduxjs/toolkit';
import { ApiClientError } from '../services/apiClient.ts';
import * as authService from '../services/authService.ts';
import type { LoginCredentials, SignupCredentials, User } from '../types/auth.ts';
import { getErrorMessage } from '../utils/errors.ts';

export interface AuthState {
  user: User | null;
  status: 'idle' | 'loading' | 'authenticated' | 'unauthenticated';
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  // The httpOnly cookie is not readable from JS, so the session is unknown until /me resolves.
  status: 'loading',
  error: null,
};

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (credentials: LoginCredentials, { rejectWithValue }) => {
    try {
      return await authService.login(credentials);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Login failed'));
    }
  },
);

export const signupUser = createAsyncThunk(
  'auth/signupUser',
  async (credentials: SignupCredentials, { rejectWithValue }) => {
    try {
      return await authService.signup(credentials);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Signup failed'));
    }
  },
);

export const restoreSession = createAsyncThunk(
  'auth/restoreSession',
  async (_, { rejectWithValue }) => {
    try {
      return await authService.fetchCurrentUser();
    } catch (error) {
      if (error instanceof ApiClientError && (error.status === 401 || error.status === 403)) {
        return null;
      }
      return rejectWithValue(getErrorMessage(error, 'Unable to restore session'));
    }
  },
);

export const logoutUser = createAsyncThunk('auth/logoutUser', async () => {
  try {
    await authService.logout();
  } catch {
    // Clear local auth state even if the server request fails.
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        if (!action.payload) {
          state.user = null;
          state.status = 'unauthenticated';
          return;
        }
        state.user = action.payload;
        state.status = 'authenticated';
      })
      .addCase(restoreSession.rejected, (state) => {
        state.user = null;
        state.status = 'unauthenticated';
        state.error = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.status = 'unauthenticated';
        state.error = null;
      })
      .addMatcher(isAnyOf(loginUser.pending, signupUser.pending), (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addMatcher(isAnyOf(loginUser.fulfilled, signupUser.fulfilled), (state, action) => {
        state.status = 'authenticated';
        state.user = action.payload.user;
        state.error = null;
      })
      .addMatcher(isAnyOf(loginUser.rejected, signupUser.rejected), (state, action) => {
        state.status = 'unauthenticated';
        state.error = (action.payload as string | undefined) ?? 'Authentication failed';
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
