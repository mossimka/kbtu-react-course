import { Navigate, Outlet, useLocation } from 'react-router';
import { useAppSelector } from '../../store/hooks.ts';
import { LoadingState } from './LoadingState.tsx';

export function ProtectedRoute() {
  const status = useAppSelector((state) => state.auth.status);
  const location = useLocation();

  if (status === 'idle' || status === 'loading') {
    return <LoadingState message="Verifying your galactic pass..." />;
  }

  if (status !== 'authenticated') {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
