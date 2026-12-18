const SITE_ORIGIN = 'https://upa.i5lin.top';
const REPO_URL = 'https://github.com/AaronConlon/upa';
const DEPLOY_URL = `https://deploy.workers.cloudflare.com/?url=${REPO_URL}`;

export const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <rect width="64" height="64" rx="14" fill="#0f172a"/>
  <path d="M18 39.5V22h7.5v16.5c0 3.6 2.3 5.8 6.5 5.8s6.5-2.2 6.5-5.8V22H46v17.5C46 47.4 40.4 52 32 52s-14-4.6-14-12.5Z" fill="#fafaf9"/>
  <circle cx="48" cy="16" r="5" fill="#10b981"/>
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
  '@type': 'WebApplication',
  name: 'upa — GitHub Release 中转代理服务',
  alternateName: 'upa',
  url: `${SITE_ORIGIN}/`,
  description:
    '基于 Cloudflare Workers 构建的无状态、零留痕 GitHub Release 代理加速服务。支持公开仓库 200MB 内网页流式代理下载，以及私有仓库 CLI / upy 安全透传。',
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
});

export function renderHomeHtml(origin: string = SITE_ORIGIN): string {
  const safeOrigin = origin.replace(/\/$/, '');
  const canonicalUrl = `${SITE_ORIGIN}/`;

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>upa — 无状态 GitHub Release 代理加速与在线流式下载</title>
  <meta name="description" content="基于 Cloudflare Workers 的无状态、零留痕 GitHub Release 中转加速服务。支持输入公开 Release 地址在浏览器内存流式代理下载（200MB 以内），并原生兼容 upy 与私有仓库 CLI 鉴权透传。">
  <meta name="keywords" content="GitHub Release 代理, GitHub Release 加速, Cloudflare Workers 代理, 私有仓库 Release 下载, upa, upy">
  <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
  <meta name="theme-color" content="#0f172a">
  <link rel="canonical" href="${canonicalUrl}">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="upa">
  <meta property="og:locale" content="zh_CN">
  <meta property="og:url" content="${canonicalUrl}">
  <meta property="og:title" content="upa — 无状态 GitHub Release 代理加速与在线流式下载">
  <meta property="og:description" content="零存储、零日志的 GitHub Release 边缘加速代理。支持网页端 200MB 以内流式代理下载，兼容 upy 与私有仓库 Header 鉴权。">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="upa — 无状态 GitHub Release 代理加速与在线流式下载">
  <meta name="twitter:description" content="基于 Cloudflare Workers 的零留痕 GitHub Release 代理加速，支持公开仓库在线流式下载与私有仓库 CLI 透传。">
  <script type="application/ld+json">${STRUCTURED_DATA}</script>
  <style>
    :root {
      --bg: #fafaf9;
      --surface: #ffffff;
      --surface-subtle: #f5f5f4;
      --ink: #0f172a;
      --ink-secondary: #475569;
      --ink-muted: #57534e;
      --border: #e7e5e4;
      --border-strong: #d6d3d1;
      --accent: #0f172a;
      --accent-hover: #1e293b;
      --emerald: #047857;
      --emerald-bg: #ecfdf5;
      --emerald-border: #a7f3d0;
      --danger: #b91c1c;
      --danger-bg: #fef2f2;
      --danger-border: #fecaca;
      --radius: 12px;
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
      background-color: var(--bg);
      background-image: radial-gradient(#d6d3d1 0.85px, transparent 0.85px);
      background-size: 24px 24px;
    }

    .skip-link {
      position: absolute;
      left: -9999px;
      top: 0;
      background: var(--ink);
      color: #fff;
      padding: 10px 16px;
      z-index: 100;
      border-radius: 0 0 8px 0;
      text-decoration: none;
    }
    .skip-link:focus { left: 0; }

    .container {
      width: 100%;
      max-width: 1000px;
      margin: 0 auto;
      padding: 0 20px;
    }

    /* Header */
    header {
      position: sticky;
      top: 0;
      z-index: 20;
      background: rgba(250, 250, 249, 0.88);
      backdrop-filter: blur(10px);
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
      font-weight: 700;
      font-size: 18px;
      letter-spacing: -0.02em;
    }

    .brand-badge {
      font-family: var(--mono);
      font-size: 12px;
      font-weight: 600;
      color: var(--emerald);
      background: var(--emerald-bg);
      border: 1px solid var(--emerald-border);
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
      background: var(--surface-subtle);
      outline: none;
    }

    /* Hero */
    .hero {
      padding: 56px 0 36px;
    }

    .eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-family: var(--mono);
      font-size: 13px;
      color: var(--emerald);
      background: var(--emerald-bg);
      border: 1px solid var(--emerald-border);
      padding: 4px 12px;
      border-radius: 999px;
      margin-bottom: 18px;
    }

    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--emerald);
      display: inline-block;
    }

    h1 {
      margin: 0 0 14px;
      font-size: clamp(28px, 4.5vw, 44px);
      line-height: 1.15;
      letter-spacing: -0.03em;
      font-weight: 800;
    }

    .lead {
      margin: 0 0 28px;
      max-width: 680px;
      color: var(--ink-secondary);
      font-size: 17px;
    }

    /* Tool Card */
    .tool-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 24px;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04), 0 12px 32px -12px rgba(15, 23, 42, 0.08);
    }

    .field-header {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 10px;
    }

    .field-label {
      font-size: 14px;
      font-weight: 600;
      color: var(--ink);
    }

    .limit-badge {
      font-family: var(--mono);
      font-size: 12px;
      color: var(--ink-muted);
      background: var(--surface-subtle);
      border: 1px solid var(--border);
      padding: 2px 8px;
      border-radius: 6px;
    }

    .input-row {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    .url-input {
      flex: 1 1 320px;
      min-height: 48px;
      padding: 12px 14px;
      font-family: var(--mono);
      font-size: 14px;
      color: var(--ink);
      background: var(--bg);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }

    .url-input:focus {
      outline: none;
      border-color: var(--ink);
      background: var(--surface);
      box-shadow: 0 0 0 3px rgba(15, 23, 42, 0.1);
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 48px;
      padding: 0 20px;
      font-family: var(--sans);
      font-size: 14px;
      font-weight: 600;
      border-radius: var(--radius-sm);
      border: 1px solid transparent;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease, transform 0.08s ease;
      white-space: nowrap;
    }

    .btn:active { transform: translateY(1px); }
    .btn:disabled { opacity: 0.55; cursor: not-allowed; }

    .btn-primary {
      background: var(--accent);
      color: #ffffff;
    }
    .btn-primary:hover:not(:disabled) { background: var(--accent-hover); }

    .btn-secondary {
      background: var(--surface);
      color: var(--ink);
      border-color: var(--border-strong);
      min-height: 40px;
      padding: 0 14px;
      font-size: 13px;
    }
    .btn-secondary:hover:not(:disabled) { background: var(--surface-subtle); }

    .btn-danger {
      background: var(--danger-bg);
      color: var(--danger);
      border-color: var(--danger-border);
      min-height: 40px;
      padding: 0 14px;
      font-size: 13px;
    }

    .helper-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 12px;
    }

    .quick-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .hint-text {
      font-size: 13px;
      color: var(--ink-muted);
    }

    /* Progress & Telemetry Panel */
    .status-panel {
      margin-top: 16px;
      padding: 16px;
      border-radius: var(--radius-sm);
      background: var(--surface-subtle);
      border: 1px solid var(--border);
      display: none;
    }

    .status-panel.is-visible { display: block; }
    .status-panel.is-error {
      background: var(--danger-bg);
      border-color: var(--danger-border);
    }
    .status-panel.is-success {
      background: var(--emerald-bg);
      border-color: var(--emerald-border);
    }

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
      word-break: break-all;
    }

    .progress-track {
      width: 100%;
      height: 8px;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.1);
      overflow: hidden;
      margin-bottom: 10px;
    }

    .progress-fill {
      height: 100%;
      width: 0%;
      background: var(--emerald);
      border-radius: 999px;
      transition: width 0.12s linear;
    }

    .telemetry {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      font-family: var(--mono);
      font-size: 12px;
      color: var(--ink-secondary);
    }

    /* Sections */
    section {
      padding: 36px 0;
    }

    h2 {
      margin: 0 0 8px;
      font-size: 24px;
      line-height: 1.25;
      letter-spacing: -0.02em;
      font-weight: 700;
    }

    .section-desc {
      margin: 0 0 22px;
      color: var(--ink-secondary);
      font-size: 15px;
    }

    .grid-3 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 16px;
    }

    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 20px;
    }

    .card h3 {
      margin: 0 0 8px;
      font-size: 16px;
      font-weight: 700;
    }

    .card p {
      margin: 0;
      font-size: 14px;
      color: var(--ink-secondary);
    }

    .grid-2 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 16px;
    }

    .code-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      overflow: hidden;
    }

    .code-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 12px 16px;
      border-bottom: 1px solid var(--border);
      background: var(--surface-subtle);
    }

    .code-head h3 {
      margin: 0;
      font-size: 14px;
      font-weight: 600;
    }

    .copy-mini {
      font-family: var(--mono);
      font-size: 12px;
      padding: 6px 10px;
      min-height: 32px;
      border-radius: 6px;
      border: 1px solid var(--border-strong);
      background: var(--surface);
      color: var(--ink);
      cursor: pointer;
    }
    .copy-mini:hover { background: var(--bg); }

    pre {
      margin: 0;
      padding: 16px;
      overflow-x: auto;
      font-family: var(--mono);
      font-size: 13px;
      line-height: 1.55;
      color: var(--ink);
      background: var(--surface);
    }

    /* FAQ */
    .faq-list {
      display: grid;
      gap: 10px;
    }

    details {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 14px 18px;
    }

    summary {
      cursor: pointer;
      font-weight: 600;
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
      color: var(--ink-muted);
    }
    details[open] summary::after { content: "−"; }

    details p {
      margin: 10px 0 0;
      font-size: 14px;
      color: var(--ink-secondary);
    }

    code {
      font-family: var(--mono);
      font-size: 0.9em;
      background: var(--surface-subtle);
      padding: 2px 5px;
      border-radius: 4px;
    }

    /* Footer */
    footer {
      margin-top: 24px;
      border-top: 1px solid var(--border);
      background: var(--surface);
      padding: 28px 0;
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
      gap: 16px;
      flex-wrap: wrap;
    }

    .footer-links a {
      color: var(--ink-secondary);
      text-decoration: none;
      padding: 4px 0;
    }
    .footer-links a:hover { color: var(--ink); text-decoration: underline; }

    @media (max-width: 640px) {
      .hero { padding: 36px 0 24px; }
      .tool-card { padding: 18px; }
      .btn-primary { width: 100%; }
    }
  </style>
