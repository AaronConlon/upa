import {
  ALLOWED_REDIRECT_HOSTS,
  GITHUB_API_VERSION,
  USER_AGENT,
  validateRedirectUrl,
} from './security.js';

export const MAX_REDIRECTS = 3;

const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

const FORWARDED_RESPONSE_HEADERS = [
  'Content-Type',
  'Content-Length',
  'Content-Range',
  'Accept-Ranges',
  'ETag',
  'Last-Modified',
] as const;

export function textError(
  status: number,
  message: string,
  extraHeaders?: Record<string, string>,
): Response {
  const headers = new Headers({
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) {
      headers.set(k, v);
    }
  }
  return new Response(message, { status, headers });
}

export function buildContentDisposition(filename: string): string {
  const sanitized = filename
    .replace(/[\r\n\0/\\]/g, '')
    .trim();
  const effective = sanitized || 'download';

  const asciiFallback =
    effective
      .replace(/[^\x20-\x7E]/g, '_')
      .replace(/["\\]/g, '_')
      .trim() || 'download';

  const utf8Encoded = encodeURIComponent(effective).replace(
    /['()*]/g,
    (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`,
  );

  return `attachment; filename="${asciiFallback}"; filename*=UTF-8''${utf8Encoded}`;
}

export function buildGitHubApiHeaders(authHeader: string | null, accept: string): Headers {
  const headers = new Headers({
    'User-Agent': USER_AGENT,
    Accept: accept,
    'X-GitHub-Api-Version': GITHUB_API_VERSION,
  });
  if (authHeader) {
    headers.set('Authorization', authHeader);
  }
  return headers;
}

export interface ProxyResponseOptions {
  filename?: string;
  isPrivate: boolean;
}

export function buildProxyResponse(
  upstream: Response,
  options: ProxyResponseOptions,
): Response {
  const headers = new Headers();

  for (const name of FORWARDED_RESPONSE_HEADERS) {
    const value = upstream.headers.get(name);
    if (value) {
      headers.set(name, value);
    }
  }

  if (options.filename) {
    headers.set('Content-Disposition', buildContentDisposition(options.filename));
  } else {
    const upstreamDisposition = upstream.headers.get('Content-Disposition');
    if (upstreamDisposition) {
      headers.set('Content-Disposition', upstreamDisposition);
    }
  }

  if (options.isPrivate) {
    headers.set('Cache-Control', 'private, no-store');
    headers.set('Vary', 'Authorization');
  }

  return new Response(upstream.body, {
    status: upstream.status,
    headers,
  });
}

export interface SafeRedirectOptions {
  method: 'GET' | 'HEAD';
  rangeHeader?: string | null;
  allowedHosts?: ReadonlySet<string>;
  fetchImpl?: typeof fetch;
}

export async function fetchWithSafeRedirects(
  initialUrl: string,
  options: SafeRedirectOptions,
): Promise<{ ok: true; response: Response } | { ok: false; response: Response }> {
  const fetchFn = options.fetchImpl ?? fetch;
  const allowedHosts = options.allowedHosts ?? ALLOWED_REDIRECT_HOSTS;

  let currentUrl = initialUrl;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const headers = new Headers({
      'User-Agent': USER_AGENT,
    });
    if (options.method === 'GET' && options.rangeHeader) {
      headers.set('Range', options.rangeHeader);
    }

    const res = await fetchFn(currentUrl, {
      method: options.method,
      headers,
      redirect: 'manual',
    });

    if (!REDIRECT_STATUSES.has(res.status)) {
      return { ok: true, response: res };
    }

    const location = res.headers.get('Location');
    await res.body?.cancel();

    if (!location) {
      return {
        ok: false,
        response: textError(502, 'Missing Location header from upstream redirect.'),
      };
    }

    if (hop === MAX_REDIRECTS) {
      return {
        ok: false,
        response: textError(502, 'Too many redirects from upstream.'),
      };
    }

    const validated = validateRedirectUrl(location, currentUrl, allowedHosts);
    if (!validated.ok) {
      return { ok: false, response: textError(502, validated.error) };
    }

    currentUrl = validated.url.toString();
  }

  return { ok: false, response: textError(502, 'Too many redirects from upstream.') };
}
