import { describe, expect, it } from 'vitest';
import {
  ALLOWED_ASSET_REDIRECT_HOSTS,
  decodePathSegment,
  findForbiddenQueryParam,
  isSafeRepoSegment,
  parseAuthorizationHeader,
  validateRedirectUrl,
} from '../src/security.js';

describe('security guards', () => {
  describe('findForbiddenQueryParam', () => {
    it('detects secret-like query parameters case-insensitively', () => {
      expect(findForbiddenQueryParam(new URL('https://gh.example.com/r/a/b/v1/f?token=123'))).toBe(
        'token',
      );
      expect(findForbiddenQueryParam(new URL('https://gh.example.com/r/a/b/v1/f?PAT=123'))).toBe(
        'PAT',
      );
      expect(
        findForbiddenQueryParam(new URL('https://gh.example.com/r/a/b/v1/f?access_token=abc')),
      ).toBe('access_token');
      expect(
        findForbiddenQueryParam(new URL('https://gh.example.com/r/a/b/v1/f?gh_token=abc')),
      ).toBe('gh_token');
    });

    it('returns null when no forbidden query parameter is present', () => {
      expect(
        findForbiddenQueryParam(new URL('https://gh.example.com/r/a/b/v1/f?download=1')),
      ).toBeNull();
    });
  });

  describe('parseAuthorizationHeader', () => {
    it('allows absent Authorization header', () => {
      expect(parseAuthorizationHeader(null)).toEqual({ ok: true, value: null });
    });

    it('allows Bearer and token schemes', () => {
      expect(parseAuthorizationHeader('Bearer ghp_abc123')).toEqual({
        ok: true,
        value: 'Bearer ghp_abc123',
      });
      expect(parseAuthorizationHeader('token github_pat_xyz')).toEqual({
        ok: true,
        value: 'token github_pat_xyz',
      });
    });

    it('rejects empty, unsupported schemes, or injected newlines', () => {
      expect(parseAuthorizationHeader('   ').ok).toBe(false);
      expect(parseAuthorizationHeader('Basic dXNlcjpwYXNz').ok).toBe(false);
      expect(parseAuthorizationHeader('Bearer abc\r\nX-Injected: 1').ok).toBe(false);
      expect(parseAuthorizationHeader('Bearer two words').ok).toBe(false);
    });
  });

  describe('isSafeRepoSegment', () => {
    it('accepts valid GitHub owner/repo names', () => {
      expect(isSafeRepoSegment('AaronConlon')).toBe(true);
      expect(isSafeRepoSegment('my-repo_1.0')).toBe(true);
    });

    it('rejects traversal or invalid characters', () => {
      expect(isSafeRepoSegment('.')).toBe(false);
      expect(isSafeRepoSegment('..')).toBe(false);
      expect(isSafeRepoSegment('a/b')).toBe(false);
      expect(isSafeRepoSegment('repo?x=1')).toBe(false);
    });
  });

  describe('decodePathSegment', () => {
    it('decodes valid URI components and rejects malformed sequences', () => {
      expect(decodePathSegment('app%20v1.tar.gz')).toBe('app v1.tar.gz');
      expect(decodePathSegment('%E0%A4%A')).toBeNull();
    });
  });

  describe('validateRedirectUrl', () => {
    it('accepts allowlisted HTTPS hosts', () => {
      const res = validateRedirectUrl(
        'https://objects.githubusercontent.com/github-production-release-asset/file.tar.gz',
        'https://api.github.com/',
        ALLOWED_ASSET_REDIRECT_HOSTS,
      );
      expect(res.ok).toBe(true);
    });

    it('rejects non-HTTPS, non-allowlisted hosts, and embedded credentials', () => {
      expect(
        validateRedirectUrl('http://objects.githubusercontent.com/a', 'https://api.github.com/')
          .ok,
      ).toBe(false);
      expect(
        validateRedirectUrl('https://evil.example.com/a', 'https://api.github.com/').ok,
      ).toBe(false);
      expect(
        validateRedirectUrl(
          'https://user:pass@objects.githubusercontent.com/a',
          'https://api.github.com/',
        ).ok,
      ).toBe(false);
    });
  });
});
