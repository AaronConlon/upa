import {
  buildGitHubApiHeaders,
  buildProxyResponse,
  fetchWithSafeRedirects,
  textError,
} from '../http.js';
import { decodePathSegment, isSafeRepoSegment } from '../security.js';
import {
  type GitHubAssetMetadata,
  buildAssetHeadResponse,
  streamGitHubAsset,
} from './asset.js';

// Anchor filename as the final segment so Git tags containing "/" (e.g. cli/v1.0.0) work.
const RELEASE_ROUTE_PATTERN = /^\/r\/([^/]+)\/([^/]+)\/(.+)\/([^/]+)$/;

function encodeTagPath(tag: string): string {
  return tag
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

interface GitHubReleaseResponse {
  assets?: GitHubAssetMetadata[];
}

export async function handleReleaseRoute(params: {
  pathname: string;
  method: 'GET' | 'HEAD';
  authHeader: string | null;
  rangeHeader: string | null;
  fetchImpl?: typeof fetch;
}): Promise<Response | null> {
  if (!params.pathname.startsWith('/r/')) {
    return null;
  }

  const match = params.pathname.match(RELEASE_ROUTE_PATTERN);
  if (!match) {
    return textError(400, 'Invalid path. Expected: /r/{owner}/{repo}/{tag}/{filename}');
  }

  const [, owner, repo, rawTag, rawFilename] = match;
  if (!owner || !repo || !rawTag || !rawFilename) {
    return textError(400, 'Invalid path. Expected: /r/{owner}/{repo}/{tag}/{filename}');
  }

  if (!isSafeRepoSegment(owner) || !isSafeRepoSegment(repo)) {
    return textError(400, 'Invalid owner or repository name.');
  }

  const tag = decodePathSegment(rawTag);
  const filename = decodePathSegment(rawFilename);
  if (tag === null || filename === null) {
    return textError(400, 'Invalid URL encoding in tag or filename.');
  }

  const fetchFn = params.fetchImpl ?? fetch;

  // Public downloads bypass api.github.com to avoid the 60 req/hr unauthenticated IP rate limit.
  if (!params.authHeader) {
    const publicUrl =
      tag === 'latest'
        ? `https://github.com/${owner}/${repo}/releases/latest/download/${encodeURIComponent(filename)}`
        : `https://github.com/${owner}/${repo}/releases/download/${encodeTagPath(tag)}/${encodeURIComponent(filename)}`;

    const result = await fetchWithSafeRedirects(publicUrl, {
      method: params.method,
      rangeHeader: params.rangeHeader,
      fetchImpl: fetchFn,
    });

    if (!result.ok) {
      return result.response;
    }

    if (!result.response.ok) {
      return buildProxyResponse(result.response, { isPrivate: false });
    }

    return buildProxyResponse(result.response, {
      filename,
      isPrivate: false,
    });
  }

  // Authenticated downloads query GitHub Release metadata first.
  const releaseApiUrl =
    tag === 'latest'
      ? `https://api.github.com/repos/${owner}/${repo}/releases/latest`
      : `https://api.github.com/repos/${owner}/${repo}/releases/tags/${encodeTagPath(tag)}`;

  const metaRes = await fetchFn(releaseApiUrl, {
    method: 'GET',
    headers: buildGitHubApiHeaders(params.authHeader, 'application/vnd.github+json'),
  });

  if (!metaRes.ok) {
    await metaRes.body?.cancel();
    return textError(metaRes.status, `GitHub API error: ${metaRes.status}`);
  }

  const releaseData = (await metaRes.json()) as GitHubReleaseResponse;
  const asset = releaseData.assets?.find((item) => item.name === filename);
  if (!asset) {
    return textError(404, `Asset "${filename}" not found in release "${tag}".`);
  }

  if (params.method === 'HEAD') {
    return buildAssetHeadResponse(asset, true);
  }

  return streamGitHubAsset({
    owner,
    repo,
    assetId: asset.id,
    filename,
    authHeader: params.authHeader,
    rangeHeader: params.rangeHeader,
    fetchImpl: fetchFn,
  });
}
