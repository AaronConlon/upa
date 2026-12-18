export const USER_AGENT = 'upa-github-release-proxy';
export const GITHUB_API_VERSION = '2022-11-28';

const FORBIDDEN_QUERY_PARAMS = new Set([
  'token',
  'pat',
  'access_token',
  'gh_token',
  'auth',
  'authorization',
]);

export const ALLOWED_REDIRECT_HOSTS = new Set([
  'github.com',
  'objects.githubusercontent.com',
  'release-assets.githubusercontent.com',
  'github-releases.githubusercontent.com',
  'codeload.github.com',
]);

export const ALLOWED_ASSET_REDIRECT_HOSTS = new Set([
  'objects.githubusercontent.com',
  'release-assets.githubusercontent.com',
  'github-releases.githubusercontent.com',
]);

const SAFE_REPO_SEGMENT = /^[A-Za-z0-9._-]+$/;
const AUTH_HEADER_PATTERN = /^(Bearer|token)\s+([^\s\r\n]+)$/i;

export function findForbiddenQueryParam(url: URL): string | null {
  for (const key of url.searchParams.keys()) {
    if (FORBIDDEN_QUERY_PARAMS.has(key.toLowerCase())) {
      return key;
    }
  }
  return null;
}

export type AuthParseResult =
  | { ok: true; value: string | null }
  | { ok: false; error: string };

export function parseAuthorizationHeader(raw: string | null): AuthParseResult {
  if (raw === null) {
    return { ok: true, value: null };
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: 'Empty Authorization header.' };
  }

  if (/[\r\n]/.test(trimmed) || !AUTH_HEADER_PATTERN.test(trimmed)) {
    return {
      ok: false,
      error: 'Invalid Authorization header. Expected "Bearer <token>" or "token <token>".',
    };
  }

  return { ok: true, value: trimmed };
}

export function isSafeRepoSegment(segment: string): boolean {
  return segment !== '.' && segment !== '..' && SAFE_REPO_SEGMENT.test(segment);
}

export function decodePathSegment(segment: string): string | null {
  try {
    return decodeURIComponent(segment);
  } catch {
    return null;
  }
}

export type RedirectValidationResult =
  | { ok: true; url: URL }
  | { ok: false; error: string };

export function validateRedirectUrl(
  location: string,
  baseUrl: string,
  allowedHosts: ReadonlySet<string> = ALLOWED_REDIRECT_HOSTS,
): RedirectValidationResult {
  let targetUrl: URL;
  try {
    targetUrl = new URL(location, baseUrl);
  } catch {
    return { ok: false, error: 'Invalid redirect URL from upstream.' };
  }

  if (targetUrl.protocol !== 'https:') {
    return { ok: false, error: 'Disallowed redirect protocol.' };
  }

  if (targetUrl.username || targetUrl.password) {
    return { ok: false, error: 'Credentials in redirect URL are not allowed.' };
  }

  if (!allowedHosts.has(targetUrl.hostname.toLowerCase())) {
    return { ok: false, error: 'Disallowed redirect host.' };
  }

  return { ok: true, url: targetUrl };
}
