import { textError } from './http.js';
import { handleAssetRoute } from './routes/asset.js';
import { handleGitHubApiRoute } from './routes/github-api.js';
import { handlePassthroughRoute } from './routes/passthrough.js';
import { handleReleaseRoute } from './routes/release.js';
import { findForbiddenQueryParam, parseAuthorizationHeader } from './security.js';

const USAGE_TEXT = [
  'upa - Stateless zero-logging GitHub Release proxy',
  '',
  'Endpoints:',
  '  GET|HEAD /r/{owner}/{repo}/{tag}/{filename}         (optional Authorization header)',
  '  GET|HEAD /r/{owner}/{repo}/latest/{filename}        (optional Authorization header)',
  '  GET|HEAD /asset/{owner}/{repo}/{asset_id}           (optional Authorization header)',
  '  GET|HEAD /repos/{owner}/{repo}/releases[/*]         (GitHub Release API drop-in)',
  '  GET|HEAD /https://github.com/{owner}/{repo}/releases/download/{tag}/{filename}',
  '  GET|HEAD /https://github.com/{owner}/{repo}/archive/{ref}',
  '  GET      /healthz',
].join('\n');

export async function handleRequest(
  request: Request,
  fetchImpl?: typeof fetch,
): Promise<Response> {
  try {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return textError(405, 'Method Not Allowed. Only GET and HEAD are supported.', {
        Allow: 'GET, HEAD',
      });
    }

    const method = request.method;
    const url = new URL(request.url);

    if (url.pathname === '/healthz') {
      return method === 'HEAD'
        ? new Response(null, {
            status: 200,
            headers: { 'Content-Type': 'application/json; charset=utf-8' },
          })
        : Response.json({ status: 'ok' });
    }

    if (url.pathname === '/') {
      return new Response(method === 'HEAD' ? null : USAGE_TEXT, {
        status: 200,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }

    const forbiddenParam = findForbiddenQueryParam(url);
    if (forbiddenParam) {
      return textError(
        400,
        `Passing credentials via query parameter ("${forbiddenParam}") is disabled. Use the Authorization header instead.`,
      );
    }

    const authResult = parseAuthorizationHeader(request.headers.get('Authorization'));
    if (!authResult.ok) {
      return textError(400, authResult.error);
    }

    const rangeHeader = request.headers.get('Range');

    const releaseRes = await handleReleaseRoute({
      pathname: url.pathname,
      method,
      authHeader: authResult.value,
      rangeHeader,
      fetchImpl,
    });
    if (releaseRes) {
      return releaseRes;
    }

    const assetRes = await handleAssetRoute({
      pathname: url.pathname,
      method,
      authHeader: authResult.value,
      rangeHeader,
      fetchImpl,
    });
    if (assetRes) {
      return assetRes;
    }

    const githubApiRes = await handleGitHubApiRoute({
      url,
      method,
      acceptHeader: request.headers.get('Accept'),
      authHeader: authResult.value,
      rangeHeader,
      fetchImpl,
    });
    if (githubApiRes) {
      return githubApiRes;
    }

    const passthroughRes = await handlePassthroughRoute({
      pathname: url.pathname,
      method,
      rangeHeader,
      fetchImpl,
    });
    if (passthroughRes) {
      return passthroughRes;
    }

    return textError(404, 'Not Found');
  } catch {
    return textError(502, 'Upstream request failed.');
  }
}

export default {
  async fetch(request: Request): Promise<Response> {
    return handleRequest(request);
  },
} satisfies ExportedHandler;
