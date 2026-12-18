import { buildProxyResponse, fetchWithSafeRedirects, textError } from '../http.js';
import { isSafeRepoSegment } from '../security.js';

const URL_PREFIX_PATTERN = /^\/(https?):\/+([^/]+)(\/.*)$/i;

const ALLOWED_PUBLIC_PATHS = [
  /^\/([^/]+)\/([^/]+)\/releases\/download\/(.+)\/([^/]+)$/,
  /^\/([^/]+)\/([^/]+)\/releases\/latest\/download\/([^/]+)$/,
  /^\/([^/]+)\/([^/]+)\/archive\/(.+)$/,
];

export async function handlePassthroughRoute(params: {
  pathname: string;
  method: 'GET' | 'HEAD';
  rangeHeader: string | null;
  fetchImpl?: typeof fetch;
}): Promise<Response | null> {
  if (!/^\/https?:/i.test(params.pathname)) {
    return null;
  }

  const prefixMatch = params.pathname.match(URL_PREFIX_PATTERN);
  if (!prefixMatch) {
    return textError(
      400,
      'Invalid GitHub URL. Expected: /https://github.com/{owner}/{repo}/releases/download/{tag}/{filename}',
    );
  }

  const [, rawScheme, rawHost, rawPath] = prefixMatch;
  if (!rawScheme || !rawHost || !rawPath) {
    return textError(400, 'Invalid GitHub URL.');
  }

  if (rawScheme.toLowerCase() !== 'https') {
    return textError(400, 'Only HTTPS GitHub URLs are supported.');
  }

  if (rawHost.toLowerCase() !== 'github.com') {
    return textError(403, 'Only github.com release and archive URLs are allowed.');
  }

  let targetUrl: URL;
  try {
    targetUrl = new URL(rawPath, 'https://github.com');
  } catch {
    return textError(400, 'Malformed target path.');
  }

  if (targetUrl.hostname.toLowerCase() !== 'github.com') {
    return textError(403, 'Only github.com release and archive URLs are allowed.');
  }

  let matchedRepo: [string, string] | null = null;
  for (const pattern of ALLOWED_PUBLIC_PATHS) {
    const match = targetUrl.pathname.match(pattern);
    if (match?.[1] && match[2]) {
      matchedRepo = [match[1], match[2]];
      break;
    }
  }

  if (!matchedRepo) {
    return textError(
      403,
      'Path not allowed. Only /releases/download/, /releases/latest/download/, and /archive/ paths are supported.',
    );
  }

  const [owner, repo] = matchedRepo;
  if (!isSafeRepoSegment(owner) || !isSafeRepoSegment(repo)) {
    return textError(400, 'Invalid owner or repository name.');
  }

  const canonicalUrl = `https://github.com${targetUrl.pathname}`;
  const result = await fetchWithSafeRedirects(canonicalUrl, {
    method: params.method,
    rangeHeader: params.rangeHeader,
    fetchImpl: params.fetchImpl,
  });

  if (!result.ok) {
    return result.response;
  }

  let filename: string | undefined;
  if (result.response.ok && !result.response.headers.get('Content-Disposition')) {
    const lastSeg = targetUrl.pathname.split('/').filter(Boolean).pop();
    if (lastSeg) {
      try {
        filename = decodeURIComponent(lastSeg);
      } catch {
        filename = lastSeg;
      }
    }
  }

  return buildProxyResponse(result.response, { filename, isPrivate: false });
}
