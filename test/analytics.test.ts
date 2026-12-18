import { describe, expect, it, vi } from 'vitest';
import {
  type AnalyticsSQLBinding,
  type PublicStatsPayload,
  queryPublicStats,
  recordAnonymousMetric,
} from '../src/analytics.js';
import { handleRequest } from '../src/index.js';

describe('anonymous analytics metrics', () => {
  it('writes strictly anonymous route and status data points for GET requests', () => {
    const writeDataPoint = vi.fn();
    const dataset = { writeDataPoint } as unknown as AnalyticsEngineDataset;

    recordAnonymousMetric(dataset, 'r', 'GET', 200);

    expect(writeDataPoint).toHaveBeenCalledTimes(1);
    expect(writeDataPoint).toHaveBeenCalledWith({
      blobs: ['r'],
      doubles: [200, 1],
      indexes: ['r'],
    });
  });

  it('skips HEAD requests to avoid double-counting preflight probes', () => {
    const writeDataPoint = vi.fn();
    const dataset = { writeDataPoint } as unknown as AnalyticsEngineDataset;

    recordAnonymousMetric(dataset, 'r', 'HEAD', 200);

    expect(writeDataPoint).not.toHaveBeenCalled();
  });

  it('never throws when Analytics Engine writeDataPoint fails', () => {
    const dataset = {
      writeDataPoint: vi.fn(() => {
        throw new Error('analytics unavailable');
      }),
    } as unknown as AnalyticsEngineDataset;

    expect(() => recordAnonymousMetric(dataset, 'asset', 'GET', 206)).not.toThrow();
  });

  it('aggregates route counts from Analytics SQL binding', async () => {
    const analyticsSql: AnalyticsSQLBinding = {
      query: vi.fn(async () => ({
        data: [
          { route: 'r', relays: 120 },
          { route: 'passthrough', relays: 45 },
          { route: 'asset', relays: 10 },
          { route: 'github_api', relays: '5' },
        ],
        rows: 4,
      })) as AnalyticsSQLBinding['query'],
    };

    const stats = await queryPublicStats(analyticsSql);
    expect(stats).toEqual({
      total: 180,
      windowDays: 90,
      routes: {
        r: 120,
        asset: 10,
        github_api: 5,
        passthrough: 45,
      },
      available: true,
      privacy: 'anonymous-aggregate-only',
    });
  });

  it('degrades gracefully when Analytics SQL binding is missing or errors', async () => {
    const noBinding = await queryPublicStats(undefined);
    expect(noBinding.available).toBe(false);
    expect(noBinding.total).toBe(0);

    const failingBinding: AnalyticsSQLBinding = {
      query: vi.fn(async () => {
        throw new Error('dataset not created yet');
      }) as AnalyticsSQLBinding['query'],
    };

    const failed = await queryPublicStats(failingBinding);
    expect(failed.available).toBe(false);
    expect(failed.total).toBe(0);
  });

  it('serves GET /stats and records anonymous proxy metrics without leaking repo or PAT', async () => {
    const writeDataPoint = vi.fn();
    const analytics = { writeDataPoint } as unknown as AnalyticsEngineDataset;
    const analyticsSql: AnalyticsSQLBinding = {
      query: vi.fn(async () => ({
        data: [{ route: 'passthrough', relays: 42 }],
        rows: 1,
      })) as AnalyticsSQLBinding['query'],
    };

    const mockFetch: typeof fetch = async () =>
      new Response('binary-content', {
        status: 200,
        headers: { 'Content-Type': 'application/octet-stream' },
      });

    const proxyRes = await handleRequest(
      new Request('https://upa.i5lin.top/r/secret-org/private-repo/v1.0.0/app.tar.gz', {
        method: 'GET',
      }),
      mockFetch,
      { ANALYTICS: analytics, ANALYTICS_SQL: analyticsSql },
    );
    expect(proxyRes.status).toBe(200);
    expect(writeDataPoint).toHaveBeenCalledTimes(1);
    const payload = JSON.stringify(writeDataPoint.mock.calls[0]?.[0]);
    expect(payload).not.toContain('secret-org');
    expect(payload).not.toContain('private-repo');
    expect(payload).not.toContain('app.tar.gz');

    const statsRes = await handleRequest(
      new Request('https://upa.i5lin.top/stats', { method: 'GET' }),
      mockFetch,
      { ANALYTICS: analytics, ANALYTICS_SQL: analyticsSql },
    );
    expect(statsRes.status).toBe(200);
    const body = (await statsRes.json()) as PublicStatsPayload;
    expect(body.available).toBe(true);
    expect(body.total).toBe(42);
    expect(body.routes.passthrough).toBe(42);
    expect(body.privacy).toBe('anonymous-aggregate-only');
  });
});
