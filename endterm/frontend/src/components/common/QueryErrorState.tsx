import { getErrorMessage } from '../../utils/errors.ts';
import { ErrorState } from './ErrorState.tsx';
import { OfflineRedirect } from './OfflineRedirect.tsx';

interface QueryErrorStateProps {
  error: unknown;
  fallback: string;
  onRetry: () => void;
  failed?: boolean;
}

/** Consistent offline redirect plus retryable error for a failed data query. */
export function QueryErrorState({ error, fallback, onRetry, failed = true }: QueryErrorStateProps) {
  return (
    <>
      <OfflineRedirect failed={failed} />
      <ErrorState message={getErrorMessage(error, fallback)} onRetry={onRetry} />
    </>
  );
}
