import type { ApiErrorPayload } from '../types/api.ts';

const API_BASE_URL =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ??
  (import.meta.env.DEV ? 'http://localhost:8080' : '');
const COLD_START_DELAY_MS = 2500;

/** Error thrown by apiClient with HTTP status and optional server validation details. */
export class ApiClientError extends Error {
  readonly status: number;
  readonly details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.details = details;
  }
}

type WakeListener = (wakingUp: boolean) => void;
const wakeListeners = new Set<WakeListener>();
let activeSlowRequests = 0;

function notifyWakeListeners() {
  const isWaking = activeSlowRequests > 0;
  for (const listener of wakeListeners) {
    listener(isWaking);
  }
}

/** Subscribes UI feedback to slow cold-start backend responses. */
export function subscribeColdStart(listener: WakeListener): () => void {
  wakeListeners.add(listener);
  listener(activeSlowRequests > 0);
  return () => {
    wakeListeners.delete(listener);
  };
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
  params?: Record<string, string | number | boolean | string[] | undefined>;
}

function buildUrl(
  path: string,
  params?: Record<string, string | number | boolean | string[] | undefined>,
): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${API_BASE_URL || window.location.origin}${normalizedPath}`);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === '') {
        continue;
      }
      if (Array.isArray(value)) {
        if (value.length > 0) {
          url.searchParams.set(key, value.join(','));
        }
      } else {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
}

/** Single HTTP client wrapping fetch, cookie credentials, AbortSignal, and error parsing. */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const method = options.method ?? 'GET';

  if (method !== 'GET' && typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new ApiClientError(0, 'You are offline. Reconnect to save changes.');
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  let slowMarked = false;
  const timer = window.setTimeout(() => {
    slowMarked = true;
    activeSlowRequests += 1;
    notifyWakeListeners();
  }, COLD_START_DELAY_MS);

  try {
    const response = await fetch(buildUrl(path, options.params), {
      method,
      headers,
      credentials: 'include',
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    });

    const isJson = response.headers.get('content-type')?.includes('application/json');
    const payload = isJson ? ((await response.json()) as unknown) : null;

    if (!response.ok) {
      const errPayload = payload as ApiErrorPayload | null;
      throw new ApiClientError(
        response.status,
        errPayload?.message ?? `Request failed with status ${response.status}`,
        errPayload?.details,
      );
    }

    return payload as T;
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw error;
    }
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw new ApiClientError(
      0,
      typeof navigator !== 'undefined' && !navigator.onLine
        ? 'You are offline and this resource is not cached.'
        : 'Unable to reach the StarPaws server. Please try again.',
    );
  } finally {
    window.clearTimeout(timer);
    if (slowMarked) {
      activeSlowRequests = Math.max(0, activeSlowRequests - 1);
      notifyWakeListeners();
    }
  }
}

/** Performs a request whose body is wrapped as `{ data: T }` and unwraps the payload. */
export async function apiData<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const response = await apiRequest<{ data: T }>(path, options);
  return response.data;
}

/** Deletes a resource; the server's confirmation body is not returned. */
export async function apiDelete(path: string): Promise<void> {
  await apiRequest<{ message: string }>(path, { method: 'DELETE' });
}
