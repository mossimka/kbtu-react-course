import { Navigate, useLocation } from 'react-router';
import { useOnlineStatus } from '../../hooks/useOnlineStatus.ts';

interface OfflineRedirectProps {
  failed: boolean;
}

/** Navigates to the offline page when a required request fails while offline. */
export function OfflineRedirect({ failed }: OfflineRedirectProps) {
  const isOnline = useOnlineStatus();
  const location = useLocation();

  if (!failed || isOnline) {
    return null;
  }

  return (
    <Navigate
      to="/offline"
      replace
      state={{ retryPath: `${location.pathname}${location.search}` }}
    />
  );
}
