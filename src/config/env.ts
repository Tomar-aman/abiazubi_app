export const API_BASE_URL = 'http://localhost:4000';
export const PUBLIC_API_URL = `${API_BASE_URL}/api/public`;
export const EMPLOYER_API_URL = `${API_BASE_URL}/api`;

/**
 * Resolves relative upload paths (e.g. `/uploads/...`) from employer endpoints
 * against `API_BASE_URL`, while keeping absolute URLs unchanged.
 */
export function resolveMediaUrl(url: string | undefined | null): string {
  if (!url) {
    return '';
  }
  if (/^https?:\/\//i.test(url)) {
    return url;
  }
  const normalized = url.startsWith('/') ? url : `/${url}`;
  return `${API_BASE_URL}${normalized}`;
}
