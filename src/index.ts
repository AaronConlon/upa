import {
  type AnalyticsSQLBinding,
  handleStatsRoute,
  recordAnonymousMetric,
} from './analytics.js';
import { textError } from './http.js';
import { handleAssetRoute } from './routes/asset.js';
import { handleGitHubApiRoute } from './routes/github-api.js';
import { handlePassthroughRoute } from './routes/passthrough.js';
import { handleReleaseRoute } from './routes/release.js';
import { findForbiddenQueryParam, parseAuthorizationHeader } from './security.js';
import { FAVICON_SVG, ROBOTS_TXT, SITEMAP_XML, renderDocsHtml, renderHomeHtml } from './site.js';

export interface Env {
  ASSETS?: Fetcher;
  ANALYTICS?: AnalyticsEngineDataset;
  ANALYTICS_SQL?: AnalyticsSQLBinding;
}

export async function handleRequest(
  request: Request,
  fetchImpl?: typeof fetch,
  env?: Env,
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

    if (url.pathname === '/stats') {
      return handleStatsRoute(request, env?.ANALYTICS_SQL);
    }

    if (
      env?.ASSETS &&
      (url.pathname === '/' ||
        url.pathname === '/docs' ||
        url.pathname === '/docs/' ||
        url.pathname === '/robots.txt' ||
        url.pathname === '/sitemap.xml' ||
        url.pathname === '/favicon.svg' ||
        url.pathname === '/favicon.png' ||
        url.pathname === '/apple-touch-icon.png' ||
        url.pathname === '/logo.png' ||
        url.pathname === '/author-avatar.jpg' ||
        url.pathname === '/og-image.jpg' ||
        url.pathname.startsWith('/assets/'))
    ) {
      return env.ASSETS.fetch(request);
    }

    if (url.pathname === '/') {
      return new Response(method === 'HEAD' ? null : renderHomeHtml(url.origin), {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    if (url.pathname === '/docs' || url.pathname === '/docs/') {
      return new Response(method === 'HEAD' ? null : renderDocsHtml(url.origin), {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    if (url.pathname === '/robots.txt') {
      return new Response(method === 'HEAD' ? null : ROBOTS_TXT, {
        status: 200,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
        },
      });
    }

    if (url.pathname === '/sitemap.xml') {
      return new Response(method === 'HEAD' ? null : SITEMAP_XML, {
        status: 200,
        headers: {
          'Content-Type': 'application/xml; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
        },
      });
    }

    if (url.pathname === '/favicon.svg') {
      return new Response(method === 'HEAD' ? null : FAVICON_SVG, {
        status: 200,
        headers: {
          'Content-Type': 'image/svg+xml',
          'Cache-Control': 'public, max-age=86400',
        },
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
      recordAnonymousMetric(env?.ANALYTICS, 'r', method, releaseRes.status);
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
      recordAnonymousMetric(env?.ANALYTICS, 'asset', method, assetRes.status);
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
      recordAnonymousMetric(env?.ANALYTICS, 'github_api', method, githubApiRes.status);
      return githubApiRes;
    }

    const passthroughRes = await handlePassthroughRoute({
      pathname: url.pathname,
      method,
      rangeHeader,
      fetchImpl,
    });
    if (passthroughRes) {
      recordAnonymousMetric(env?.ANALYTICS, 'passthrough', method, passthroughRes.status);
      return passthroughRes;
    }

    return textError(404, 'Not Found');
  } catch {
    return textError(502, 'Upstream request failed.');
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return handleRequest(request, undefined, env);
  },
} satisfies ExportedHandler<Env>;