</head>
<body>
  <a class="skip-link" href="#main-content">跳至主要内容</a>

  <header>
    <div class="container nav-bar">
      <a class="brand" href="/">
        <img src="/favicon.svg" alt="upa 图标" width="28" height="28">
        <span>upa</span>
        <span class="brand-badge">Cloudflare Edge</span>
      </a>
      <nav aria-label="主导航">
        <a href="#downloader">在线下载器</a>
        <a href="#features">安全架构</a>
        <a href="#api">API 与 upy</a>
        <a href="#faq">常见问题</a>
        <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub 源码</a>
      </nav>
    </div>
  </header>

  <main id="main-content">
    <section class="hero" id="downloader">
      <div class="container">
        <div class="eyebrow"><span class="dot" aria-hidden="true"></span>无状态 · 零存储 · 零留痕边缘代理</div>
        <h1>GitHub Release 高速中转代理</h1>
        <p class="lead">
          输入任意 GitHub 公开 Release 资源地址，经 Cloudflare 边缘节点<strong>流式读取到浏览器内存</strong>并在完成后自动保存文件；同时为 CLI 与 <code>upy</code> 提供完整的公开/私有 Release 代理能力。
        </p>

        <div class="tool-card">
          <form id="download-form" novalidate>
            <div class="field-header">
              <label class="field-label" for="release-url">GitHub 公开 Release 资源地址或简写</label>
              <span class="limit-badge">网页流式限额 ≤ 200 MB</span>
            </div>

            <div class="input-row">
              <input
                id="release-url"
                name="releaseUrl"
                class="url-input"
                type="url"
                inputmode="url"
                autocomplete="off"
                spellcheck="false"
                placeholder="https://github.com/owner/repo/releases/download/v1.0.0/app.tar.gz"
                required
              >
              <button id="download-btn" class="btn btn-primary" type="submit">流式代理下载</button>
            </div>

            <div class="helper-row">
              <div class="quick-actions">
                <button id="fill-demo-btn" class="btn btn-secondary" type="button">填入示例（upy SHA256SUMS）</button>
                <button id="copy-proxy-btn" class="btn btn-secondary" type="button">复制代理直链</button>
                <button id="copy-curl-btn" class="btn btn-secondary" type="button">复制 curl 命令</button>
              </div>
              <span class="hint-text">支持 <code>/releases/download/</code>、<code>/releases/latest/download/</code>、<code>/archive/</code> 与 <code>owner/repo/tag/file</code></span>
            </div>
          </form>

          <div id="status-panel" class="status-panel" role="status" aria-live="polite">
            <div class="status-top">
              <span id="status-title" class="status-title">准备就绪</span>
              <button id="cancel-btn" class="btn btn-danger" type="button" hidden>取消下载</button>
            </div>
            <div class="progress-track" aria-hidden="true">
              <div id="progress-fill" class="progress-fill"></div>
            </div>
            <div id="telemetry" class="telemetry"></div>
          </div>
        </div>
      </div>
    </section>

    <section id="features">
      <div class="container">
        <h2>零留痕与安全白名单架构</h2>
        <p class="section-desc">代码开源透明、零运行时第三方依赖，默认关闭持久化日志，专注 GitHub Release 与源码归档分发。</p>
        <div class="grid-3">
          <article class="card">
            <h3>纯流式透传，零存储</h3>
            <p>不接入 KV / D1 / R2 等任何存储，文件流直接从 GitHub 边缘透传至客户端；网页端通过 <code>ReadableStream</code> 逐块读入内存，严格限制 200 MB 上限以保护浏览器内存。</p>
          </article>
          <article class="card">
            <h3>Header 鉴权，零日志留痕</h3>
            <p>私有仓库 PAT 仅允许通过 <code>Authorization</code> 请求头在单次请求内存中临时使用，禁止 URL Query 传参，自动附加 <code>Cache-Control: private, no-store</code>。</p>
          </article>
          <article class="card">
            <h3>严格白名单与防 SSRF</h3>
            <p>所有 302 重定向均手动拦截并校验 <code>https:</code> 与 GitHub 官方存储域名白名单，跳转 S3 预签名地址前自动剥离 <code>Authorization</code> 头。</p>
          </article>
        </div>
      </div>
    </section>

    <section id="api">
      <div class="container">
        <h2>CLI 与 upy 一键接入</h2>
        <p class="section-desc">超过 200 MB 的大文件或私有仓库资产，推荐直接使用 <code>curl</code> 或 <code>upy</code> 命令行拉取，支持 <code>Range</code> 断点续传。</p>
        <div class="grid-2">
          <div class="code-card">
            <div class="code-head">
              <h3>按 Tag + 文件名下载（公开 / 私有）</h3>
              <button class="copy-mini" type="button" data-copy-target="code-r">复制</button>
            </div>
            <pre id="code-r"># 公开仓库最新 Release（不消耗 API 配额）
