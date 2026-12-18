import { describe, expect, it, vi } from 'vitest';
import { handleRequest } from '../src/index.js';

describe('worker router & public passthrough', () => {
  it('returns 200 on /healthz and /', async () => {
    const health = await handleRequest(new Request('https://gh.example.com/healthz'));
    expect(health.status).toBe(200);
    expect(await health.json()).toEqual({ status: 'ok' });

    const root = await handleRequest(new Request('https://gh.example.com/'));
    expect(root.status).toBe(200);
    expect(await root.text()).toContain('/r/{owner}/{repo}/{tag}/{filename}');
  });

  it('rejects non-GET/HEAD methods with 405', async () => {
    const res = await handleRequest(
      new Request('https://gh.example.com/r/owner/repo/v1/app.tar.gz', { method: 'POST' }),
    );
    expect(res.status).toBe(405);
    expect(res.headers.get('Allow')).toBe('GET, HEAD');
  });

  it('rejects credentials passed via query string', async () => {
    const res = await handleRequest(
      new Request('https://gh.example.com/r/owner/repo/v1/app.tar.gz?token=ghp_leak'),
    );
    expect(res.status).toBe(400);
    expect(await res.text()).toContain('Authorization header');
  });

  it('rejects malformed Authorization headers', async () => {
    const res = await handleRequest(
      new Request('https://gh.example.com/r/owner/repo/v1/app.tar.gz', {
        headers: { Authorization: 'Basic abc' },
      }),
    );
    expect(res.status).toBe(400);
  });

  it('proxies public release passthrough URLs including collapsed slashes and archive codeload redirects', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(null, {
          status: 302,
          headers: {
            Location: 'https://codeload.github.com/owner/repo/tar.gz/refs/tags/v1.0.0',
          },
        }),
      )
      .mockResolvedValueOnce(
        new Response('tar-archive-bytes', {
          status: 200,
          headers: {
            'Content-Type': 'application/x-gzip',
            'Content-Disposition': 'attachment; filename=repo-1.0.0.tar.gz',
          },
        }),
      );

    // Simulate a client/proxy collapsing https:// to https:/
    const res = await handleRequest(
      new Request(
        'https://gh.example.com/https:/github.com/owner/repo/archive/refs/tags/v1.0.0.tar.gz',
        {
          headers: { Authorization: 'Bearer should_not_be_forwarded' },
        },
      ),
      fetchMock,
    );

    expect(res.status).toBe(200);
    expect(await res.text()).toBe('tar-archive-bytes');
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      'https://github.com/owner/repo/archive/refs/tags/v1.0.0.tar.gz',
    );
    const firstHeaders = new Headers(fetchMock.mock.calls[0]?.[1]?.headers);
    expect(firstHeaders.get('Authorization')).toBeNull();
  });

  it('blocks non-release github.com paths and non-github hosts', async () => {
    const nonRelease = await handleRequest(
      new Request('https://gh.example.com/https://github.com/owner/repo/blob/main/README.md'),
    );
    expect(nonRelease.status).toBe(403);

    const otherHost = await handleRequest(
      new Request('https://gh.example.com/https://example.com/owner/repo/releases/download/v1/a'),
    );
    expect(otherHost.status).toBe(403);
  });

  it('returns 502 cleanly when upstream fetch throws', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockRejectedValueOnce(new Error('network error'));
    const res = await handleRequest(
      new Request('https://gh.example.com/r/owner/repo/v1.0.0/app.tar.gz'),
      fetchMock,
    );
    expect(res.status).toBe(502);
  });
});
