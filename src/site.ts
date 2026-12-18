const SITE_ORIGIN = 'https://upa.i5lin.top';
const REPO_URL = 'https://github.com/AaronConlon/upa';
const UPY_REPO_URL = 'https://github.com/AaronConlon/upy';
const DEPLOY_URL = `https://deploy.workers.cloudflare.com/?url=${REPO_URL}`;

export const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <rect width="64" height="64" rx="14" fill="#121215"/>
  <rect x="2" y="2" width="60" height="60" rx="12" stroke="#F38020" stroke-opacity="0.35" stroke-width="2"/>
  <path d="M18 39.5V21h7.5v17.5c0 3.7 2.3 5.9 6.5 5.9s6.5-2.2 6.5-5.9V21H46v18.5C46 47.4 40.4 52 32 52s-14-4.6-14-12.5Z" fill="#FBF9F6"/>
  <circle cx="48" cy="16" r="5.5" fill="#F38020"/>
</svg>`;

export const ROBOTS_TXT = `User-agent: *
Allow: /

Sitemap: ${SITE_ORIGIN}/sitemap.xml
`;

export const SITEMAP_XML = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_ORIGIN}/</loc>
    <lastmod>2026-12-18</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`;

const STRUCTURED_DATA = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      name: 'upa — 无状态 GitHub Release 边缘加速代理',
      alternateName: 'upa',
      url: `${SITE_ORIGIN}/`,
      description:
        '基于 Cloudflare Workers 构建的无状态、零留痕 GitHub Release 代理加速服务。支持公开仓库 200MB 内浏览器内存流式代理下载，以及私有仓库 CLI / upy / GitHub API 兼容透传。',
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Any',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      isAccessibleForFree: true,
      codeRepository: REPO_URL,
      license: `${REPO_URL}/blob/main/LICENSE`,
    },
    {
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: '为什么网页端代理下载限制在 200 MB 以内？超过 200 MB 怎么办？',
          acceptedAnswer: {
            '@type': 'Answer',
            text: '网页端通过 fetch 与 ReadableStream 将文件流式读取到浏览器内存中，完成后组装 Blob 触发保存。为避免大文件耗尽标签页内存，在 Content-Length 预检与流式分块读取阶段均强制限制 200 MB。超过 200 MB 请使用一键复制的 curl 或 upy 命令在终端下载，支持断点续传。',
          },
        },
        {
          '@type': 'Question',
          name: '私有仓库如何通过 upa 下载？',
          acceptedAnswer: {
            '@type': 'Answer',
            text: '请使用 curl 或 upy，配合仅授予目标仓库 Contents Read-only 权限的 GitHub Fine-grained PAT，通过 Authorization: Bearer 请求头访问 /r/...、/asset/... 或 /repos/.../releases... 端点。',
          },
        },
        {
          '@type': 'Question',
          name: 'upa 会记录我的 GitHub Token 或缓存文件吗？',
          acceptedAnswer: {
            '@type': 'Answer',
            text: '不会。upa 零存储、零日志，不绑定 KV/D1/R2，关闭持久化日志，禁止通过 URL Query 传入 Token，且私有响应强制返回 Cache-Control: private, no-store。',
          },
        },
      ],
    },
  ],
});

