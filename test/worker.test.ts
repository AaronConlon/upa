import { describe, expect, it, vi } from 'vitest';
import { handleRequest } from '../src/index.js';

describe('worker router & public passthrough', () => {
  it('returns 200 on /healthz, /, /docs, /robots.txt, /sitemap.xml, and /favicon.svg', async () => {
    const health = await handleRequest(new Request('https://upa.i5lin.top/healthz'));
    expect(health.status).toBe(200);
    expect(await health.json()).toEqual({ status: 'ok' });

    const root = await handleRequest(new Request('https://upa.i5lin.top/'));
    expect(root.status).toBe(200);
    expect(root.headers.get('Content-Type')).toContain('text/html');
    const html = await root.text();
    expect(html).toContain('<link rel="canonical" href="https://upa.i5lin.top/">');
    expect(html).toContain('application/ld+json');
    expect(html).toContain('showSaveFilePicker');

    const docs = await handleRequest(new Request('https://upa.i5lin.top/docs'));
    expect(docs.status).toBe(200);
    expect(docs.headers.get('Content-Type')).toContain('text/html');
    const docsHtml = await docs.text();
    expect(docsHtml).toContain('<link rel="canonical" href="https://upa.i5lin.top/docs">');
    expect(docsHtml).toContain('TechArticle');

    const robots = await handleRequest(new Request('https://upa.i5lin.top/robots.txt'));
    expect(robots.status).toBe(200);
    expect(await robots.text()).toContain('Sitemap: https://upa.i5lin.top/sitemap.xml');

    const sitemap = await handleRequest(new Request('https://upa.i5lin.top/sitemap.xml'));
    expect(sitemap.status).toBe(200);
    expect(sitemap.headers.get('Content-Type')).toContain('application/xml');
    const sitemapXml = await sitemap.text();
    expect(sitemapXml).toContain('<loc>https://upa.i5lin.top/</loc>');
    expect(sitemapXml).toContain('<loc>https://upa.i5lin.top/docs</loc>');

    const favicon = await handleRequest(new Request('https://upa.i5lin.top/favicon.svg'));
    expect(favicon.status).toBe(200);
    expect(favicon.headers.get('Content-Type')).toContain('image/svg+xml');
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
