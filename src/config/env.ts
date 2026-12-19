import { TurboModuleRegistry, type TurboModule } from 'react-native';

interface SourceCodeSpec extends TurboModule {
  getConstants(): { scriptURL: string };
}

/**
 * Debug builds talk to the backend on the PC that runs Metro, on port 4000:
 * Android with `adb reverse` → localhost, iPhone over Wi-Fi → the PC's IP.
 */
function devApiUrl(): string {
  const scriptURL =
    TurboModuleRegistry.get<SourceCodeSpec>('SourceCode')?.getConstants()
      .scriptURL ?? '';
  const host = scriptURL.match(/^https?:\/\/([^/:]+)/)?.[1] ?? 'localhost';
  return `http://${host}:4000`;
}

/** Release builds talk to the live API. */
export const API_BASE_URL = __DEV__ ? devApiUrl() : 'https://api.abiazubi.app';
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
