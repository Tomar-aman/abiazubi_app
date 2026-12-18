/** Release builds talk to the live API; debug builds to the local backend (adb reverse tcp:4000 tcp:4000). */
export const API_BASE_URL = __DEV__
  ? 'http://localhost:4000'
  : 'https://api.abiazubi.app';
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
