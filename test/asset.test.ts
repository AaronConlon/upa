import { describe, expect, it, vi } from 'vitest';
import { handleAssetRoute } from '../src/routes/asset.js';

describe('/asset route', () => {
  it('returns null for unrelated paths', async () => {
    const res = await handleAssetRoute({
      pathname: '/r/owner/repo/v1/file.tar.gz',
      method: 'GET',
      authHeader: null,
      rangeHeader: null,
    });
    expect(res).toBeNull();
  });

  it('rejects non-numeric asset IDs', async () => {
    const res = await handleAssetRoute({
      pathname: '/asset/owner/repo/not-a-number',
      method: 'GET',
      authHeader: null,
      rangeHeader: null,
    });
    expect(res?.status).toBe(400);
  });

  it('intercepts 302 redirect, strips Authorization, and streams private asset', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(null, {
          status: 302,
          headers: {
            Location: 'https://objects.githubusercontent.com/private/file.tar.gz?sig=abc',
          },
        }),
      )
      .mockResolvedValueOnce(
        new Response('binary-stream', {
          status: 200,
          headers: {
            'Content-Type': 'application/octet-stream',
            'Content-Length': '13',
          },
        }),
      );

    const res = await handleAssetRoute({
      pathname: '/asset/owner/repo/12345',
      method: 'GET',
      authHeader: 'Bearer ghp_secret',
      rangeHeader: 'bytes=0-12',
      fetchImpl: fetchMock,
    });

    expect(res?.status).toBe(200);
    expect(await res?.text()).toBe('binary-stream');
    expect(res?.headers.get('Cache-Control')).toBe('private, no-store');
    expect(res?.headers.get('Vary')).toBe('Authorization');

    const apiHeaders = new Headers(fetchMock.mock.calls[0]?.[1]?.headers);
    expect(apiHeaders.get('Authorization')).toBe('Bearer ghp_secret');
    expect(apiHeaders.get('Accept')).toBe('application/octet-stream');
    expect(apiHeaders.get('X-GitHub-Api-Version')).toBe('2022-11-28');

    const s3Headers = new Headers(fetchMock.mock.calls[1]?.[1]?.headers);
    expect(s3Headers.get('Authorization')).toBeNull();
    expect(s3Headers.get('Range')).toBe('bytes=0-12');
  });

  it('handles HEAD using GitHub JSON metadata without calling S3', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(
      Response.json({
        id: 12345,
        name: 'app-linux-amd64.tar.gz',
        size: 4096,
        content_type: 'application/gzip',
        updated_at: '2026-12-01T00:00:00Z',
      }),
    );

    const res = await handleAssetRoute({
      pathname: '/asset/owner/repo/12345',
      method: 'HEAD',
      authHeader: 'Bearer ghp_secret',
      rangeHeader: null,
      fetchImpl: fetchMock,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(res?.status).toBe(200);
    expect(res?.headers.get('Content-Length')).toBe('4096');
    expect(res?.headers.get('Content-Type')).toBe('application/gzip');
    expect(res?.headers.get('Content-Disposition')).toContain('filename="app-linux-amd64.tar.gz"');
    expect(res?.headers.get('Cache-Control')).toBe('private, no-store');
  });

  it('blocks SSRF when asset API redirects to non-allowlisted host', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(
      new Response(null, {
        status: 302,
        headers: { Location: 'https://internal.example.com/secret' },
      }),
    );

    const res = await handleAssetRoute({
      pathname: '/asset/owner/repo/12345',
      method: 'GET',
      authHeader: 'Bearer ghp_secret',
      rangeHeader: null,
      fetchImpl: fetchMock,
    });

    expect(res?.status).toBe(502);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
