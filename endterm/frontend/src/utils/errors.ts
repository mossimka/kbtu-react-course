/** Extracts a user-facing message from an unknown thrown value. */
export function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

/** Runs an async action while managing an error state message; returns whether it succeeded. */
export async function withErrorState(
  setError: (message: string | null) => void,
  fallback: string,
  action: () => Promise<unknown>,
): Promise<boolean> {
  setError(null);
  try {
    await action();
    return true;
  } catch (error) {
    setError(getErrorMessage(error, fallback));
    return false;
  }
}
