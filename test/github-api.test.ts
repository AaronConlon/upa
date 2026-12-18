import { describe, expect, it, vi } from 'vitest';
import { handleRequest } from '../src/index.js';

describe('GitHub Release API drop-in routes (/repos/.../releases...)', () => {
  it('proxies release list with allowlisted pagination params only', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(
      Response.json([{ tag_name: 'v1.0.0' }], {
        headers: { 'X-RateLimit-Remaining': '59' },
      }),
    );

    const res = await handleRequest(
      new Request(
        'https://gh.example.com/repos/AaronConlon/upy/releases?per_page=10&page=2&ignored=1',
      ),
      fetchMock,
    );

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual([{ tag_name: 'v1.0.0' }]);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      'https://api.github.com/repos/AaronConlon/upy/releases?per_page=10&page=2',
    );
    expect(res.headers.get('X-RateLimit-Remaining')).toBe('59');
  });

  it('proxies latest release and tag release metadata with private cache headers when authenticated', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ tag_name: 'v2.0.0' }))
      .mockResolvedValueOnce(Response.json({ tag_name: 'cli/v2.0.0' }));

    const latestRes = await handleRequest(
      new Request('https://gh.example.com/repos/owner/repo/releases/latest', {
        headers: { Authorization: 'Bearer ghp_private' },
      }),
      fetchMock,
    );
    expect(latestRes.status).toBe(200);
    expect(latestRes.headers.get('Cache-Control')).toBe('private, no-store');
    expect(latestRes.headers.get('Vary')).toBe('Authorization');

    const tagRes = await handleRequest(
      new Request('https://gh.example.com/repos/owner/repo/releases/tags/cli/v2.0.0'),
      fetchMock,
    );
    expect(tagRes.status).toBe(200);
    expect(fetchMock.mock.calls[1]?.[0]).toBe(
      'https://api.github.com/repos/owner/repo/releases/tags/cli/v2.0.0',
    );
  });

  it('streams binary asset when Accept is application/octet-stream and strips Authorization on S3 redirect', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(null, {
          status: 302,
          headers: {
            Location: 'https://objects.githubusercontent.com/private/upy-linux-x64?sig=1',
          },
        }),
      )
      .mockResolvedValueOnce(
        new Response('binary-content', {
          status: 200,
          headers: { 'Content-Type': 'application/octet-stream', 'Content-Length': '14' },
        }),
      );

    const res = await handleRequest(
      new Request('https://gh.example.com/repos/owner/repo/releases/assets/98765', {
        headers: {
          Authorization: 'Bearer ghp_private',
          Accept: 'application/octet-stream',
          Range: 'bytes=0-13',
        },
      }),
      fetchMock,
    );

    expect(res.status).toBe(200);
    expect(await res.text()).toBe('binary-content');
    expect(res.headers.get('Cache-Control')).toBe('private, no-store');

    const s3Headers = new Headers(fetchMock.mock.calls[1]?.[1]?.headers);
    expect(s3Headers.get('Authorization')).toBeNull();
    expect(s3Headers.get('Range')).toBe('bytes=0-13');
  });

  it('returns JSON metadata for asset endpoint when Accept is application/vnd.github+json', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(
      Response.json({ id: 98765, name: 'upy-linux-x64', size: 1234 }),
    );

    const res = await handleRequest(
      new Request('https://gh.example.com/repos/owner/repo/releases/assets/98765', {
        headers: { Accept: 'application/vnd.github+json' },
      }),
      fetchMock,
    );

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ id: 98765, name: 'upy-linux-x64', size: 1234 });
  });

  it('blocks non-release GitHub API endpoints under /repos/', async () => {
    const res = await handleRequest(
      new Request('https://gh.example.com/repos/owner/repo/contents/secret.env'),
    );
    expect(res.status).toBe(403);
  });
});
