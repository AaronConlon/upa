import { buildGitHubApiHeaders, textError } from '../http.js';
import { decodePathSegment, isSafeRepoSegment } from '../security.js';
import {
  type GitHubAssetMetadata,
  buildAssetHeadResponse,
  streamGitHubAsset,
} from './asset.js';

const RELEASES_LIST_PATTERN = /^\/repos\/([^/]+)\/([^/]+)\/releases$/;
const RELEASES_LATEST_PATTERN = /^\/repos\/([^/]+)\/([^/]+)\/releases\/latest$/;
const RELEASES_TAG_PATTERN = /^\/repos\/([^/]+)\/([^/]+)\/releases\/tags\/(.+)$/;
const RELEASES_ASSET_PATTERN = /^\/repos\/([^/]+)\/([^/]+)\/releases\/assets\/(\d+)$/;

const ALLOWED_LIST_QUERY_PARAMS = ['per_page', 'page'] as const;

function encodeTagPath(tag: string): string {
  return tag
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

async function proxyGitHubJson(params: {
  upstreamUrl: string;
  method: 'GET' | 'HEAD';
  authHeader: string | null;
  fetchImpl: typeof fetch;
}): Promise<Response> {
  const fetchFn = params.fetchImpl;
  const upstreamRes = await fetchFn(params.upstreamUrl, {
    method: params.method,
    headers: buildGitHubApiHeaders(params.authHeader, 'application/vnd.github+json'),
    redirect: 'manual',
  });

  const headers = new Headers();
  for (const name of [
    'Content-Type',
    'Content-Length',
    'ETag',
    'Last-Modified',
    'Link',
    'X-RateLimit-Limit',
    'X-RateLimit-Remaining',
    'X-RateLimit-Reset',
  ]) {
    const val = upstreamRes.headers.get(name);
    if (val) {
      headers.set(name, val);
    }
  }

  if (params.authHeader) {
    headers.set('Cache-Control', 'private, no-store');
    headers.set('Vary', 'Authorization');
  }

  return new Response(params.method === 'HEAD' ? null : upstreamRes.body, {
    status: upstreamRes.status,
    headers,
  });
}

export async function handleGitHubApiRoute(params: {
  url: URL;
  method: 'GET' | 'HEAD';
  acceptHeader: string | null;
  authHeader: string | null;
  rangeHeader: string | null;
  fetchImpl?: typeof fetch;
}): Promise<Response | null> {
  const { pathname } = params.url;
  if (!pathname.startsWith('/repos/')) {
    return null;
  }

  const fetchFn = params.fetchImpl ?? fetch;

  // 1. /repos/{owner}/{repo}/releases/assets/{asset_id}
  const assetMatch = pathname.match(RELEASES_ASSET_PATTERN);
  if (assetMatch) {
    const [, owner, repo, assetId] = assetMatch;
    if (!owner || !repo || !assetId || !isSafeRepoSegment(owner) || !isSafeRepoSegment(repo)) {
      return textError(400, 'Invalid owner or repository name.');
    }

    const wantsBinary =
      params.acceptHeader?.toLowerCase().includes('application/octet-stream') ?? false;

    if (params.method === 'HEAD') {
      const metaUrl = `https://api.github.com/repos/${owner}/${repo}/releases/assets/${assetId}`;
      const metaRes = await fetchFn(metaUrl, {
        method: 'GET',
        headers: buildGitHubApiHeaders(params.authHeader, 'application/vnd.github+json'),
      });
      if (!metaRes.ok) {
        await metaRes.body?.cancel();
        return textError(metaRes.status, `GitHub API error: ${metaRes.status}`);
      }
      const asset = (await metaRes.json()) as GitHubAssetMetadata;
      return buildAssetHeadResponse(asset, Boolean(params.authHeader));
    }

    if (wantsBinary) {
      return streamGitHubAsset({
        owner,
        repo,
        assetId,
        authHeader: params.authHeader,
        rangeHeader: params.rangeHeader,
        fetchImpl: fetchFn,
      });
    }

    return proxyGitHubJson({
      upstreamUrl: `https://api.github.com/repos/${owner}/${repo}/releases/assets/${assetId}`,
      method: params.method,
      authHeader: params.authHeader,
      fetchImpl: fetchFn,
    });
  }

  // 2. /repos/{owner}/{repo}/releases/latest
  const latestMatch = pathname.match(RELEASES_LATEST_PATTERN);
  if (latestMatch) {
    const [, owner, repo] = latestMatch;
    if (!owner || !repo || !isSafeRepoSegment(owner) || !isSafeRepoSegment(repo)) {
      return textError(400, 'Invalid owner or repository name.');
    }
    return proxyGitHubJson({
      upstreamUrl: `https://api.github.com/repos/${owner}/${repo}/releases/latest`,
      method: params.method,
      authHeader: params.authHeader,
      fetchImpl: fetchFn,
    });
  }

  // 3. /repos/{owner}/{repo}/releases/tags/{tag}
  const tagMatch = pathname.match(RELEASES_TAG_PATTERN);
  if (tagMatch) {
    const [, owner, repo, rawTag] = tagMatch;
    if (!owner || !repo || !rawTag || !isSafeRepoSegment(owner) || !isSafeRepoSegment(repo)) {
      return textError(400, 'Invalid owner, repository, or tag.');
    }
    const decodedTag = decodePathSegment(rawTag);
    if (decodedTag === null) {
      return textError(400, 'Invalid URL encoding in tag.');
    }
    return proxyGitHubJson({
      upstreamUrl: `https://api.github.com/repos/${owner}/${repo}/releases/tags/${encodeTagPath(decodedTag)}`,
      method: params.method,
      authHeader: params.authHeader,
      fetchImpl: fetchFn,
    });
  }

  // 4. /repos/{owner}/{repo}/releases (?per_page=&page=)
  const listMatch = pathname.match(RELEASES_LIST_PATTERN);
  if (listMatch) {
    const [, owner, repo] = listMatch;
    if (!owner || !repo || !isSafeRepoSegment(owner) || !isSafeRepoSegment(repo)) {
      return textError(400, 'Invalid owner or repository name.');
    }
    const query = new URLSearchParams();
    for (const key of ALLOWED_LIST_QUERY_PARAMS) {
      const value = params.url.searchParams.get(key);
      if (value && /^\d+$/.test(value)) {
        query.set(key, value);
      }
    }
    const qs = query.toString();
    const upstreamUrl = `https://api.github.com/repos/${owner}/${repo}/releases${qs ? `?${qs}` : ''}`;
    return proxyGitHubJson({
      upstreamUrl,
      method: params.method,
      authHeader: params.authHeader,
      fetchImpl: fetchFn,
    });
  }

  return textError(
    403,
    'Only GitHub Release API endpoints (/repos/{owner}/{repo}/releases...) are supported.',
  );
}
