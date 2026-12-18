import { describe, expect, it, vi } from 'vitest';
import { handleReleaseRoute } from '../src/routes/release.js';

describe('/r route', () => {
  it('routes unauthenticated latest requests directly to github.com without calling api.github.com', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(null, {
          status: 302,
          headers: {
            Location: 'https://release-assets.githubusercontent.com/public/app.tar.gz',
          },
        }),
      )
      .mockResolvedValueOnce(
        new Response('public-bytes', {
          status: 200,
          headers: { 'Content-Type': 'application/gzip', 'Content-Length': '12' },
        }),
      );

    const res = await handleReleaseRoute({
      pathname: '/r/owner/repo/latest/app.tar.gz',
      method: 'GET',
      authHeader: null,
      rangeHeader: null,
      fetchImpl: fetchMock,
    });

    expect(res?.status).toBe(200);
    expect(await res?.text()).toBe('public-bytes');
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      'https://github.com/owner/repo/releases/latest/download/app.tar.gz',
    );
    expect(res?.headers.get('Cache-Control')).toBeNull();
  });

  it('supports Git tags containing slashes (e.g. cli/v1.2.0)', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        Response.json({
          assets: [{ id: 99, name: 'cli-darwin.tar.gz', size: 100 }],
        }),
      )
      .mockResolvedValueOnce(
        new Response(null, {
          status: 302,
          headers: { Location: 'https://objects.githubusercontent.com/cli-darwin.tar.gz' },
        }),
      )
      .mockResolvedValueOnce(new Response('ok', { status: 200 }));

    const res = await handleReleaseRoute({
      pathname: '/r/owner/repo/cli/v1.2.0/cli-darwin.tar.gz',
      method: 'GET',
      authHeader: 'Bearer ghp_token',
      rangeHeader: null,
      fetchImpl: fetchMock,
    });

    expect(res?.status).toBe(200);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      'https://api.github.com/repos/owner/repo/releases/tags/cli/v1.2.0',
    );
  });

  it('answers authenticated HEAD directly from release metadata without touching S3', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(
      Response.json({
        assets: [
          {
            id: 77,
            name: 'server.bin',
            size: 8192,
            content_type: 'application/octet-stream',
            updated_at: '2026-12-10T12:00:00Z',
          },
        ],
      }),
    );

    const res = await handleReleaseRoute({
      pathname: '/r/owner/repo/v1.0.0/server.bin',
      method: 'HEAD',
      authHeader: 'Bearer ghp_token',
      rangeHeader: null,
      fetchImpl: fetchMock,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(res?.status).toBe(200);
    expect(res?.headers.get('Content-Length')).toBe('8192');
    expect(res?.headers.get('Cache-Control')).toBe('private, no-store');
    expect(res?.headers.get('Vary')).toBe('Authorization');
  });

  it('returns 404 when asset filename is not found in the release', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(
      Response.json({
        assets: [{ id: 1, name: 'other.tar.gz' }],
      }),
    );

    const res = await handleReleaseRoute({
      pathname: '/r/owner/repo/v1.0.0/missing.tar.gz',
      method: 'GET',
      authHeader: 'Bearer ghp_token',
      rangeHeader: null,
      fetchImpl: fetchMock,
    });

    expect(res?.status).toBe(404);
  });
});
