#!/usr/bin/env node
/**
 * Local end-to-end smoke test against `wrangler dev --port 17664`.
 * Usage:
 *   BASE_URL=http://127.0.0.1:17664 pnpm run test:local
 */

import assert from 'node:assert/strict';

const BASE_URL = (process.env.BASE_URL || 'http://127.0.0.1:17664').replace(/\/$/, '');
const TEST_REPO = process.env.TEST_REPO || 'AaronConlon/upy';
const TEST_ASSET = process.env.TEST_ASSET || 'SHA256SUMS';
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || '';

async function runCase(name, fn) {
  const start = Date.now();
  try {
    await fn();
    console.log(`PASS  ${name} (${Date.now() - start}ms)`);
  } catch (err) {
    console.error(`FAIL  ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

console.log(`Running local smoke tests against ${BASE_URL} (repo: ${TEST_REPO})\n`);

await runCase('GET /healthz returns 200 ok', async () => {
  const res = await fetch(`${BASE_URL}/healthz`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: 'ok' });
});

await runCase('Query token parameter is blocked with 400', async () => {
  const res = await fetch(`${BASE_URL}/r/${TEST_REPO}/latest/${TEST_ASSET}?token=ghp_test`);
  assert.equal(res.status, 400);
});

await runCase('Non-release GitHub URL passthrough is blocked with 403', async () => {
  const res = await fetch(`${BASE_URL}/https://github.com/${TEST_REPO}/blob/main/README.md`);
  assert.equal(res.status, 403);
});

await runCase('Non-release GitHub API path under /repos/ is blocked with 403', async () => {
  const res = await fetch(`${BASE_URL}/repos/${TEST_REPO}/contents/README.md`);
  assert.equal(res.status, 403);
});

let latestTag = '';
let sumsAssetId = 0;

await runCase('Drop-in GitHub Release API: GET /repos/{owner}/{repo}/releases/latest', async () => {
  const headers = {};
  if (GITHUB_TOKEN) headers.Authorization = `Bearer ${GITHUB_TOKEN}`;
  const res = await fetch(`${BASE_URL}/repos/${TEST_REPO}/releases/latest`, { headers });
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.ok(typeof data.tag_name === 'string' && data.tag_name.length > 0, 'missing tag_name');
  latestTag = data.tag_name;
  const asset = (data.assets || []).find((a) => a.name === TEST_ASSET);
  assert.ok(asset, `asset ${TEST_ASSET} not found in ${latestTag}`);
  sumsAssetId = asset.id;
});

await runCase('Public /r/{owner}/{repo}/latest/{filename} streams real release asset', async () => {
  const res = await fetch(`${BASE_URL}/r/${TEST_REPO}/latest/${TEST_ASSET}`);
  assert.equal(res.status, 200);
  const body = await res.text();
  assert.ok(body.trim().length > 0, 'empty SHA256SUMS');
  assert.match(res.headers.get('content-disposition') || '', /filename="SHA256SUMS"/);
});

await runCase('Public passthrough /https://github.com/... (upy selfUpdateProxyURL style)', async () => {
  assert.ok(latestTag, 'latestTag must be resolved first');
  const upstream = `https://github.com/${TEST_REPO}/releases/download/${latestTag}/${TEST_ASSET}`;
  const res = await fetch(`${BASE_URL}/${upstream}`);
  assert.equal(res.status, 200);
  const body = await res.text();
  assert.ok(body.trim().length > 0, 'empty passthrough body');
});

await runCase('Range request returns 206 Partial Content', async () => {
  const res = await fetch(`${BASE_URL}/r/${TEST_REPO}/latest/${TEST_ASSET}`, {
    headers: { Range: 'bytes=0-15' },
  });
  assert.equal(res.status, 206);
  const buf = await res.arrayBuffer();
  assert.equal(buf.byteLength, 16);
});

await runCase('Drop-in asset download: GET /repos/{owner}/{repo}/releases/assets/{id}', async () => {
  assert.ok(sumsAssetId > 0, 'sumsAssetId must be resolved first');
  const headers = { Accept: 'application/octet-stream' };
  if (GITHUB_TOKEN) headers.Authorization = `Bearer ${GITHUB_TOKEN}`;
  const res = await fetch(`${BASE_URL}/repos/${TEST_REPO}/releases/assets/${sumsAssetId}`, {
    headers,
  });
  assert.equal(res.status, 200);
  const body = await res.text();
  assert.ok(body.trim().length > 0, 'empty asset body');
});

await runCase('HEAD /asset/{owner}/{repo}/{id} returns metadata without 403', async () => {
  assert.ok(sumsAssetId > 0, 'sumsAssetId must be resolved first');
  const headers = {};
  if (GITHUB_TOKEN) headers.Authorization = `Bearer ${GITHUB_TOKEN}`;
  const res = await fetch(`${BASE_URL}/asset/${TEST_REPO}/${sumsAssetId}`, {
    method: 'HEAD',
    headers,
  });
  assert.equal(res.status, 200);
  assert.ok(Number(res.headers.get('content-length')) > 0, 'expected positive content-length');
});

if (process.exitCode) {
  console.error('\nSmoke tests failed.');
} else {
  console.log('\nAll local smoke tests passed!');
}
