export type ProxyRouteKind = 'r' | 'asset' | 'github_api' | 'passthrough';

export interface AnalyticsSQLQuery {
  query: string;
  params?: Record<string, string | number | boolean | null> | Array<string | number | boolean | null>;
}

export interface AnalyticsSQLResult<T extends Record<string, unknown> = Record<string, unknown>> {
  data: T[];
  rows: number;
  statistics?: {
    elapsed_ms?: number;
    rows_read?: number;
    bytes_read?: number;
  };
}

export interface AnalyticsSQLBinding {
  query<T extends Record<string, unknown> = Record<string, unknown>>(
    request: AnalyticsSQLQuery,
  ): Promise<AnalyticsSQLResult<T>>;
}

export interface PublicStatsPayload {
  total: number;
  windowDays: number;
  routes: Record<ProxyRouteKind, number>;
  available: boolean;
  privacy: 'anonymous-aggregate-only';
}

const DATASET_NAME = 'upa_metrics';
const WINDOW_DAYS = 90;
const STATS_CACHE_SECONDS = 300;
const STATS_UNAVAILABLE_CACHE_SECONDS = 60;

/**
 * Record an anonymous aggregate data point into Cloudflare Workers Analytics Engine.
 *
 * Strictly zero PII / zero secrets:
 * - No Authorization header / PAT
 * - No repository owner, name, tag, or filename
 * - No client IP, User-Agent, or URL
 *
 * Only stores:
 * - blob1 / index1: static route category ('r' | 'asset' | 'github_api' | 'passthrough')
 * - double1: HTTP status code
 * - double2: 1 (request count unit)
 */
export function recordAnonymousMetric(
  analytics: AnalyticsEngineDataset | undefined,
  route: ProxyRouteKind,
  method: string,
  status: number,
): void {
  if (!analytics || method !== 'GET') {
    return;
  }

  try {
    analytics.writeDataPoint({
      blobs: [route],
      doubles: [status, 1],
      indexes: [route],
    });
  } catch {
    // Metrics must never impact proxy availability or latency.
  }
}

function createEmptyStats(available: boolean): PublicStatsPayload {
  return {
    total: 0,
    windowDays: WINDOW_DAYS,
    routes: {
      r: 0,
      asset: 0,
      github_api: 0,
      passthrough: 0,
    },
    available,
    privacy: 'anonymous-aggregate-only',
  };
}

type RouteCountRow = {
  route?: unknown;
  relays?: unknown;
};

function toSafeCount(value: unknown): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num) || num <= 0) {
    return 0;
  }
  return Math.round(num);
}

export async function queryPublicStats(
  analyticsSql: AnalyticsSQLBinding | undefined,
): Promise<PublicStatsPayload> {
  if (!analyticsSql) {
    return createEmptyStats(false);
  }

  const start = new Date(Date.now() - WINDOW_DAYS * 24 * 60 * 60 * 1000).toISOString();

  try {
    const result = await analyticsSql.query<RouteCountRow>({
      query: `
        SELECT
          blob1 AS route,
          SUM(double2) AS relays
        FROM events.analyticsEngine.${DATASET_NAME}
        WHERE timestamp >= $start
          AND double1 >= 200
          AND double1 < 400
        GROUP BY blob1
      `,
      params: { start },
    });

    const stats = createEmptyStats(true);
    for (const row of result.data ?? []) {
      const route = typeof row.route === 'string' ? row.route : '';
      const count = toSafeCount(row.relays);
      if (
        route === 'r' ||
        route === 'asset' ||
        route === 'github_api' ||
        route === 'passthrough'
      ) {
        stats.routes[route] = count;
        stats.total += count;
      }
    }

    return stats;
  } catch {
    return createEmptyStats(false);
  }
}

export async function handleStatsRoute(
  request: Request,
  analyticsSql: AnalyticsSQLBinding | undefined,
): Promise<Response> {
  const method = request.method;
  const cacheStorage = typeof caches !== 'undefined' ? (caches as CacheStorage & { default?: Cache }).default : undefined;
  const cacheKey = new Request(new URL('/stats', request.url).toString(), { method: 'GET' });

  if (method === 'GET' && cacheStorage) {
    const cached = await cacheStorage.match(cacheKey);
    if (cached) {
      return cached;
    }
  }

  const stats = await queryPublicStats(analyticsSql);
  const maxAge = stats.available ? STATS_CACHE_SECONDS : STATS_UNAVAILABLE_CACHE_SECONDS;
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': `public, max-age=${maxAge}, stale-while-revalidate=${maxAge * 2}`,
    'X-Content-Type-Options': 'nosniff',
  });

  if (method === 'HEAD') {
    return new Response(null, { status: 200, headers });
  }

  const response = new Response(JSON.stringify(stats), { status: 200, headers });

  if (cacheStorage) {
    try {
      await cacheStorage.put(cacheKey, response.clone());
    } catch {
      // Cache write failure should never fail /stats.
    }
  }

  return response;
}
