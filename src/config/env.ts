import { logWarning } from '@/lib/logError';

/**
 * An absolute http or https URL: the scheme; a host name, IPv4 address or bracketed IPv6 address;
 * an optional port (captured); then an optional path, query or fragment. User info is not allowed.
 */
const ABSOLUTE_HTTP_URL =
  /^https?:\/\/(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*|\[[0-9a-f:.]+\])(?::(\d{1,5}))?(?:[/?#]\S*)?$/i;
const MAX_PORT = 65_535;

function isAbsoluteHttpUrl(value: string): boolean {
  const match = ABSOLUTE_HTTP_URL.exec(value);
  if (!match) return false;
  const port = match[1];
  return port === undefined || Number(port) <= MAX_PORT;
}

/**
 * The cars API URL from the environment. A blank value means it is not configured. A value that
 * is not an absolute http(s) URL is ignored with a warning, so the app falls back to its default
 * data source instead of failing every request.
 */
export function parseCarsApiUrl(value: string | undefined): string | undefined {
  const url = value?.trim();
  if (!url) return undefined;
  if (isAbsoluteHttpUrl(url)) return url;

  logWarning(
    'env',
    `EXPO_PUBLIC_CARS_API_URL is not an absolute http(s) URL, so it is ignored: ${url}`,
  );
  return undefined;
}

/**
 * The app's environment configuration, documented in `.env.example`. This is the only module that
 * reads `process.env`: Expo inlines an `EXPO_PUBLIC_*` value only where it is read as
 * `process.env.EXPO_PUBLIC_NAME`, and those values are public.
 */
export const env = {
  carsApiUrl: parseCarsApiUrl(process.env.EXPO_PUBLIC_CARS_API_URL),
};
