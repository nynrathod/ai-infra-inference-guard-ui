/**
 * Thin fetch wrapper for the gateway API: JSON in, JSON out, typed errors.
 * It never retries or re-mints — session lifecycle belongs to the store —
 * so every failure surfaces to the caller as a structured ApiError.
 */
import type { ApiErrorBody } from '../types/api';

const sandboxHeader = 'X-Sandbox-Key';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly retryAfter: string | null;

  constructor(status: number, code: string, message: string, retryAfter: string | null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.retryAfter = retryAfter;
  }
}

/** Raised when the network call itself fails (offline, DNS, CORS block). */
export class NetworkError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NetworkError';
  }
}

export interface RequestOptions {
  method?: 'GET' | 'POST';
  body?: unknown;
  sandboxKey?: string;
  /** Additional headers for endpoints with their own auth (e.g. X-Sandbox-Pin). */
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

/** Performs one JSON request against the gateway and decodes the response. */
export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      method: options.method ?? 'GET',
      headers: {
        ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(options.sandboxKey ? { [sandboxHeader]: options.sandboxKey } : {}),
        ...options.headers,
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    });
  } catch (err) {
    if ((err as Error).name === 'AbortError') {
      throw err;
    }
    throw new NetworkError('Could not reach the gateway.');
  }

  if (!response.ok) {
    throw await decodeError(response);
  }
  return (await response.json()) as T;
}

/** Reads a gateway error envelope into a structured ApiError. */
export async function decodeError(response: Response): Promise<ApiError> {
  let code = 'http_error';
  let message = `The gateway answered ${response.status}.`;
  try {
    const body = (await response.json()) as ApiErrorBody;
    if (body?.error?.code) {
      code = body.error.code;
      message = body.error.message;
    }
  } catch {
    // Non-JSON error body: keep the generic HTTP message.
  }
  return new ApiError(response.status, code, message, response.headers.get('Retry-After'));
}