curl -fL -o SHA256SUMS \\
  "${safeOrigin}/r/AaronConlon/upy/latest/SHA256SUMS"

# 私有仓库指定 Tag（PAT 仅在 Header 内存透传）
curl -fL -H "Authorization: Bearer &lt;YOUR_PAT&gt;" \\
  -o app.tar.gz \\
  "${safeOrigin}/r/owner/repo/v1.0.0/app.tar.gz"</pre>
          </div>

          <div class="code-card">
            <div class="code-head">
              <h3>upy 配置加速（~/.upy/config.yaml）</h3>
              <button class="copy-mini" type="button" data-copy-target="code-upy">复制</button>
            </div>
            <pre id="code-upy">github:
  token: github_pat_your_readonly_token
  proxy_enabled: true
  proxy_url: ${safeOrigin.replace(/^https?:\/\//, '')}

update:
  proxy_enabled: true</pre>
          </div>
        </div>
      </div>
    </section>

    <section id="faq">
      <div class="container">
        <h2>常见问题</h2>
        <div class="faq-list">
          <details>
            <summary>为什么网页端下载限制在 200 MB 以内？超过 200 MB 怎么办？</summary>
            <p>网页端通过 <code>fetch</code> + <code>ReadableStream</code> 将文件流式读取到浏览器内存中，完成后组装 <code>Blob</code> 触发保存。为避免大文件占满标签页内存导致崩溃，网页端在检查 <code>Content-Length</code> 及流式读取过程中均强制限制 200 MB（209,715,200 字节）。超过 200 MB 请点击「复制 curl 命令」在终端下载，支持断点续传且无内存占用问题。</p>
          </details>
          <details>
            <summary>私有仓库怎么通过 upa 下载？为什么网页不提供 Token 输入框？</summary>
            <p>为避免 Token 在浏览器扩展、剪贴板或表单历史中意外残留，网页下载器仅面向公开 Release。私有仓库请使用 <code>curl</code> 或 <code>upy</code>，配合最小权限的 GitHub Fine-grained PAT（仅授予目标仓库 <code>Contents: Read-only</code>）通过 <code>Authorization: Bearer</code> 请求头调用 <code>/r/...</code>、<code>/asset/...</code> 或 <code>/repos/.../releases...</code>。</p>
          </details>
          <details>
            <summary>upa 会记录访问日志或缓存我的文件吗？</summary>
            <p>不会。本项目在 <code>wrangler.jsonc</code> 中显式关闭了持久化调用日志（<code>observability.enabled: false</code>），不绑定任何数据库或对象存储；敏感生产环境也可以点击页脚的一键部署按钮自行部署到你的 Cloudflare 账号。</p>
          </details>
        </div>
      </div>
    </section>
  </main>

  <footer>
    <div class="container footer-inner">
      <div><strong>upa</strong> · 无状态 GitHub Release 代理服务 · MIT License</div>
      <div class="footer-links">
        <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub 仓库</a>
        <a href="${DEPLOY_URL}" target="_blank" rel="noopener noreferrer">一键部署到 Cloudflare</a>
        <a href="/healthz">服务健康检查</a>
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
      const fillDemoBtn = document.getElementById('fill-demo-btn');
      const copyProxyBtn = document.getElementById('copy-proxy-btn');
      const copyCurlBtn = document.getElementById('copy-curl-btn');
      const statusPanel = document.getElementById('status-panel');
      const statusTitle = document.getElementById('status-title');
      const progressFill = document.getElementById('progress-fill');
      const telemetry = document.getElementById('telemetry');
      const cancelBtn = document.getElementById('cancel-btn');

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

        // Support shorthand: owner/repo/tag/filename or owner/repo/latest/filename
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

      function triggerBrowserSave(blob, filename) {
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = filename;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
      }

      async function copyText(text, btn, defaultLabel) {
        try {
          await navigator.clipboard.writeText(text);
          btn.textContent = '已复制';
          setTimeout(() => { btn.textContent = defaultLabel; }, 1600);
        } catch {
          setStatus('error', '剪贴板写入失败，请手动复制。', text, 0);
        }
      }

      fillDemoBtn.addEventListener('click', () => {
        input.value = DEMO_URL;
        input.focus();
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
        btn.addEventListener('click', () => {
          const targetId = btn.getAttribute('data-copy-target');
          const el = targetId ? document.getElementById(targetId) : null;
          if (el) copyText(el.textContent || '', btn, '复制');
        });
      });

      cancelBtn.addEventListener('click', () => {
        if (activeController) {
          activeController.abort();
        }
      });

      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const parsed = parseInputToProxy(input.value);
        if (!parsed.ok) {
          setStatus('error', parsed.error, '', 0);
          return;
        }

        if (activeController) {
          activeController.abort();
        }
        const controller = new AbortController();
        activeController = controller;
        downloadBtn.disabled = true;
        cancelBtn.hidden = false;

        const startedAt = performance.now();
        setStatus('info', '正在连接边缘代理并请求资源…', parsed.proxyPath, 5);

        try {
          const res = await fetch(parsed.proxyPath, {
            method: 'GET',
            signal: controller.signal,
            cache: 'no-store',
          });

          if (!res.ok) {
            throw new Error('代理请求失败（HTTP ' + res.status + '），请确认仓库公开且文件存在。');
          }

          const contentLengthHeader = res.headers.get('Content-Length');
          const totalBytes = contentLengthHeader ? Number(contentLengthHeader) : NaN;
          if (Number.isFinite(totalBytes) && totalBytes > MAX_BYTES) {
            controller.abort();
            throw new Error(
              '目标文件大小 ' + formatBytes(totalBytes) + ' 超过网页 200 MB 限制，请点击「复制 curl 命令」在终端下载。'
            );
          }

          if (!res.body || typeof res.body.getReader !== 'function') {
            throw new Error('当前浏览器不支持 ReadableStream 流式读取。');
          }

          const filename = parseFilenameFromDisposition(
            res.headers.get('Content-Disposition'),
            parsed.filename
          );
          const contentType = res.headers.get('Content-Type') || 'application/octet-stream';

          const reader = res.body.getReader();
          const chunks = [];
          let loaded = 0;

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (!value) continue;

            loaded += value.byteLength;
            if (loaded > MAX_BYTES) {
              chunks.length = 0;
              await reader.cancel();
              controller.abort();
              throw new Error('流式读取已超过 200 MB 上限并自动中止，请改用 curl 命令下载大文件。');
            }

            chunks.push(value);
            const elapsedSec = Math.max((performance.now() - startedAt) / 1000, 0.001);
            const speed = loaded / elapsedSec;
            const pct = Number.isFinite(totalBytes) && totalBytes > 0
              ? (loaded / totalBytes) * 100
              : Math.min(92, 10 + (loaded / MAX_BYTES) * 80);

            const progressText = Number.isFinite(totalBytes) && totalBytes > 0
              ? formatBytes(loaded) + ' / ' + formatBytes(totalBytes) + ' (' + pct.toFixed(1) + '%) · ' + formatBytes(speed) + '/s'
              : formatBytes(loaded) + ' · ' + formatBytes(speed) + '/s';

            setStatus('info', '正在流式读取到内存：' + filename, progressText, pct);
          }

          const blob = new Blob(chunks, { type: contentType });
          chunks.length = 0;
          triggerBrowserSave(blob, filename);

          const totalSec = ((performance.now() - startedAt) / 1000).toFixed(2);
          setStatus(
            'success',
            '下载完成，已触发文件保存：' + filename,
            '总大小 ' + formatBytes(loaded) + ' · 耗时 ' + totalSec + 's · 内存已释放',
            100
          );
        } catch (err) {
          if (err && err.name === 'AbortError') {
            setStatus('error', '已取消下载。', '内存缓冲已清空', 0);
          } else {
            const msg = err instanceof Error ? err.message : '下载失败，请稍后重试。';
            setStatus('error', msg, '', 0);
          }
        } finally {
          if (activeController === controller) {
            activeController = null;
          }
          downloadBtn.disabled = false;
          cancelBtn.hidden = true;
        }
      });
    })();
  </script>
</body>
</html>`;
}
