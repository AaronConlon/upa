import {
  buildContentDisposition,
  buildGitHubApiHeaders,
  buildProxyResponse,
  textError,
} from '../http.js';
import {
  ALLOWED_ASSET_REDIRECT_HOSTS,
  USER_AGENT,
  isSafeRepoSegment,
  validateRedirectUrl,
} from '../security.js';

export interface GitHubAssetMetadata {
  id: number;
  name: string;
  size?: number;
  content_type?: string;
  updated_at?: string;
}

const ASSET_ROUTE_PATTERN = /^\/asset\/([^/]+)\/([^/]+)\/(\d+)$/;

export function buildAssetHeadResponse(
  asset: Pick<GitHubAssetMetadata, 'name' | 'size' | 'content_type' | 'updated_at'>,
  isPrivate: boolean,
): Response {
  const headers = new Headers({
    'Content-Type': asset.content_type || 'application/octet-stream',
    'Accept-Ranges': 'bytes',
    'Content-Disposition': buildContentDisposition(asset.name),
  });

  if (typeof asset.size === 'number') {
    headers.set('Content-Length', String(asset.size));
  }

  if (asset.updated_at) {
    const parsedDate = new Date(asset.updated_at);
    if (!Number.isNaN(parsedDate.getTime())) {
      headers.set('Last-Modified', parsedDate.toUTCString());
    }
  }

  if (isPrivate) {
    headers.set('Cache-Control', 'private, no-store');
    headers.set('Vary', 'Authorization');
  }

  return new Response(null, { status: 200, headers });
}

export async function streamGitHubAsset(params: {
  owner: string;
  repo: string;
  assetId: number | string;
  filename?: string;
  authHeader: string | null;
  rangeHeader: string | null;
  fetchImpl?: typeof fetch;
}): Promise<Response> {
  const fetchFn = params.fetchImpl ?? fetch;
  const assetApiUrl = `https://api.github.com/repos/${params.owner}/${params.repo}/releases/assets/${params.assetId}`;

  const redirectRes = await fetchFn(assetApiUrl, {
    method: 'GET',
    headers: buildGitHubApiHeaders(params.authHeader, 'application/octet-stream'),
    redirect: 'manual',
  });

  if (redirectRes.status !== 302 && redirectRes.status !== 301) {
    await redirectRes.body?.cancel();
    return textError(
      redirectRes.status,
      `Unexpected status from GitHub asset API: ${redirectRes.status}`,
    );
  }

  const location = redirectRes.headers.get('Location');
  await redirectRes.body?.cancel();

  if (!location) {
    return textError(502, 'Missing Location header from GitHub asset API.');
  }

  const validated = validateRedirectUrl(location, assetApiUrl, ALLOWED_ASSET_REDIRECT_HOSTS);
  if (!validated.ok) {
    return textError(502, validated.error);
  }

  // Strip Authorization header before fetching the pre-signed object storage URL.
  const downloadHeaders = new Headers({
    'User-Agent': USER_AGENT,
  });
  if (params.rangeHeader) {
    downloadHeaders.set('Range', params.rangeHeader);
  }

  const fileRes = await fetchFn(validated.url.toString(), {
    method: 'GET',
    headers: downloadHeaders,
    redirect: 'manual',
  });

  return buildProxyResponse(fileRes, {
    filename: params.filename,
    isPrivate: Boolean(params.authHeader),
  });
}

export async function handleAssetRoute(params: {
  pathname: string;
  method: 'GET' | 'HEAD';
  authHeader: string | null;
  rangeHeader: string | null;
  fetchImpl?: typeof fetch;
}): Promise<Response | null> {
  if (!params.pathname.startsWith('/asset/')) {
    return null;
  }

  const match = params.pathname.match(ASSET_ROUTE_PATTERN);
  if (!match) {
    return textError(400, 'Invalid path. Expected: /asset/{owner}/{repo}/{asset_id}');
  }

  const [, owner, repo, assetId] = match;
  if (!owner || !repo || !assetId || !isSafeRepoSegment(owner) || !isSafeRepoSegment(repo)) {
    return textError(400, 'Invalid owner or repository name.');
  }

  const fetchFn = params.fetchImpl ?? fetch;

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

  return streamGitHubAsset({
    owner,
    repo,
    assetId,
    authHeader: params.authHeader,
    rangeHeader: params.rangeHeader,
    fetchImpl: fetchFn,
  });
}