export function renderHomeHtml(origin: string = SITE_ORIGIN): string {
  const safeOrigin = origin.replace(/\/$/, '');
  const displayHost = safeOrigin.replace(/^https?:\/\//, '');
  const canonicalUrl = `${SITE_ORIGIN}/`;

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>upa — 无状态 GitHub Release 边缘加速代理与在线流式下载</title>
  <meta name="description" content="基于 Cloudflare Workers 的无状态、零留痕 GitHub Release 边缘代理加速服务。支持输入公开 Release 地址零内存流式直存本地电脑，并提供完整 CLI、GitHub Release API 与 upy 集成文档。">
  <meta name="keywords" content="GitHub Release 代理, GitHub Release 加速, Cloudflare Workers, 私有仓库 Release 下载, upa, upy">
  <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
  <meta name="theme-color" content="#121215">
  <link rel="canonical" href="${canonicalUrl}">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="upa">
  <meta property="og:locale" content="zh_CN">
  <meta property="og:url" content="${canonicalUrl}">
  <meta property="og:title" content="upa — 无状态 GitHub Release 边缘加速代理与在线流式下载">
  <meta property="og:description" content="零存储、零日志的 Cloudflare Workers GitHub Release 加速代理。支持网页 200MB 内存流式下载，原生兼容 curl、upy 与私有仓库 Header 鉴权。">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="upa — 无状态 GitHub Release 边缘加速代理与在线流式下载">
  <meta name="twitter:description" content="基于 Cloudflare Workers 的零留痕 GitHub Release 代理加速，支持公开仓库在线流式下载与私有仓库 CLI 透传。">
  <script type="application/ld+json">${STRUCTURED_DATA}</script>
  <style>
    :root {
      --cf-orange: #F38020;
      --cf-orange-bright: #FF9436;
      --cf-orange-deep: #B54400;
      --cf-orange-soft: #FFF4EB;
      --cf-orange-border: #FCD5B5;

      --canvas: #FBF9F6;
      --surface: #FFFFFF;
      --surface-warm: #F5F1EB;
      --ink: #121215;
      --ink-secondary: #4A4A55;
      --ink-muted: #5E5E6A;
      --border: #E6E0D8;
      --border-strong: #D3CBC0;

      --dark: #121215;
      --dark-elevated: #1A1A1F;
      --dark-border: #2B2B33;
      --dark-ink: #F4F4F6;
      --dark-muted: #A1A1AA;
      --dark-orange: #FF9A44;
      --dark-green: #34D399;
      --dark-danger: #FCA5A5;

      --radius: 14px;
      --radius-sm: 8px;
      --mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Monaco, Consolas, monospace;
      --sans: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
    }

    *, *::before, *::after { box-sizing: border-box; }

    html {
      scroll-behavior: smooth;
      -webkit-font-smoothing: antialiased;
    }

    body {
      margin: 0;
      font-family: var(--sans);
      font-size: 16px;
      line-height: 1.65;
      color: var(--ink);
      background-color: var(--canvas);
      background-image:
        radial-gradient(ellipse 75% 420px at 50% -80px, rgba(243, 128, 32, 0.14), transparent 72%),
        linear-gradient(to right, rgba(18, 18, 21, 0.035) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(18, 18, 21, 0.035) 1px, transparent 1px);
      background-size: 100% 100%, 40px 40px, 40px 40px;
      background-repeat: no-repeat, repeat, repeat;
    }

    .skip-link {
      position: absolute;
      left: -9999px;
      top: 0;
      background: var(--dark);
      color: #fff;
      padding: 10px 16px;
      z-index: 100;
      border-radius: 0 0 8px 0;
      text-decoration: none;
    }
    .skip-link:focus { left: 0; }

    .container {
      width: 100%;
      max-width: 1080px;
      margin: 0 auto;
      padding: 0 22px;
    }

    /* Header */
    header {
      position: sticky;
      top: 0;
      z-index: 30;
      background: rgba(251, 249, 246, 0.86);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border);
    }

    .nav-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      min-height: 64px;
      gap: 16px;
    }

    .brand {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
      color: var(--ink);
      font-weight: 800;
      font-size: 19px;
      letter-spacing: -0.03em;
    }

    .brand-tag {
      font-family: var(--mono);
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--cf-orange-deep);
      background: var(--cf-orange-soft);
      border: 1px solid var(--cf-orange-border);
      padding: 2px 8px;
      border-radius: 999px;
    }

    nav {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-wrap: wrap;
    }

    nav a {
      color: var(--ink-secondary);
      text-decoration: none;
      font-size: 14px;
      font-weight: 500;
      padding: 8px 12px;
      border-radius: var(--radius-sm);
      transition: background 0.15s ease, color 0.15s ease;
    }

    nav a:hover, nav a:focus-visible {
      color: var(--ink);
      background: var(--surface-warm);
      outline: none;
    }

    nav a.nav-cta {
      margin-left: 6px;
      background: var(--dark);
      color: #FFFFFF;
      font-weight: 600;
      padding: 8px 14px;
    }
    nav a.nav-cta:hover, nav a.nav-cta:focus-visible {
      background: #27272E;
      color: #FFFFFF;
    }

    /* Hero */
    .hero {
      padding: 52px 0 40px;
    }

    .hero-header {
      max-width: 780px;
      margin-bottom: 28px;
    }

    .eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-family: var(--mono);
      font-size: 12px;
      font-weight: 600;
      color: var(--cf-orange-deep);
      background: var(--cf-orange-soft);
      border: 1px solid var(--cf-orange-border);
      padding: 4px 12px;
      border-radius: 999px;
      margin-bottom: 18px;
    }

    .pulse-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--cf-orange);
      box-shadow: 0 0 0 3px rgba(243, 128, 32, 0.25);
    }

    h1 {
      margin: 0 0 14px;
      font-size: clamp(32px, 5vw, 50px);
      line-height: 1.1;
      letter-spacing: -0.035em;
      font-weight: 800;
      color: var(--ink);
    }

    .hl-orange {
      color: var(--cf-orange-deep);
      text-decoration: underline;
      text-decoration-color: rgba(243, 128, 32, 0.45);
      text-decoration-thickness: 4px;
      text-underline-offset: 6px;
    }

    .lead {
      margin: 0;
      font-size: 17px;
      line-height: 1.65;
      color: var(--ink-secondary);
      max-width: 680px;
    }

    /* Dark Carbon Workbench */
    .workbench {
      background: var(--dark);
      color: var(--dark-ink);
      border: 1px solid var(--dark-border);
      border-radius: 16px;
      overflow: hidden;
      box-shadow:
        0 20px 50px -20px rgba(18, 18, 21, 0.35),
        0 0 0 1px rgba(243, 128, 32, 0.14);
    }

    .workbench-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      padding: 12px 20px;
      background: var(--dark-elevated);
      border-bottom: 1px solid var(--dark-border);
    }

    .wb-title {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font-family: var(--mono);
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.04em;
      color: var(--dark-ink);
    }

    .wb-lights {
      display: inline-flex;
      gap: 6px;
    }

    .wb-lights span {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: #33333D;
    }
    .wb-lights span:first-child { background: var(--cf-orange); }

    .wb-limit {
      font-family: var(--mono);
      font-size: 12px;
      color: var(--dark-orange);
      background: rgba(243, 128, 32, 0.12);
      border: 1px solid rgba(243, 128, 32, 0.32);
      padding: 3px 10px;
      border-radius: 999px;
    }

    .workbench-body {
      padding: 24px 22px 22px;
    }

    .wb-label {
      display: block;
      font-size: 14px;
      font-weight: 600;
      color: var(--dark-ink);
      margin-bottom: 10px;
    }

    .input-row {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    .url-input {
      flex: 1 1 360px;
      min-height: 50px;
      padding: 12px 16px;
      font-family: var(--mono);
      font-size: 14px;
      color: #FFFFFF;
      background: #0B0B0E;
      border: 1px solid #32323D;
      border-radius: 10px;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }

    .url-input::placeholder { color: #71717A; }

    .url-input:focus {
      outline: none;
      border-color: var(--cf-orange);
      box-shadow: 0 0 0 3px rgba(243, 128, 32, 0.22);
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 50px;
      padding: 0 22px;
      font-family: var(--sans);
      font-size: 14px;
      font-weight: 700;
      border-radius: 10px;
      border: 1px solid transparent;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease, transform 0.08s ease;
      white-space: nowrap;
    }

    .btn:active { transform: translateY(1px); }
    .btn:disabled { opacity: 0.55; cursor: not-allowed; }

    /* High contrast WCAG AAA: #121215 on #F38020 = 7.6:1 */
    .btn-cf {
      background: var(--cf-orange);
      color: #121215;
    }
    .btn-cf:hover:not(:disabled) {
      background: var(--cf-orange-bright);
    }

    .btn-ghost-dark {
      min-height: 38px;
      padding: 0 12px;
      font-size: 13px;
      font-weight: 500;
      color: var(--dark-ink);
      background: var(--dark-elevated);
      border-color: var(--dark-border);
      border-radius: 8px;
    }
    .btn-ghost-dark:hover:not(:disabled) {
      border-color: rgba(243, 128, 32, 0.55);
      background: #23232B;
    }

    .btn-cancel-dark {
      min-height: 36px;
      padding: 0 12px;
      font-size: 13px;
      font-weight: 600;
      color: var(--dark-danger);
      background: rgba(239, 68, 68, 0.12);
      border-color: rgba(239, 68, 68, 0.35);
      border-radius: 8px;
    }

    .route-preview {
      margin-top: 12px;
      padding: 9px 12px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.03);
      border: 1px dashed #2E2E38;
      font-family: var(--mono);
      font-size: 12px;
      color: var(--dark-muted);
      overflow-x: auto;
      white-space: nowrap;
    }

    .route-preview strong {
      color: var(--dark-orange);
      font-weight: 600;
    }

    .wb-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 14px;
    }

    .chip-group {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .chip-label {
      font-size: 12px;
      color: var(--dark-muted);
    }

    /* Streaming Status Panel */
    .status-panel {
      margin-top: 16px;
      padding: 16px;
      border-radius: 10px;
      background: #0C0C0F;
      border: 1px solid var(--dark-border);
      display: none;
    }

    .status-panel.is-visible { display: block; }
    .status-panel.is-error { border-color: rgba(239, 68, 68, 0.55); }
    .status-panel.is-success { border-color: rgba(52, 211, 153, 0.5); }

    .status-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 10px;
    }

    .status-title {
      font-size: 14px;
      font-weight: 600;
      color: #FFFFFF;
      word-break: break-all;
    }

    .status-panel.is-error .status-title { color: var(--dark-danger); }
    .status-panel.is-success .status-title { color: var(--dark-green); }

    .progress-track {
      width: 100%;
      height: 8px;
      border-radius: 999px;
      background: #23232C;
      overflow: hidden;
      margin-bottom: 10px;
    }

    .progress-fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #F38020 0%, #FFB067 100%);
      border-radius: 999px;
      transition: width 0.12s linear;
    }

    .status-panel.is-success .progress-fill {
      background: var(--dark-green);
    }

    .telemetry {
      font-family: var(--mono);
      font-size: 12px;
      color: var(--dark-muted);
    }

    /* Pipeline Strip */
    .pipeline {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 1px;
      margin-top: 20px;
      background: var(--border);
      border: 1px solid var(--border);
      border-radius: 12px;
      overflow: hidden;
    }

    .pipe-step {
      background: var(--surface);
      padding: 16px;
    }

    .pipe-num {
      font-family: var(--mono);
      font-size: 11px;
      font-weight: 700;
      color: var(--cf-orange-deep);
      margin-bottom: 4px;
    }

    .pipe-name {
      font-size: 14px;
      font-weight: 700;
      color: var(--ink);
      margin-bottom: 4px;
    }

    .pipe-desc {
      font-size: 13px;
      color: var(--ink-secondary);
      margin: 0;
    }

    /* Sections */
    section {
      padding: 44px 0;
    }

    .section-head {
      margin-bottom: 24px;
    }

    .section-kicker {
      font-family: var(--mono);
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--cf-orange-deep);
      margin-bottom: 6px;
    }

    h2 {
      margin: 0 0 8px;
      font-size: clamp(22px, 3vw, 30px);
      line-height: 1.2;
      letter-spacing: -0.025em;
      font-weight: 800;
    }

    .section-desc {
      margin: 0;
      color: var(--ink-secondary);
      font-size: 15px;
      max-width: 700px;
    }

    /* Bento 2x2 */
    .bento-2 {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }

    .bento-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 22px;
      transition: border-color 0.15s ease;
    }
    .bento-card:hover { border-color: var(--cf-orange-border); }

    .bento-idx {
      display: inline-block;
      font-family: var(--mono);
      font-size: 12px;
      font-weight: 700;
      color: var(--cf-orange-deep);
      background: var(--cf-orange-soft);
      border: 1px solid var(--cf-orange-border);
      padding: 2px 8px;
      border-radius: 6px;
      margin-bottom: 12px;
    }

    .bento-card h3 {
      margin: 0 0 8px;
      font-size: 17px;
      font-weight: 700;
    }

    .bento-card p {
      margin: 0;
      font-size: 14px;
      color: var(--ink-secondary);
    }

    /* Tabbed Docs */
    .docs-shell {
      background: var(--dark);
      border: 1px solid var(--dark-border);
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 14px 36px -18px rgba(18, 18, 21, 0.35);
    }

    .tab-bar {
      display: flex;
      align-items: center;
      gap: 6px;
      overflow-x: auto;
      padding: 12px 16px;
      background: var(--dark-elevated);
      border-bottom: 1px solid var(--dark-border);
    }

    .tab-btn {
      font-family: var(--mono);
      font-size: 13px;
      font-weight: 600;
      color: var(--dark-muted);
      background: transparent;
      border: 1px solid transparent;
      border-radius: 8px;
      padding: 8px 14px;
      min-height: 38px;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.15s ease;
    }

    .tab-btn:hover { color: #FFFFFF; background: rgba(255, 255, 255, 0.05); }

    .tab-btn[aria-selected="true"] {
      color: #121215;
      background: var(--cf-orange);
      border-color: var(--cf-orange);
    }

    .doc-panel {
      display: none;
      padding: 20px;
    }
    .doc-panel.is-active { display: block; }

    .doc-panel-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 14px;
    }

    .doc-panel-title {
      font-size: 14px;
      font-weight: 600;
      color: var(--dark-ink);
    }

    .doc-panel-note {
      font-size: 13px;
      color: var(--dark-muted);
      margin: 4px 0 0;
    }

    .code-box {
      margin: 0;
      padding: 18px;
      border-radius: 10px;
      background: #0B0B0E;
      border: 1px solid #24242C;
      overflow-x: auto;
      font-family: var(--mono);
      font-size: 13px;
      line-height: 1.65;
      color: #E4E4E7;
    }

    .tok-c { color: #8B8B99; }
    .tok-k { color: #FF9A44; }
    .tok-s { color: #34D399; }

    /* Endpoint Reference Table */
    .table-wrap {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      overflow-x: auto;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 14px;
      text-align: left;
    }

    th {
      font-family: var(--mono);
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--ink-muted);
      background: var(--surface-warm);
      padding: 12px 16px;
      border-bottom: 1px solid var(--border);
    }

    td {
      padding: 14px 16px;
      border-bottom: 1px solid var(--border);
      vertical-align: top;
      color: var(--ink-secondary);
    }

    tr:last-child td { border-bottom: none; }

    .method-pill {
      display: inline-block;
      white-space: nowrap;
      font-family: var(--mono);
      font-size: 11px;
      font-weight: 700;
      color: var(--cf-orange-deep);
      background: var(--cf-orange-soft);
      border: 1px solid var(--cf-orange-border);
      padding: 2px 7px;
      border-radius: 5px;
    }

    /* Security & Self-host 2-col */
    .playbook-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 24px;
    }

    .playbook-card h3 {
      margin: 0 0 12px;
      font-size: 18px;
      font-weight: 700;
    }

    .checklist {
      margin: 0;
      padding: 0;
      list-style: none;
      display: grid;
      gap: 10px;
      font-size: 14px;
      color: var(--ink-secondary);
    }

    .checklist li {
      padding-left: 20px;
      position: relative;
    }

    .checklist li::before {
      content: "→";
      position: absolute;
      left: 0;
      color: var(--cf-orange-deep);
      font-weight: 700;
    }

    .deploy-actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      margin-top: 16px;
    }

    .btn-link-cf {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 44px;
      padding: 0 18px;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 700;
      text-decoration: none;
      background: var(--cf-orange);
      color: #121215;
    }
    .btn-link-cf:hover { background: var(--cf-orange-bright); }

    .btn-link-outline {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 44px;
      padding: 0 18px;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 600;
      text-decoration: none;
      background: var(--surface);
      color: var(--ink);
      border: 1px solid var(--border-strong);
    }
    .btn-link-outline:hover { background: var(--surface-warm); }

    /* FAQ */
    .faq-list {
      display: grid;
      gap: 10px;
    }

    details {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 16px 20px;
    }

    summary {
      cursor: pointer;
      font-weight: 700;
      font-size: 15px;
      color: var(--ink);
      list-style: none;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    summary::-webkit-details-marker { display: none; }
    summary::after {
      content: "+";
      font-family: var(--mono);
      font-size: 18px;
      color: var(--cf-orange-deep);
    }
    details[open] summary::after { content: "−"; }

    details p {
      margin: 12px 0 0;
      font-size: 14px;
      color: var(--ink-secondary);
    }

    code {
      font-family: var(--mono);
      font-size: 0.88em;
      background: var(--surface-warm);
      color: var(--ink);
      padding: 2px 6px;
      border-radius: 5px;
    }

    /* Footer */
    footer {
      margin-top: 28px;
      border-top: 1px solid var(--border);
      background: var(--surface);
      padding: 30px 0;
      font-size: 14px;
      color: var(--ink-secondary);
    }

    .footer-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 16px;
    }

    .footer-links {
      display: flex;
      gap: 18px;
      flex-wrap: wrap;
    }

    .footer-links a {
      color: var(--ink-secondary);
      text-decoration: none;
      padding: 4px 0;
    }
    .footer-links a:hover { color: var(--cf-orange-deep); text-decoration: underline; }

    @media (max-width: 820px) {
      .pipeline { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .bento-2 { grid-template-columns: 1fr; }
    }

    @media (max-width: 600px) {
      .hero { padding: 34px 0 24px; }
      .pipeline { grid-template-columns: 1fr; }
      .workbench-body { padding: 18px 16px; }
      .btn-cf { width: 100%; }
      nav a.nav-cta { margin-left: 0; }
    }
  </style>
</head>
<body>
  <a class="skip-link" href="#main-content">跳至主要内容</a>

  <header>
    <div class="container nav-bar">
      <a class="brand" href="/">
        <img src="/favicon.svg" alt="upa 品牌图标" width="28" height="28">
        <span>upa</span>
        <span class="brand-tag">Workers Edge</span>
      </a>
      <nav aria-label="主导航">
        <a href="#downloader">下载器</a>
        <a href="#architecture">架构</a>
        <a href="#docs">文档与示例</a>
        <a href="#endpoints">端点速查</a>
        <a href="#security">安全部署</a>
        <a href="#faq">FAQ</a>
        <a class="nav-cta" href="${REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub 源码</a>
      </nav>
    </div>
  </header>

  <main id="main-content">
    <section class="hero" id="downloader">
      <div class="container">
        <div class="hero-header">
          <div class="eyebrow"><span class="pulse-dot" aria-hidden="true"></span>Cloudflare Workers · 无状态 · 零留痕边缘加速</div>
          <h1>GitHub Release <span class="hl-orange">边缘加速</span>代理</h1>
          <p class="lead">
            专为开发者与 VPS 部署打造的无状态中转服务。输入任意 GitHub 公开 Release 地址，经由 Cloudflare 边缘节点<strong>零内存流式直存本地硬盘</strong>（支持实时速率进度与大文件）；终端与 <code>upy</code> 同时支持公开与私有仓库全链路加速。
          </p>
        </div>

        <div class="workbench">
          <div class="workbench-bar">
            <div class="wb-title">
              <span class="wb-lights" aria-hidden="true"><span></span><span></span><span></span></span>
              <span>PUBLIC RELEASE STREAMING WORKBENCH</span>
            </div>
            <span class="wb-limit" id="stream-mode-badge">零内存流式直存 · 无大小限制</span>
          </div>

          <div class="workbench-body">
            <form id="download-form" novalidate>
              <label class="wb-label" for="release-url">粘贴 GitHub 公开 Release 资源地址（或输入 owner/repo/tag/filename 简写）</label>
              <div class="input-row">
                <input
                  id="release-url"
                  name="releaseUrl"
                  class="url-input"
                  type="url"
                  inputmode="url"
                  autocomplete="off"
                  spellcheck="false"
                  placeholder="https://github.com/AaronConlon/upy/releases/latest/download/SHA256SUMS"
                  required
                >
                <button id="download-btn" class="btn btn-cf" type="submit">流式代理下载</button>
              </div>

              <div id="route-preview" class="route-preview">
                代理路由预览：<strong>${safeOrigin}/https://github.com/{owner}/{repo}/releases/download/{tag}/{filename}</strong>
              </div>

              <div class="wb-actions">
                <div class="chip-group">
                  <span class="chip-label">快速填入：</span>
                  <button class="btn btn-ghost-dark" type="button" data-preset="https://github.com/AaronConlon/upy/releases/latest/download/SHA256SUMS">upy SHA256SUMS</button>
                  <button class="btn btn-ghost-dark" type="button" data-preset="AaronConlon/upy/latest/SHA256SUMS">简写 owner/repo/latest</button>
                </div>
                <div class="chip-group">
                  <button id="native-dl-btn" class="btn btn-ghost-dark" type="button">浏览器原生直下</button>
                  <button id="copy-proxy-btn" class="btn btn-ghost-dark" type="button">复制代理直链</button>
                  <button id="copy-curl-btn" class="btn btn-ghost-dark" type="button">复制 curl 命令</button>
                </div>
              </div>
            </form>

            <div id="status-panel" class="status-panel" role="status" aria-live="polite">
              <div class="status-top">
                <span id="status-title" class="status-title">准备就绪</span>
                <button id="cancel-btn" class="btn btn-cancel-dark" type="button" hidden>取消下载</button>
              </div>
              <div class="progress-track" aria-hidden="true">
                <div id="progress-fill" class="progress-fill"></div>
              </div>
              <div id="telemetry" class="telemetry"></div>
            </div>
          </div>
        </div>

        <div class="pipeline" aria-label="边缘流式透传流程">
          <div class="pipe-step">
            <div class="pipe-num">STEP 01</div>
            <div class="pipe-name">客户端发起请求</div>
            <p class="pipe-desc">浏览器免鉴权流式拉取，或 CLI 通过 Header 传入只读 PAT</p>
          </div>
          <div class="pipe-step">
            <div class="pipe-num">STEP 02</div>
            <div class="pipe-name">upa 边缘安全校验</div>
            <p class="pipe-desc">拦截 Query 泄露、校验路径白名单与合法 Authorization 格式</p>
          </div>
          <div class="pipe-step">
            <div class="pipe-num">STEP 03</div>
            <div class="pipe-name">拦截 302 剥离鉴权</div>
            <p class="pipe-desc">校验 S3 目标域防 SSRF，向签名直链发起请求前自动清除 Auth 头</p>
          </div>
          <div class="pipe-step">
            <div class="pipe-num">STEP 04</div>
            <div class="pipe-name">零落盘流式返回</div>
            <p class="pipe-desc">透传 Content-Length 与 Range，私有响应强制 no-store</p>
          </div>
        </div>
      </div>
    </section>

    <section id="architecture">
      <div class="container">
        <div class="section-head">
          <div class="section-kicker">Architecture &amp; Trust</div>
          <h2>为高安全敏感场景设计的四项工程原则</h2>
          <p class="section-desc">代码体量精简、零第三方运行时依赖，面向自托管与开源审计设计。</p>
        </div>
        <div class="bento-2">
          <article class="bento-card">
            <span class="bento-idx">01 · STATELESS</span>
            <h3>纯透传、零存储与零内存落盘</h3>
            <p>服务端不绑定任何 KV / D1 / R2；网页端优先通过 <code>File System Access API</code> 将响应流逐块直写硬盘（零内存堆积），不支持该 API 的浏览器自动降级为原生流式下载。</p>
          </article>
          <article class="bento-card">
            <span class="bento-idx">02 · ZERO-LOGGING</span>
            <h3>Header 鉴权与零日志留痕</h3>
            <p>私有仓库 PAT 仅允许通过 <code>Authorization</code> 请求头在单次请求内存中短暂存在，禁止 Query 参数传参；<code>wrangler.jsonc</code> 显式关闭持久化日志，私有响应附加 <code>Cache-Control: private, no-store</code>。</p>
          </article>
          <article class="bento-card">
            <span class="bento-idx">03 · RATE-LIMIT SAFE</span>
            <h3>公开免 API 配额 &amp; 私有 HEAD 兼容</h3>
            <p>未携带 Token 的 <code>/r/...</code> 请求直连 <code>github.com</code>，彻底绕过 GitHub 60 次/小时匿名 IP 限流；私有 <code>HEAD</code> 请求直接消费 Metadata API，避免 S3 预签名返回 <code>403</code>。</p>
          </article>
          <article class="bento-card">
            <span class="bento-idx">04 · SSRF GUARD</span>
            <h3>严格域名白名单与 RFC 5987 文件名</h3>
            <p>手动跟踪最多 3 跳重定向并逐跳校验 <code>https:</code> 与 GitHub 官方存储域；自动清洗文件名控制字符并输出 RFC 5987 编码，完美支持含 <code>/</code> 的 Git Tag（如 <code>cli/v1.2.0</code>）。</p>
          </article>
        </div>
      </div>
    </section>

    <section id="docs">
      <div class="container">
        <div class="section-head">
          <div class="section-kicker">Documentation &amp; Examples</div>
          <h2>完备的 CLI、upy 与 CI/CD 接入示例</h2>
          <p class="section-desc">超过 200 MB 的大文件、自动化发布或私有仓库拉取，选择对应场景复制即可直接运行。</p>
        </div>

        <div class="docs-shell">
          <div class="tab-bar" role="tablist" aria-label="集成文档示例切换">
            <button class="tab-btn" role="tab" aria-selected="true" aria-controls="panel-curl" id="tab-curl" type="button">curl 公开 / 私有</button>
            <button class="tab-btn" role="tab" aria-selected="false" aria-controls="panel-upy" id="tab-upy" type="button">upy 集成配置</button>
            <button class="tab-btn" role="tab" aria-selected="false" aria-controls="panel-api" id="tab-api" type="button">GitHub API 兼容</button>
            <button class="tab-btn" role="tab" aria-selected="false" aria-controls="panel-asset" id="tab-asset" type="button">Asset 单跳 / wget</button>
            <button class="tab-btn" role="tab" aria-selected="false" aria-controls="panel-ci" id="tab-ci" type="button">Dockerfile / CI</button>
          </div>

          <div class="doc-panel is-active" role="tabpanel" id="panel-curl" aria-labelledby="tab-curl">
            <div class="doc-panel-head">
              <div>
                <div class="doc-panel-title">使用 curl 按 Tag + 文件名拉取（免查 Asset ID，支持断点续传）</div>
                <p class="doc-panel-note">支持 latest、含斜杠的 Tag（如 cli/v1.2.0）、-C - 断点续传与 -I 元数据探测。</p>
              </div>
              <button class="btn btn-ghost-dark" type="button" data-copy-target="code-curl">复制代码</button>
            </div>
            <pre class="code-box" id="code-curl"><span class="tok-c"># 1. 公开仓库最新 Release（直连 github.com，不消耗 API 限额）</span>
<span class="tok-k">curl</span> -fL -o SHA256SUMS \\
  <span class="tok-s">"${safeOrigin}/r/AaronConlon/upy/latest/SHA256SUMS"</span>

<span class="tok-c"># 2. 私有仓库指定 Tag（PAT 仅通过 Authorization Header 传递）</span>
<span class="tok-k">curl</span> -fL -H <span class="tok-s">"Authorization: Bearer ghp_your_fine_grained_pat"</span> \\
  -o app-linux-amd64.tar.gz \\
  <span class="tok-s">"${safeOrigin}/r/owner/repo/v1.0.0/app-linux-amd64.tar.gz"</span>

<span class="tok-c"># 3. 支持含 "/" 的 Git Tag 与大文件断点续传 (-C -)</span>
<span class="tok-k">curl</span> -fL -C - -H <span class="tok-s">"Authorization: Bearer ghp_your_pat"</span> \\
  -o cli-linux.tar.gz \\
  <span class="tok-s">"${safeOrigin}/r/owner/repo/cli/v1.2.0/cli-linux.tar.gz"</span>

<span class="tok-c"># 4. HEAD 请求探测文件大小（私有仓库同样返回 200 与 Content-Length）</span>
<span class="tok-k">curl</span> -fsI -H <span class="tok-s">"Authorization: Bearer ghp_your_pat"</span> \\
  <span class="tok-s">"${safeOrigin}/r/owner/repo/latest/app-linux-amd64.tar.gz"</span></pre>
          </div>

          <div class="doc-panel" role="tabpanel" id="panel-upy" aria-labelledby="tab-upy">
            <div class="doc-panel-head">
              <div>
                <div class="doc-panel-title">在 upy v0.8.11+ 中配置全局代理加速与自更新加速</div>
                <p class="doc-panel-note">支持填写纯域名自动补全 https://，也可用环境变量 UPY_PROXY_URL 临时覆盖。</p>
              </div>
              <button class="btn btn-ghost-dark" type="button" data-copy-target="code-upy">复制代码</button>
            </div>
            <pre class="code-box" id="code-upy"><span class="tok-c"># ~/.upy/config.yaml</span>
<span class="tok-k">github:</span>
  <span class="tok-c"># 建议配置只读 Fine-grained PAT（公开仓库也可享受 5000 次/小时 API 配额）</span>
  token: <span class="tok-s">github_pat_your_readonly_token</span>
  proxy_enabled: <span class="tok-k">true</span>
  proxy_url: <span class="tok-s">${displayHost}</span>

<span class="tok-k">update:</span>
  check: <span class="tok-k">true</span>
  proxy_enabled: <span class="tok-k">true</span>
  <span class="tok-c"># proxy_url 可省略，默认自动复用 github.proxy_url</span>

<span class="tok-c"># 临时使用环境变量覆盖代理地址（适合 CI 或单次测试）：</span>
UPY_PROXY_URL=<span class="tok-s">${safeOrigin}</span> upy release latest</pre>
          </div>

          <div class="doc-panel" role="tabpanel" id="panel-api" aria-labelledby="tab-api">
            <div class="doc-panel-head">
              <div>
                <div class="doc-panel-title">GitHub Release API 兼容路由（现有 SDK / 脚本替换 apiBase 即可）</div>
                <p class="doc-panel-note">仅放行 /repos/{owner}/{repo}/releases... 路径，拦截非 Release 接口保障安全边界。</p>
              </div>
              <button class="btn btn-ghost-dark" type="button" data-copy-target="code-api">复制代码</button>
            </div>
            <pre class="code-box" id="code-api"><span class="tok-c"># 查询 Release 列表（仅透传安全的 per_page 与 page 参数）</span>
<span class="tok-k">curl</span> -fsS -H <span class="tok-s">"Authorization: Bearer ghp_your_pat"</span> \\
  <span class="tok-s">"${safeOrigin}/repos/AaronConlon/upy/releases?per_page=10&amp;page=1"</span>

<span class="tok-c"># 查询最新 Release 元数据</span>
<span class="tok-k">curl</span> -fsS -H <span class="tok-s">"Authorization: Bearer ghp_your_pat"</span> \\
  <span class="tok-s">"${safeOrigin}/repos/AaronConlon/upy/releases/latest"</span>

<span class="tok-c"># 下载私有 Asset 二进制流（自动拦截 302 并剥离 Authorization）</span>
<span class="tok-k">curl</span> -fL \\
  -H <span class="tok-s">"Authorization: Bearer ghp_your_pat"</span> \\
  -H <span class="tok-s">"Accept: application/octet-stream"</span> \\
  -o bundle.zip \\
  <span class="tok-s">"${safeOrigin}/repos/owner/repo/releases/assets/12345678"</span></pre>
          </div>

          <div class="doc-panel" role="tabpanel" id="panel-asset" aria-labelledby="tab-asset">
            <div class="doc-panel-head">
              <div>
                <div class="doc-panel-title">按 Asset ID 单跳下载（省去元数据查询）与 wget 透传示例</div>
                <p class="doc-panel-note">适合已在脚本中拿到 asset_id 的场景，减少一次 GitHub API 请求。</p>
              </div>
              <button class="btn btn-ghost-dark" type="button" data-copy-target="code-asset">复制代码</button>
            </div>
            <pre class="code-box" id="code-asset"><span class="tok-c"># 按 Asset ID 单跳下载私有附件</span>
<span class="tok-k">curl</span> -fL -H <span class="tok-s">"Authorization: Bearer ghp_your_pat"</span> \\
  -o app.tar.gz \\
  <span class="tok-s">"${safeOrigin}/asset/owner/repo/12345678"</span>

<span class="tok-c"># 使用 wget 断点续传下载公开 Release 完整链接（兼容前缀代理写法）</span>
<span class="tok-k">wget</span> -c -O SHA256SUMS \\
  <span class="tok-s">"${safeOrigin}/https://github.com/AaronConlon/upy/releases/latest/download/SHA256SUMS"</span>

<span class="tok-c"># 下载仓库 Tag 源码归档包（自动校验并透传 codeload.github.com）</span>
<span class="tok-k">curl</span> -fL -o source.tar.gz \\
  <span class="tok-s">"${safeOrigin}/https://github.com/AaronConlon/upa/archive/refs/heads/main.tar.gz"</span></pre>
          </div>

          <div class="doc-panel" role="tabpanel" id="panel-ci" aria-labelledby="tab-ci">
            <div class="doc-panel-head">
              <div>
                <div class="doc-panel-title">Dockerfile BuildKit Secret 安全拉取私有 Release（镜像层零残留）</div>
                <p class="doc-panel-note">结合 --mount=type=secret，确保构建完成的 Docker 镜像中不留存任何 PAT。</p>
              </div>
              <button class="btn btn-ghost-dark" type="button" data-copy-target="code-ci">复制代码</button>
            </div>
            <pre class="code-box" id="code-ci"><span class="tok-c"># syntax=docker/dockerfile:1</span>
<span class="tok-k">FROM</span> alpine:3.21
<span class="tok-k">RUN</span> apk add --no-cache curl ca-certificates
<span class="tok-k">RUN</span> --mount=type=secret,id=gh_pat \\
    curl -fsSL \\
      -H <span class="tok-s">"Authorization: Bearer $(cat /run/secrets/gh_pat)"</span> \\
      -o /usr/local/bin/app \\
      <span class="tok-s">"${safeOrigin}/r/owner/private-repo/v1.0.0/app-linux-amd64"</span> \\
    &amp;&amp; chmod +x /usr/local/bin/app</pre>
          </div>
        </div>
      </div>
    </section>

    <section id="endpoints">
      <div class="container">
        <div class="section-head">
          <div class="section-kicker">API Reference</div>
          <h2>完整端点规格速查表</h2>
          <p class="section-desc">所有下载端点均仅允许 <code>GET</code> 与 <code>HEAD</code> 方法，拒绝 URL Query 携带敏感凭证。</p>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>方法</th>
                <th>路径模式</th>
                <th>鉴权与行为说明</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><span class="method-pill">GET / HEAD</span></td>
                <td><code>/r/{owner}/{repo}/{tag}/{filename}</code></td>
                <td>推荐端点。无 Token 时直连 <code>github.com</code>（不占 API 配额）；带 <code>Authorization</code> 时经 API 查元数据并流式透传，支持 <code>latest</code> 与含 <code>/</code> 的 Tag。</td>
              </tr>
              <tr>
                <td><span class="method-pill">GET / HEAD</span></td>
                <td><code>/asset/{owner}/{repo}/{asset_id}</code></td>
                <td>单跳直取 Asset 二进制流（<code>HEAD</code> 自动走 JSON 元数据避免 S3 403）。</td>
              </tr>
              <tr>
                <td><span class="method-pill">GET / HEAD</span></td>
                <td><code>/repos/{owner}/{repo}/releases[/*]</code></td>
                <td>GitHub Release API 兼容层（支持列表、<code>latest</code>、<code>tags/{tag}</code>、<code>assets/{id}</code>），供 <code>upy</code> 与第三方 SDK 直接替换 <code>apiBase</code>。</td>
              </tr>
              <tr>
                <td><span class="method-pill">GET / HEAD</span></td>
                <td><code>/https://github.com/{owner}/{repo}/releases/download/...</code></td>
                <td>公开仓库前缀透传（兼容 <code>/releases/latest/download/</code>、<code>/archive/</code> 及斜杠折叠），强制剥离 <code>Authorization</code>。</td>
              </tr>
              <tr>
                <td><span class="method-pill">GET / HEAD</span></td>
                <td><code>/healthz</code></td>
                <td>服务探活接口，返回 <code>200 OK</code> 与 <code>{"status":"ok"}</code>。</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section id="security">
      <div class="container">
        <div class="section-head">
          <div class="section-kicker">Security &amp; Self-Hosting</div>
          <h2>生产安全建议与一键自部署</h2>
          <p class="section-desc">涉及核心业务私有仓库时，建议 1 分钟部署到你自己的 Cloudflare 账号以实现完全隔离。</p>
        </div>

        <div class="bento-2">
          <div class="playbook-card">
            <h3>最佳实践与风控防护</h3>
            <ul class="checklist">
              <li>使用 GitHub <strong>Fine-grained PAT</strong>，仅勾选目标仓库且仅授予 <code>Contents: Read-only</code> 权限。</li>
              <li>在 Cloudflare WAF 中配置 Rate Limiting（建议单 IP 每分钟 60 次请求，超限返回 <code>429</code>）。</li>
              <li>生产环境绑定自定义二级域名并关闭默认 <code>*.workers.dev</code>（已在 <code>wrangler.jsonc</code> 默认配置）。</li>
              <li>由于 Cloudflare 共享出口 IP，频繁查询 <code>/repos/.../releases</code> 建议携带只读 Token 获得 5000 次/小时配额。</li>
            </ul>
          </div>

          <div class="playbook-card">
            <h3>1 分钟部署你的私有实例</h3>
            <ul class="checklist">
              <li>Cloudflare Workers 免费版即享每日 100,000 次请求，纯流式透传几乎不消耗 CPU 时间。</li>
              <li>本地部署只需执行：<code>pnpm install &amp;&amp; pnpm exec wrangler login &amp;&amp; pnpm run deploy</code>。</li>
              <li>完整架构文档、安全边界与测试脚本全部开源托管在 GitHub。</li>
            </ul>
            <div class="deploy-actions">
              <a class="btn-link-cf" href="${DEPLOY_URL}" target="_blank" rel="noopener noreferrer">一键部署到 Cloudflare</a>
              <a class="btn-link-outline" href="${UPY_REPO_URL}" target="_blank" rel="noopener noreferrer">了解 upy 部署工具</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="faq">
      <div class="container">
        <div class="section-head">
          <div class="section-kicker">FAQ</div>
          <h2>常见问题解答</h2>
        </div>
        <div class="faq-list">
          <details>
            <summary>网页端如何做到「零内存占用、直接流式存入本地电脑」？</summary>
            <p>在桌面端 Chrome / Edge 等支持 <code>File System Access API</code> 的浏览器中，<code>upa</code> 会先弹出系统保存框获取文件句柄，随后通过 <code>ReadableStream</code> 边从 Cloudflare 边缘读取边写入磁盘，几乎不占内存且无 200 MB 上限；在 Safari / Firefox / 移动端则自动降级为浏览器原生流式下载（服务端返回 <code>Content-Disposition: attachment</code>），同样不占用网页内存。</p>
          </details>
          <details>
            <summary>私有仓库怎么通过 upa 下载？为什么网页不提供 Token 输入框？</summary>
            <p>为避免 Token 在浏览器扩展、剪贴板或表单自动填充中意外残留，网页工作台仅面向公开 Release。私有仓库请使用 <code>curl</code> 或 <code>upy</code>，配合最小权限 Fine-grained PAT 通过 <code>Authorization: Bearer</code> 请求头调用。</p>
          </details>
          <details>
            <summary>为什么必须剔除重定向后的 Authorization 头？</summary>
            <p>GitHub Asset API 返回的 302 目标地址是带有临时签名的 <code>objects.githubusercontent.com</code> / S3 直链。如果继续携带 GitHub 的 <code>Authorization</code> 头，对象存储会直接返回 <code>400</code> 或 <code>403</code>；<code>upa</code> 在验证目标域名白名单后会自动剥离该请求头。</p>
          </details>
          <details>
            <summary>upa 会记录访问日志或缓存我的文件吗？</summary>
            <p>不会。<code>wrangler.jsonc</code> 显式关闭了持久化调用日志（<code>observability.enabled: false</code>），不绑定任何存储，且所有携带 <code>Authorization</code> 的响应都会强制返回 <code>Cache-Control: private, no-store</code> 与 <code>Vary: Authorization</code>。</p>
          </details>
        </div>
      </div>
    </section>
  </main>

  <footer>
    <div class="container footer-inner">
      <div><strong>upa</strong> · 无状态 GitHub Release 边缘代理 · MIT License</div>
      <div class="footer-links">
        <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub 仓库</a>
        <a href="${DEPLOY_URL}" target="_blank" rel="noopener noreferrer">一键部署到 Cloudflare</a>
        <a href="/healthz">服务健康检查</a>
        <a href="/sitemap.xml">Sitemap</a>
      </div>
    </div>
  </footer>

  <script>
    (() => {
      const MAX_BYTES = 200 * 1024 * 1024;
      const DEMO_URL = 'https://github.com/AaronConlon/upy/releases/latest/download/SHA256SUMS';
      const ALLOWED_GH_PATHS = [
        /^\\/([^/]+)\\/([^/]+)\\/releases\\/download\\/(.+)\\/([^/]+)$/,
        /^\\/([^/]+)\\/([^/]+)\\/releases\\/latest\\/download\\/([^/]+)$/,
        /^\\/([^/]+)\\/([^/]+)\\/archive\\/(.+)$/,
      ];

      const form = document.getElementById('download-form');
      const input = document.getElementById('release-url');
      const downloadBtn = document.getElementById('download-btn');
      const routePreview = document.getElementById('route-preview');
      const nativeDlBtn = document.getElementById('native-dl-btn');
      const copyProxyBtn = document.getElementById('copy-proxy-btn');
      const copyCurlBtn = document.getElementById('copy-curl-btn');
      const statusPanel = document.getElementById('status-panel');
      const statusTitle = document.getElementById('status-title');
      const progressFill = document.getElementById('progress-fill');
      const telemetry = document.getElementById('telemetry');
      const cancelBtn = document.getElementById('cancel-btn');
      const modeBadge = document.getElementById('stream-mode-badge');

      const supportsDirectDisk = typeof window.showSaveFilePicker === 'function';
      if (modeBadge) {
        modeBadge.textContent = supportsDirectDisk
          ? 'File System API 零内存直写硬盘'
          : '浏览器原生流式直下 · 零网页内存';
      }

      let activeController = null;

      function formatBytes(bytes) {
        if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
        const units = ['B', 'KB', 'MB', 'GB'];
        let val = bytes;
        let idx = 0;
        while (val >= 1024 && idx < units.length - 1) {
          val /= 1024;
          idx++;
        }
        return val.toFixed(idx === 0 ? 0 : 2) + ' ' + units[idx];
      }

      function parseInputToProxy(rawValue) {
        const raw = rawValue.trim();
        if (!raw) {
          return { ok: false, error: '请输入 GitHub 公开 Release 资源地址。' };
        }

        if (!raw.includes('://') && !raw.startsWith('/')) {
          const parts = raw.split('/').filter(Boolean);
          if (parts.length >= 4) {
            const owner = parts[0];
            const repo = parts[1];
            const filename = parts[parts.length - 1];
            const tag = parts.slice(2, -1).join('/');
            return {
              ok: true,
              proxyPath: '/r/' + owner + '/' + repo + '/' + tag + '/' + filename,
              filename: decodeURIComponent(filename),
            };
          }
          return {
            ok: false,
            error: '地址格式不正确。请输入完整的 https://github.com/... Release 链接，或 owner/repo/tag/filename 简写。',
          };
        }

        let parsed;
        try {
          parsed = new URL(raw);
        } catch {
          return { ok: false, error: 'URL 格式无效，请检查后重试。' };
        }

        if (parsed.protocol !== 'https:' || parsed.hostname.toLowerCase() !== 'github.com') {
          return { ok: false, error: '仅支持 https://github.com 的公开 Release 或 Archive 资源地址。' };
        }

        const matched = ALLOWED_GH_PATHS.some((re) => re.test(parsed.pathname));
        if (!matched) {
          return {
            ok: false,
            error: '仅支持 /releases/download/、/releases/latest/download/ 与 /archive/ 路径。',
          };
        }

        const segments = parsed.pathname.split('/').filter(Boolean);
        const filename = decodeURIComponent(segments[segments.length - 1] || 'download');
        return {
          ok: true,
          proxyPath: '/https://github.com' + parsed.pathname,
          filename,
        };
      }

      function updateRoutePreview() {
        const val = input.value.trim();
        if (!val) {
          routePreview.innerHTML = '代理路由预览：<strong>' + window.location.origin + '/https://github.com/{owner}/{repo}/releases/download/{tag}/{filename}</strong>';
          return;
        }
        const parsed = parseInputToProxy(val);
        routePreview.textContent = '';
        if (parsed.ok) {
          const prefix = document.createTextNode('代理路由预览：');
          const strong = document.createElement('strong');
          strong.textContent = window.location.origin + parsed.proxyPath;
          routePreview.append(prefix, strong);
        } else {
          routePreview.textContent = '格式提示：' + parsed.error;
        }
      }

      function setStatus(kind, title, metricsText, percent) {
        statusPanel.classList.add('is-visible');
        statusPanel.classList.toggle('is-error', kind === 'error');
        statusPanel.classList.toggle('is-success', kind === 'success');
        statusTitle.textContent = title;
        telemetry.textContent = metricsText || '';
        if (typeof percent === 'number') {
          progressFill.style.width = Math.max(0, Math.min(100, percent)) + '%';
        }
      }

      function parseFilenameFromDisposition(header, fallback) {
        if (!header) return fallback;
        const utf8Match = header.match(/filename\\*=UTF-8''([^;]+)/i);
        if (utf8Match && utf8Match[1]) {
          try {
            return decodeURIComponent(utf8Match[1]);
          } catch {}
        }
        const basicMatch = header.match(/filename="([^"]+)"/i);
        if (basicMatch && basicMatch[1]) return basicMatch[1];
        return fallback;
      }

      function triggerNativeDownload(proxyPath, filename) {
        const link = document.createElement('a');
        link.href = proxyPath;
        link.download = filename;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        link.remove();
      }

      async function copyText(text, btn, defaultLabel) {
        try {
          await navigator.clipboard.writeText(text);
          btn.textContent = '已复制 ✓';
          setTimeout(() => { btn.textContent = defaultLabel; }, 1600);
        } catch {
          setStatus('error', '剪贴板写入失败，请手动复制。', text, 0);
        }
      }

      input.addEventListener('input', updateRoutePreview);

      document.querySelectorAll('[data-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          input.value = btn.getAttribute('data-preset') || DEMO_URL;
          updateRoutePreview();
          input.focus();
        });
      });

      nativeDlBtn.addEventListener('click', () => {
        const parsed = parseInputToProxy(input.value || DEMO_URL);
        if (!parsed.ok) {
          setStatus('error', parsed.error, '', 0);
          return;
        }
        triggerNativeDownload(parsed.proxyPath, parsed.filename);
        setStatus(
          'success',
          '已启动浏览器原生流式下载：' + parsed.filename,
          '由浏览器下载管理器直接流式写入本地，不占用网页内存',
          100
        );
      });

      copyProxyBtn.addEventListener('click', () => {
        const parsed = parseInputToProxy(input.value || DEMO_URL);
        if (!parsed.ok) {
          setStatus('error', parsed.error, '', 0);
          return;
        }
        copyText(window.location.origin + parsed.proxyPath, copyProxyBtn, '复制代理直链');
      });

      copyCurlBtn.addEventListener('click', () => {
        const parsed = parseInputToProxy(input.value || DEMO_URL);
        if (!parsed.ok) {
          setStatus('error', parsed.error, '', 0);
          return;
        }
        const cmd = 'curl -fL -o "' + parsed.filename + '" "' + window.location.origin + parsed.proxyPath + '"';
        copyText(cmd, copyCurlBtn, '复制 curl 命令');
      });

      document.querySelectorAll('[data-copy-target]').forEach((btn) => {
        const defaultLabel = btn.textContent || '复制代码';
        btn.addEventListener('click', () => {
          const targetId = btn.getAttribute('data-copy-target');
          const el = targetId ? document.getElementById(targetId) : null;
          if (el) copyText(el.textContent || '', btn, defaultLabel);
        });
      });

      // Accessible documentation tabs
      const tabs = [...document.querySelectorAll('[role="tab"]')];
      const panels = [...document.querySelectorAll('[role="tabpanel"]')];
      tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
          const targetId = tab.getAttribute('aria-controls');
          tabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
          panels.forEach((p) => p.classList.toggle('is-active', p.id === targetId));
        });
      });

      cancelBtn.addEventListener('click', () => {
        if (activeController) activeController.abort();
      });

      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const parsed = parseInputToProxy(input.value);
        if (!parsed.ok) {
          setStatus('error', parsed.error, '', 0);
          return;
        }

        // Browsers without File System Access API (Safari / Firefox / Mobile):
        // hand off directly to native browser streaming download (zero JS memory, no 200MB cap).
        if (!supportsDirectDisk) {
          triggerNativeDownload(parsed.proxyPath, parsed.filename);
          setStatus(
            'success',
            '已交由浏览器原生流式下载：' + parsed.filename,
            '零网页内存占用 · 请在浏览器下载栏查看进度',
            100
          );
          return;
        }

        // Desktop Chromium / Edge: stream directly to disk via File System Access API (zero RAM buffering).
        let fileHandle;
        try {
          fileHandle = await window.showSaveFilePicker({
            suggestedName: parsed.filename,
          });
        } catch (err) {
          if (err && err.name === 'AbortError') {
            setStatus('error', '已取消选择保存路径。', '', 0);
            return;
          }
          // Fallback to native streaming download if picker is blocked in embedded context.
          triggerNativeDownload(parsed.proxyPath, parsed.filename);
          setStatus(
            'success',
            '已切换为浏览器原生流式下载：' + parsed.filename,
            '零网页内存占用 · 请在浏览器下载栏查看进度',
            100
          );
          return;
        }

        if (activeController) activeController.abort();
        const controller = new AbortController();
        activeController = controller;
        downloadBtn.disabled = true;
        cancelBtn.hidden = false;

        const startedAt = performance.now();
        setStatus('info', '正在连接 Cloudflare 边缘节点并流式直写硬盘…', parsed.proxyPath, 5);

        let writable = null;
        try {
          const res = await fetch(parsed.proxyPath, {
            method: 'GET',
            signal: controller.signal,
            cache: 'no-store',
          });

          if (!res.ok) {
            throw new Error('代理请求失败（HTTP ' + res.status + '），请确认仓库为公开且文件名正确。');
          }

          if (!res.body || typeof res.body.getReader !== 'function') {
            throw new Error('当前浏览器不支持 ReadableStream 流式读取。');
          }

          const contentLengthHeader = res.headers.get('Content-Length');
          const totalBytes = contentLengthHeader ? Number(contentLengthHeader) : NaN;
          const filename = parseFilenameFromDisposition(
            res.headers.get('Content-Disposition'),
            parsed.filename
          );

          writable = await fileHandle.createWritable();
          const reader = res.body.getReader();
          let loaded = 0;

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (!value) continue;

            // Write chunk directly to disk without retaining chunks in RAM.
            await writable.write(value);
            loaded += value.byteLength;

            const elapsedSec = Math.max((performance.now() - startedAt) / 1000, 0.001);
            const speed = loaded / elapsedSec;
            const pct = Number.isFinite(totalBytes) && totalBytes > 0
              ? (loaded / totalBytes) * 100
              : Math.min(95, 10 + (loaded / MAX_BYTES) * 80);

            const progressText = Number.isFinite(totalBytes) && totalBytes > 0
              ? formatBytes(loaded) + ' / ' + formatBytes(totalBytes) + ' (' + pct.toFixed(1) + '%) · ' + formatBytes(speed) + '/s · 直写硬盘'
              : formatBytes(loaded) + ' · ' + formatBytes(speed) + '/s · 直写硬盘';

            setStatus('info', '正在零内存流式写入：' + filename, progressText, pct);
          }

          await writable.close();
          writable = null;

          const totalSec = ((performance.now() - startedAt) / 1000).toFixed(2);
          setStatus(
            'success',
            '流式直存完成：' + filename,
            '总大小 ' + formatBytes(loaded) + ' · 耗时 ' + totalSec + 's · 零内存缓冲',
            100
          );
        } catch (err) {
          if (writable) {
            try { await writable.abort(); } catch {}
          }
          if (err && err.name === 'AbortError') {
            setStatus('error', '已取消流式写入。', '未完成的临时文件已清理', 0);
          } else {
            const msg = err instanceof Error ? err.message : '下载失败，请稍后重试。';
            setStatus('error', msg, '', 0);
          }
        } finally {
          if (activeController === controller) activeController = null;
          downloadBtn.disabled = false;
          cancelBtn.hidden = true;
        }
      });
    })();
  </script>
</body>
</html>`;
}
