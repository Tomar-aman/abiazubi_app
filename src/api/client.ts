import { EMPLOYER_API_URL, PUBLIC_API_URL } from '../config/env';
import type { ApiErrorBody, ValidationDetail } from './types';

export class ApiError extends Error {
  public readonly status: number;
  public readonly details: ValidationDetail[];

  constructor(
    status: number,
    message: string,
    details: ValidationDetail[] = [],
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

let authToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

export function setClientAuthToken(token: string | null) {
  authToken = token;
}

export function getClientAuthToken(): string | null {
  return authToken;
}

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

function buildQuery(
  query?: Record<string, string | number | undefined>,
): string {
  if (!query) {
    return '';
  }
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== '') {
      params.append(k, String(v));
    }
  }
  const str = params.toString();
  return str ? `?${str}` : '';
}

async function parseError(res: Response): Promise<ApiError> {
  const body = (await res.json().catch(() => ({}))) as ApiErrorBody;
  return new ApiError(
    res.status,
    body.message || `Request failed (${res.status})`,
    Array.isArray(body.details) ? body.details : [],
  );
}

export async function publicGet<T>(
  path: string,
  query?: Record<string, string | number | undefined>,
): Promise<T> {
  const url = `${PUBLIC_API_URL}${path}${buildQuery(query)}`;
  const res = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw await parseError(res);
  }
  return (await res.json()) as T;
}

export async function publicPost<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${PUBLIC_API_URL}${path}`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw await parseError(res);
  }
  return (await res.json()) as T;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: Record<string, string | number | undefined>;
  skipAuth?: boolean;
  skipUnauthorizedRedirect?: boolean;
}

export async function employerRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const {
    method = 'GET',
    body,
    query,
    skipAuth = false,
    skipUnauthorizedRedirect = false,
  } = options;

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (!skipAuth && authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const url = `${EMPLOYER_API_URL}${path}${buildQuery(query)}`;
  const res = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const error = await parseError(res);
    if (error.status === 401 && !skipUnauthorizedRedirect && authToken) {
      onUnauthorized?.();
    }
    throw error;
  }

  return (await res.json()) as T;
}

export interface UploadFileInput {
  uri: string;
  name: string;
  type: string;
}

export async function uploadMultipart<T>(
  kind: 'image' | 'document',
  files: UploadFileInput[],
): Promise<T> {
  const formData = new FormData();
  for (const file of files) {
    formData.append('files', {
      uri: file.uri,
      name: file.name,
      type: file.type,
    } as unknown as Blob);
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const url = `${EMPLOYER_API_URL}/uploads?kind=${kind}`;
  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: formData,
  });

  if (!res.ok) {
    const error = await parseError(res);
    if (error.status === 401 && authToken) {
      onUnauthorized?.();
    }
    throw error;
  }

  return (await res.json()) as T;
}

export function extractFieldErrors(error: unknown): Record<string, string> {
  if (!(error instanceof ApiError)) {
    return {};
  }
  const map: Record<string, string> = {};
  for (const d of error.details) {
    if (d.path && !map[d.path]) {
      map[d.path] = d.message;
    }
  }
  return map;
}
