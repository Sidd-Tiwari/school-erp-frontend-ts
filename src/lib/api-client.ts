import { env } from '../config/env';
import type { ApiEnvelope } from '../types/api';
import { ApiError } from './error';

type Bindings = {
  getAccessToken: () => string | null;
  refreshAccessToken: () => Promise<string | null>;
  logout: () => void;
};

let bindings: Bindings | null = null;

export function bindApiAuth(nextBindings: Bindings) {
  bindings = nextBindings;
}

export type RequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown;
  skipAuth?: boolean;
  retryOn401?: boolean;
};

async function parseJson<T>(response: Response): Promise<ApiEnvelope<T>> {
  const text = await response.text();
  return text ? (JSON.parse(text) as ApiEnvelope<T>) : ({ success: true, message: '', data: null as T, timestamp: new Date().toISOString() });
}

async function rawRequest<T>(path: string, options: RequestOptions = {}): Promise<ApiEnvelope<T>> {
  const { body, skipAuth = false, retryOn401 = true, headers, ...rest } = options;
  const finalHeaders = new Headers(headers || {});
  finalHeaders.set('Accept', 'application/json');

  if (body !== undefined) {
    finalHeaders.set('Content-Type', 'application/json');
  }

  if (!skipAuth && bindings) {
    const token = bindings.getAccessToken();
    if (token) {
      finalHeaders.set('Authorization', `Bearer ${token}`);
    }
  }

  const response = await fetch(`${env.apiBaseUrl}${path}`, {
    ...rest,
    headers: finalHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  if (response.status === 401 && !skipAuth && retryOn401 && bindings && !path.startsWith('/api/auth/refresh')) {
    const refreshed = await bindings.refreshAccessToken();
    if (refreshed) {
      return rawRequest<T>(path, { ...options, retryOn401: false });
    }
    bindings.logout();
  }

  if (!response.ok) {
    throw await ApiError.fromResponse(response);
  }

  return parseJson<T>(response);
}

export const apiClient = {
  get<T>(path: string, options?: RequestOptions) {
    return rawRequest<T>(path, { ...options, method: 'GET' });
  },
  post<T>(path: string, body?: unknown, options?: RequestOptions) {
    return rawRequest<T>(path, { ...options, method: 'POST', body });
  },
  put<T>(path: string, body?: unknown, options?: RequestOptions) {
    return rawRequest<T>(path, { ...options, method: 'PUT', body });
  },
  patch<T>(path: string, body?: unknown, options?: RequestOptions) {
    return rawRequest<T>(path, { ...options, method: 'PATCH', body });
  },
  delete<T>(path: string, options?: RequestOptions) {
    return rawRequest<T>(path, { ...options, method: 'DELETE' });
  }
};
