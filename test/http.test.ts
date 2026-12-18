import { describe, expect, it, vi } from 'vitest';
import {
  buildContentDisposition,
  buildProxyResponse,
  fetchWithSafeRedirects,
} from '../src/http.js';

describe('http helpers', () => {
  describe('buildContentDisposition', () => {
    it('sanitizes control characters and quotes while providing RFC 5987 UTF-8 filename', () => {
      expect(buildContentDisposition('app-linux.tar.gz')).toBe(
        `attachment; filename="app-linux.tar.gz"; filename*=UTF-8''app-linux.tar.gz`,
      );

      expect(buildContentDisposition('evil"\r\nX-Test: 1.zip')).toBe(
        `attachment; filename="evil_X-Test: 1.zip"; filename*=UTF-8''evil%22X-Test%3A%201.zip`,
      );

      expect(buildContentDisposition('中文包.tar.gz')).toBe(
        `attachment; filename="___.tar.gz"; filename*=UTF-8''%E4%B8%AD%E6%96%87%E5%8C%85.tar.gz`,
      );
    });
  });

  describe('buildProxyResponse', () => {
    it('adds private cache headers when isPrivate is true', () => {
      const upstream = new Response('payload', {
        status: 200,
        headers: {
          'Content-Type': 'application/gzip',
          'Content-Length': '7',
          'X-Secret-Upstream': 'drop-me',
        },
      });

      const res = buildProxyResponse(upstream, {
        filename: 'app.tar.gz',
        isPrivate: true,
      });

      expect(res.headers.get('Content-Type')).toBe('application/gzip');
      expect(res.headers.get('Content-Length')).toBe('7');
      expect(res.headers.get('X-Secret-Upstream')).toBeNull();
      expect(res.headers.get('Cache-Control')).toBe('private, no-store');
      expect(res.headers.get('Vary')).toBe('Authorization');
      expect(res.headers.get('Content-Disposition')).toContain('filename="app.tar.gz"');
    });
  });

  describe('fetchWithSafeRedirects', () => {
    it('follows allowlisted redirects without Authorization and forwards Range', async () => {
      const fetchMock = vi
        .fn<typeof fetch>()
        .mockResolvedValueOnce(
          new Response(null, {
            status: 302,
            headers: {
              Location: 'https://objects.githubusercontent.com/bucket/app.tar.gz?sig=1',
            },
          }),
        )
        .mockResolvedValueOnce(
          new Response('partial-data', {
            status: 206,
            headers: { 'Content-Range': 'bytes 0-11/100' },
          }),
        );

      const result = await fetchWithSafeRedirects(
        'https://github.com/owner/repo/releases/download/v1.0.0/app.tar.gz',
        {
          method: 'GET',
          rangeHeader: 'bytes=0-11',
          fetchImpl: fetchMock,
        },
      );

      expect(result.ok).toBe(true);
      expect(result.response.status).toBe(206);
      expect(fetchMock).toHaveBeenCalledTimes(2);

      const secondInit = fetchMock.mock.calls[1]?.[1];
      const secondHeaders = new Headers(secondInit?.headers);
      expect(secondHeaders.get('Authorization')).toBeNull();
      expect(secondHeaders.get('Range')).toBe('bytes=0-11');
    });

    it('blocks redirects to disallowed hosts', async () => {
      const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(
        new Response(null, {
          status: 302,
          headers: { Location: 'https://evil.example.com/payload' },
        }),
      );

      const result = await fetchWithSafeRedirects(
        'https://github.com/owner/repo/releases/download/v1.0.0/app.tar.gz',
        { method: 'GET', fetchImpl: fetchMock },
      );

      expect(result.ok).toBe(false);
      expect(result.response.status).toBe(502);
    });

    it('fails when redirect hops exceed limit', async () => {
      const fetchMock = vi.fn<typeof fetch>().mockImplementation(async () => {
        return new Response(null, {
          status: 302,
          headers: { Location: 'https://github.com/loop' },
        });
      });

      const result = await fetchWithSafeRedirects('https://github.com/start', {
        method: 'GET',
        fetchImpl: fetchMock,
      });

      expect(result.ok).toBe(false);
      expect(result.response.status).toBe(502);
    });
  });
});
