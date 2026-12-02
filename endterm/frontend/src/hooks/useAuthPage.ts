import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { clearAuthError } from '../store/authSlice.ts';
import { useAppDispatch, useAppSelector } from '../store/hooks.ts';

/** Shared auth-page lifecycle: clears stale errors and redirects authenticated users. */
export function useAuthPage(redirectTo: string) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { status, error } = useAppSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  useEffect(() => {
    if (status === 'authenticated') {
      navigate(redirectTo, { replace: true });
    }
  }, [status, navigate, redirectTo]);

  return { error, isSubmitting: status === 'loading' };
}
