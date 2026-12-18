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
  <url>
    <loc>${SITE_ORIGIN}/docs</loc>
    <lastmod>2026-12-18</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
</urlset>
`;

const HOME_STRUCTURED_DATA = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'upa — GitHub Release 在线加速下载工具',
  alternateName: 'upa',
  url: `${SITE_ORIGIN}/`,
  description:
    '粘贴 GitHub 公开 Release 链接即可经 Cloudflare 全球边缘节点高速下载，直接流式保存到本地电脑，免装软件、零存储、零记录。',
  applicationCategory: 'UtilitiesApplication',
  operatingSystem: 'Any',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  isAccessibleForFree: true,
  codeRepository: REPO_URL,
  license: `${REPO_URL}/blob/main/LICENSE`,
});

const DOCS_STRUCTURED_DATA = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'TechArticle',
      headline: 'upa 技术原理、API 文档与安全部署指南',
      url: `${SITE_ORIGIN}/docs`,
      description:
        '详细介绍 upa 基于 Cloudflare Workers 的无状态流式透传架构、302 拦截与鉴权剥离、CLI / upy / Dockerfile 集成示例及自部署方法。',
      author: { '@type': 'Person', name: 'AaronConlon' },
    },
    {
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: '网页端如何做到零内存占用、直接流式存入本地电脑？',
          acceptedAnswer: {
            '@type': 'Answer',
            text: '桌面端 Chrome / Edge 优先使用 File System Access API 边读边写入硬盘；Safari / Firefox / 移动端自动降级为浏览器原生流式下载，均不占用网页内存且无 200 MB 上限。',
          },
        },
        {
          '@type': 'Question',
          name: '为什么必须剔除重定向后的 Authorization 头？',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'GitHub Asset API 返回的 302 链接已自带临时签名，若继续携带 GitHub Authorization 头会被对象存储拒绝（400/403）。upa 在校验域名白名单后会自动剥离该请求头。',
          },
        },
      ],
    },
  ],
});

const SHARED_CSS = `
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

    --radius: 16px;
    --radius-sm: 10px;
    --mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Monaco, Consolas, monospace;
    --sans: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  }

  *, *::before, *::after { box-sizing: border-box; }
  html { scroll-behavior: smooth; -webkit-font-smoothing: antialiased; }

  body {
    margin: 0;
    font-family: var(--sans);
    font-size: 16px;
    line-height: 1.65;
    color: var(--ink);
    background-color: var(--canvas);
    background-image:
      radial-gradient(ellipse 80% 420px at 50% -90px, rgba(243, 128, 32, 0.15), transparent 72%),
      linear-gradient(to right, rgba(18, 18, 21, 0.03) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(18, 18, 21, 0.03) 1px, transparent 1px);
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
    max-width: 1060px;
    margin: 0 auto;
    padding: 0 22px;
  }

  /* Header */
  header {
    position: sticky;
    top: 0;
    z-index: 30;
    background: rgba(251, 249, 246, 0.88);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--border);
  }

  .nav-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 64px;
    gap: 12px;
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
    border-radius: 8px;
    transition: background 0.15s ease, color 0.15s ease;
  }

  nav a:hover, nav a:focus-visible, nav a[aria-current="page"] {
    color: var(--ink);
    background: var(--surface-warm);
    outline: none;
  }

  nav a.nav-cta {
    margin-left: 4px;
    background: var(--dark);
    color: #FFFFFF;
    font-weight: 600;
    padding: 8px 14px;
  }
  nav a.nav-cta:hover { background: #27272E; color: #FFFFFF; }

  code {
    font-family: var(--mono);
    font-size: 0.88em;
    background: var(--surface-warm);
    color: var(--ink);
    padding: 2px 6px;
    border-radius: 5px;
  }

  footer {
    margin-top: 32px;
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
    gap: 18px;
    flex-wrap: wrap;
  }

  .footer-links a {
    color: var(--ink-secondary);
    text-decoration: none;
    padding: 4px 0;
  }
  .footer-links a:hover { color: var(--cf-orange-deep); text-decoration: underline; }
`;

function renderHeader(active: 'home' | 'docs'): string {
  return `<header>
    <div class="container nav-bar">
      <a class="brand" href="/">
        <img src="/favicon.svg" alt="upa 图标" width="28" height="28">
        <span>upa</span>
        <span class="brand-tag">Cloudflare Edge</span>
      </a>
      <nav aria-label="主导航">
        <a href="/"${active === 'home' ? ' aria-current="page"' : ''}>首页</a>
        <a href="/docs"${active === 'docs' ? ' aria-current="page"' : ''}>技术原理与文档</a>
        <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a class="nav-cta" href="${DEPLOY_URL}" target="_blank" rel="noopener noreferrer">一键部署</a>
      </nav>
    </div>
  </header>`;
}

function renderFooter(): string {
  return `<footer>
    <div class="container footer-inner">
      <div><strong>upa</strong> · GitHub Release 加速下载 · MIT License</div>
      <div class="footer-links">
        <a href="/docs">技术原理与文档</a>
        <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub 源码</a>
        <a href="${DEPLOY_URL}" target="_blank" rel="noopener noreferrer">一键部署到 Cloudflare</a>
        <a href="/healthz">服务状态</a>
      </div>
    </div>
  </footer>`;
}

export function renderHomeHtml(origin: string = SITE_ORIGIN): string {
  const safeOrigin = origin.replace(/\/$/, '');
  const displayHost = safeOrigin.replace(/^https?:\/\//, '');
  const canonicalUrl = `${SITE_ORIGIN}/`;

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>upa — GitHub Release 极速下载，像直连一样快</title>
  <meta name="description" content="粘贴 GitHub 公开 Release 链接即可通过 Cloudflare 全球边缘网络高速下载，直接流式保存到本地电脑，免装软件、零存储、零记录。">
  <meta name="keywords" content="GitHub Release 下载加速, GitHub 下载代理, Cloudflare Workers, upa, upy">
  <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
  <meta name="theme-color" content="#121215">
  <link rel="canonical" href="${canonicalUrl}">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="upa">
  <meta property="og:locale" content="zh_CN">
  <meta property="og:url" content="${canonicalUrl}">
  <meta property="og:title" content="upa — GitHub Release 极速下载，像直连一样快">
  <meta property="og:description" content="粘贴链接即下，Cloudflare 全球边缘接力加速，零内存流式直存本地电脑。">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="upa — GitHub Release 极速下载，像直连一样快">
  <meta name="twitter:description" content="粘贴链接即下，Cloudflare 全球边缘接力加速，零内存流式直存本地电脑。">
  <script type="application/ld+json">${HOME_STRUCTURED_DATA}</script>
  <style>
    ${SHARED_CSS}

    /* Hero */
    .hero {
      padding: 54px 0 34px;
      text-align: center;
    }

    .eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      font-weight: 600;
      color: var(--cf-orange-deep);
      background: var(--cf-orange-soft);
      border: 1px solid var(--cf-orange-border);
      padding: 5px 14px;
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
      margin: 0 auto 14px;
      max-width: 780px;
      font-size: clamp(32px, 5.2vw, 54px);
      line-height: 1.12;
      letter-spacing: -0.035em;
      font-weight: 800;
    }

    .hl {
      color: var(--cf-orange-deep);
      text-decoration: underline;
      text-decoration-color: rgba(243, 128, 32, 0.45);
      text-decoration-thickness: 4px;
      text-underline-offset: 6px;
    }

    .lead {
      margin: 0 auto 30px;
      max-width: 600px;
      font-size: 17px;
      color: var(--ink-secondary);
    }

    /* Flagship Workbench */
    .workbench {
      text-align: left;
      background: var(--dark);
      color: var(--dark-ink);
      border: 1px solid var(--dark-border);
      border-radius: 18px;
      overflow: hidden;
      box-shadow:
        0 24px 60px -24px rgba(18, 18, 21, 0.4),
        0 0 0 1px rgba(243, 128, 32, 0.16);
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
      font-size: 13px;
      font-weight: 600;
      color: var(--dark-ink);
    }

    .wb-lights { display: inline-flex; gap: 6px; }
    .wb-lights span { width: 10px; height: 10px; border-radius: 50%; background: #33333D; }
    .wb-lights span:first-child { background: var(--cf-orange); }

    .wb-badge {
      font-family: var(--mono);
      font-size: 12px;
      color: var(--dark-orange);
      background: rgba(243, 128, 32, 0.12);
      border: 1px solid rgba(243, 128, 32, 0.34);
      padding: 3px 10px;
      border-radius: 999px;
    }

    .workbench-body { padding: 24px; }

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
      min-height: 52px;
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
      box-shadow: 0 0 0 3px rgba(243, 128, 32, 0.24);
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 52px;
      padding: 0 24px;
      font-family: var(--sans);
      font-size: 15px;
      font-weight: 700;
      border-radius: 10px;
      border: 1px solid transparent;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease, transform 0.08s ease;
      white-space: nowrap;
    }
    .btn:active { transform: translateY(1px); }
    .btn:disabled { opacity: 0.55; cursor: not-allowed; }

    .btn-cf { background: var(--cf-orange); color: #121215; }
    .btn-cf:hover:not(:disabled) { background: var(--cf-orange-bright); }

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

    .wb-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 14px;
    }

    .chip-group { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .chip-label { font-size: 12px; color: var(--dark-muted); }

    /* Status Panel */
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

    .status-title { font-size: 14px; font-weight: 600; color: #FFFFFF; word-break: break-all; }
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
    .status-panel.is-success .progress-fill { background: var(--dark-green); }

    .telemetry { font-family: var(--mono); font-size: 12px; color: var(--dark-muted); }

    /* Sections */
    section { padding: 40px 0; }

    .section-head {
      text-align: center;
      max-width: 640px;
      margin: 0 auto 28px;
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
      font-size: clamp(24px, 3.2vw, 34px);
      line-height: 1.2;
      letter-spacing: -0.025em;
      font-weight: 800;
    }

    .section-desc { margin: 0; color: var(--ink-secondary); font-size: 15px; }

    /* Visual Before / After Comparison */
    .compare-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px;
    }

    .compare-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .compare-card.is-upa {
      border: 2px solid var(--cf-orange);
      background: linear-gradient(180deg, #FFFBF7 0%, #FFFFFF 48%);
      box-shadow: 0 16px 40px -24px rgba(243, 128, 32, 0.35);
    }

    .compare-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .compare-title {
      margin: 0;
      font-size: 18px;
      font-weight: 800;
    }

    .pill-muted {
      font-family: var(--mono);
      font-size: 12px;
      font-weight: 600;
      color: var(--ink-muted);
      background: var(--surface-warm);
      padding: 3px 10px;
      border-radius: 999px;
    }

    .pill-orange {
      font-family: var(--mono);
      font-size: 12px;
      font-weight: 700;
      color: #121215;
      background: var(--cf-orange);
      padding: 3px 10px;
      border-radius: 999px;
    }

    .diagram-box {
      background: var(--canvas);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 16px 14px;
    }

    .compare-card.is-upa .diagram-box {
      background: #121215;
      border-color: #2B2B33;
    }

    .speed-row {
      display: grid;
      gap: 8px;
    }

    .speed-meta {
      display: flex;
      justify-content: space-between;
      font-size: 13px;
      font-weight: 600;
    }

    .speed-bar {
      height: 10px;
      border-radius: 999px;
      background: var(--surface-warm);
      overflow: hidden;
    }

    .speed-fill-slow {
      width: 14%;
      height: 100%;
      background: #DC2626;
      border-radius: 999px;
    }

    .speed-fill-fast {
      width: 94%;
      height: 100%;
      background: linear-gradient(90deg, #F38020 0%, #FFB067 100%);
      border-radius: 999px;
    }

    .compare-points {
      margin: 0;
      padding: 0;
      list-style: none;
      display: grid;
      gap: 8px;
      font-size: 14px;
      color: var(--ink-secondary);
    }

    .compare-points li {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .icon-bad { color: #B91C1C; font-weight: 800; }
    .icon-good { color: var(--cf-orange-deep); font-weight: 800; }

    /* 3 Visual Product Cards */
    .feature-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 18px;
    }

    .feature-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 24px;
    }

    .feature-icon {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background: var(--cf-orange-soft);
      border: 1px solid var(--cf-orange-border);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 14px;
    }

    .feature-card h3 {
      margin: 0 0 8px;
      font-size: 17px;
      font-weight: 700;
    }

    .feature-card p {
      margin: 0;
      font-size: 14px;
      color: var(--ink-secondary);
    }

    /* CLI & Docs Banner */
    .docs-banner {
      background: var(--dark);
      color: var(--dark-ink);
      border-radius: 18px;
      padding: 28px;
      display: grid;
      grid-template-columns: 1.1fr 1fr;
      gap: 24px;
      align-items: center;
      border: 1px solid var(--dark-border);
    }

    .docs-banner h2 {
      color: #FFFFFF;
      font-size: 24px;
      margin: 0 0 10px;
    }

    .docs-banner p {
      margin: 0 0 18px;
      color: var(--dark-muted);
      font-size: 15px;
    }

    .banner-actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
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

    .btn-link-dark {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 44px;
      padding: 0 18px;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 600;
      text-decoration: none;
      background: var(--dark-elevated);
      color: #FFFFFF;
      border: 1px solid var(--dark-border);
    }
    .btn-link-dark:hover { border-color: rgba(243, 128, 32, 0.55); }

    .mini-term {
      margin: 0;
      padding: 18px;
      border-radius: 12px;
      background: #0B0B0E;
      border: 1px solid #26262E;
      font-family: var(--mono);
      font-size: 13px;
      line-height: 1.65;
      color: #E4E4E7;
      overflow-x: auto;
    }
    .tok-c { color: #8B8B99; }
    .tok-k { color: #FF9A44; }
    .tok-s { color: #34D399; }

    @media (max-width: 860px) {
      .compare-grid, .feature-grid, .docs-banner { grid-template-columns: 1fr; }
    }

    @media (max-width: 600px) {
      .hero { padding: 36px 0 24px; text-align: left; }
      .workbench-body { padding: 18px 16px; }
      .btn-cf { width: 100%; }
      .section-head { text-align: left; }
    }
  </style>
</head>
<body>
  <a class="skip-link" href="#main-content">跳至主要内容</a>
  ${renderHeader('home')}

  <main id="main-content">
    <section class="hero" id="downloader">
      <div class="container">
        <div class="eyebrow"><span class="pulse-dot" aria-hidden="true"></span>免费开源 · 全球边缘网络加速 · 零记录</div>
        <h1>下载 GitHub Release，<span class="hl">快如直连</span></h1>
        <p class="lead">
          粘贴任意公开 Release 链接，经由 Cloudflare 全球节点接力加速，直接流式保存到你的电脑，告别龟速与断流。
        </p>

        <div class="workbench">
          <div class="workbench-bar">
            <div class="wb-title">
              <span class="wb-lights" aria-hidden="true"><span></span><span></span><span></span></span>
              <span>在线加速下载器</span>
            </div>
            <span class="wb-badge" id="stream-mode-badge">零内存流式直存本地</span>
          </div>

          <div class="workbench-body">
            <form id="download-form" novalidate>
              <label class="wb-label" for="release-url">粘贴 GitHub 公开 Release 下载地址</label>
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
                <button id="download-btn" class="btn btn-cf" type="submit">立即加速下载</button>
              </div>

              <div class="wb-actions">
                <div class="chip-group">
                  <span class="chip-label">体验示例：</span>
                  <button class="btn btn-ghost-dark" type="button" data-preset="https://github.com/AaronConlon/upy/releases/latest/download/SHA256SUMS">upy 校验文件</button>
                  <button class="btn btn-ghost-dark" type="button" data-preset="AaronConlon/upy/latest/SHA256SUMS">简写格式</button>
                </div>
                <div class="chip-group">
                  <button id="native-dl-btn" class="btn btn-ghost-dark" type="button">浏览器直下</button>
                  <button id="copy-proxy-btn" class="btn btn-ghost-dark" type="button">复制加速链接</button>
                  <button id="copy-curl-btn" class="btn btn-ghost-dark" type="button">复制终端命令</button>
                </div>
              </div>
            </form>

            <div id="status-panel" class="status-panel" role="status" aria-live="polite">
              <div class="status-top">
                <span id="status-title" class="status-title">准备就绪</span>
                <button id="cancel-btn" class="btn btn-cancel-dark" type="button" hidden>取消</button>
              </div>
              <div class="progress-track" aria-hidden="true">
                <div id="progress-fill" class="progress-fill"></div>
              </div>
              <div id="telemetry" class="telemetry"></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="compare">
      <div class="container">
        <div class="section-head">
          <div class="section-kicker">Before &amp; After</div>
          <h2>直观对比：告别跨洋龟速与中断</h2>
          <p class="section-desc">不用配置代理软件、不用忍受浏览器下载卡死，打开网页就能把大文件稳稳存到本地。</p>
        </div>

        <div class="compare-grid">
          <article class="compare-card">
            <div class="compare-top">
              <h3 class="compare-title">传统直连 GitHub</h3>
              <span class="pill-muted">直连源站</span>
            </div>

            <div class="diagram-box" aria-hidden="true">
              <svg viewBox="0 0 420 76" width="100%" height="76" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="4" y="18" width="96" height="40" rx="10" fill="#FFFFFF" stroke="#D3CBC0"/>
                <text x="52" y="43" text-anchor="middle" fill="#121215" font-size="13" font-weight="700" font-family="system-ui">你的电脑</text>
                <path d="M104 38 H314" stroke="#DC2626" stroke-width="2.5" stroke-dasharray="6 6"/>
                <rect x="164" y="24" width="92" height="28" rx="14" fill="#FEF2F2" stroke="#FECACA"/>
                <text x="210" y="42" text-anchor="middle" fill="#B91C1C" font-size="12" font-weight="700" font-family="system-ui">绕路拥堵</text>
                <rect x="320" y="18" width="96" height="40" rx="10" fill="#FFFFFF" stroke="#D3CBC0"/>
                <text x="368" y="43" text-anchor="middle" fill="#121215" font-size="13" font-weight="700" font-family="system-ui">GitHub</text>
              </svg>
            </div>

            <div class="speed-row">
              <div class="speed-meta">
                <span>常见直连体验</span>
                <span style="color:#B91C1C">波动大 · 易失败</span>
              </div>
              <div class="speed-bar"><div class="speed-fill-slow"></div></div>
            </div>

            <ul class="compare-points">
              <li><span class="icon-bad" aria-hidden="true">✕</span> 下载速度常跌至几十 KB/s，大包动辄超时失败</li>
              <li><span class="icon-bad" aria-hidden="true">✕</span> 私有仓库拉取步骤繁琐，需要自己查 Asset ID</li>
              <li><span class="icon-bad" aria-hidden="true">✕</span> 公共镜像站不稳定，还担心 Token 安全泄露</li>
            </ul>
          </article>

          <article class="compare-card is-upa">
            <div class="compare-top">
              <h3 class="compare-title">使用 upa 边缘加速</h3>
              <span class="pill-orange">Cloudflare 接力</span>
            </div>

            <div class="diagram-box" aria-hidden="true">
              <svg viewBox="0 0 420 76" width="100%" height="76" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="4" y="18" width="88" height="40" rx="10" fill="#1E1E24" stroke="#32323D"/>
                <text x="48" y="43" text-anchor="middle" fill="#FFFFFF" font-size="13" font-weight="700" font-family="system-ui">你的电脑</text>
                <path d="M96 38 H152" stroke="#F38020" stroke-width="3"/>
                <rect x="156" y="14" width="108" height="48" rx="12" fill="#F38020"/>
                <text x="210" y="36" text-anchor="middle" fill="#121215" font-size="13" font-weight="800" font-family="system-ui">upa 边缘节点</text>
                <text x="210" y="52" text-anchor="middle" fill="#121215" font-size="11" font-weight="600" font-family="ui-monospace">流式直传</text>
                <path d="M268 38 H324" stroke="#F38020" stroke-width="3"/>
                <rect x="328" y="18" width="88" height="40" rx="10" fill="#1E1E24" stroke="#32323D"/>
                <text x="372" y="43" text-anchor="middle" fill="#FFFFFF" font-size="13" font-weight="700" font-family="system-ui">GitHub</text>
              </svg>
            </div>

            <div class="speed-row">
              <div class="speed-meta">
                <span>就近边缘接力</span>
                <span style="color:#B54400">高速稳定 · 零内存落盘</span>
              </div>
              <div class="speed-bar"><div class="speed-fill-fast"></div></div>
            </div>

            <ul class="compare-points">
              <li><span class="icon-good" aria-hidden="true">✓</span> 网页粘贴即下，边下边写硬盘，大文件不卡浏览器</li>
              <li><span class="icon-good" aria-hidden="true">✓</span> 私有仓库一行命令直达，免查 ID，支持断点续传</li>
              <li><span class="icon-good" aria-hidden="true">✓</span> 开源透明不存文件不留日志，随时 1 分钟自部署</li>
            </ul>
          </article>
        </div>
      </div>
    </section>

    <section id="highlights">
      <div class="container">
        <div class="section-head">
          <div class="section-kicker">Why upa</div>
          <h2>专注一件事，把下载体验做到极致</h2>
        </div>

        <div class="feature-grid">
          <article class="feature-card">
            <div class="feature-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#B54400" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>
            </div>
            <h3>打开即用，直接存硬盘</h3>
            <p>无需安装任何插件或客户端。桌面端 Chrome / Edge 直接流式写入本地文件，不占内存；Safari 与手机自动走原生下载。</p>
          </article>

          <article class="feature-card">
            <div class="feature-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#B54400" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            </div>
            <h3>不存文件，不留任何记录</h3>
            <p>纯内存转发不落盘，默认关闭日志记录；私有仓库凭证仅在单次请求中临时透传，用完即焚。</p>
          </article>

          <article class="feature-card">
            <div class="feature-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#B54400" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>
            </div>
            <h3>终端、VPS 与 upy 无缝配合</h3>
            <p>不仅能在浏览器里下，服务器部署脚本、Dockerfile 与 <code>upy</code> 只需改一行配置，即可给公开与私有 Release 全面提速。</p>
          </article>
        </div>
      </div>
    </section>

    <section>
      <div class="container">
        <div class="docs-banner">
          <div>
            <h2>需要私有仓库下载、API 兼容或自部署？</h2>
            <p>
              我们把完整的技术原理、安全白名单说明、<code>curl</code> / <code>upy</code> / <code>Dockerfile</code> 实战示例与一键部署指南都整理在了独立文档页。
            </p>
            <div class="banner-actions">
              <a class="btn-link-cf" href="/docs">查看技术原理与完整文档 →</a>
              <a class="btn-link-dark" href="${UPY_REPO_URL}" target="_blank" rel="noopener noreferrer">配合 upy 自动部署</a>
            </div>
          </div>

          <pre class="mini-term"><span class="tok-c"># 一行命令高速拉取最新 Release</span>
<span class="tok-k">curl</span> -fL -o SHA256SUMS \\
  <span class="tok-s">"${safeOrigin}/r/AaronConlon/upy/latest/SHA256SUMS"</span>

<span class="tok-c"># 或在 ~/.upy/config.yaml 中开启加速</span>
<span class="tok-k">github:</span>
  proxy_enabled: <span class="tok-k">true</span>
  proxy_url: <span class="tok-s">${displayHost}</span></pre>
        </div>
      </div>
    </section>
  </main>

  ${renderFooter()}

  <script>
    (() => {
      const DEMO_URL = 'https://github.com/AaronConlon/upy/releases/latest/download/SHA256SUMS';
      const ALLOWED_GH_PATHS = [
        /^\\/([^/]+)\\/([^/]+)\\/releases\\/download\\/(.+)\\/([^/]+)$/,
        /^\\/([^/]+)\\/([^/]+)\\/releases\\/latest\\/download\\/([^/]+)$/,
        /^\\/([^/]+)\\/([^/]+)\\/archive\\/(.+)$/,
      ];

      const form = document.getElementById('download-form');
      const input = document.getElementById('release-url');
      const downloadBtn = document.getElementById('download-btn');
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
          ? '流式直写硬盘 · 零内存占用'
          : '浏览器原生流式直下 · 零内存占用';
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
        if (!raw) return { ok: false, error: '请先粘贴一个 GitHub 公开 Release 链接。' };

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
          return { ok: false, error: '链接格式不对，请粘贴完整的 https://github.com/... Release 下载链接。' };
        }

        let parsed;
        try {
          parsed = new URL(raw);
        } catch {
          return { ok: false, error: '链接格式无效，请检查后重试。' };
        }

        if (parsed.protocol !== 'https:' || parsed.hostname.toLowerCase() !== 'github.com') {
          return { ok: false, error: '目前仅支持 https://github.com 的公开 Release 或源码包链接。' };
        }

        if (!ALLOWED_GH_PATHS.some((re) => re.test(parsed.pathname))) {
          return { ok: false, error: '请粘贴具体的 Release 文件下载链接（包含 /releases/download/ 或 /archive/）。' };
        }

        const segments = parsed.pathname.split('/').filter(Boolean);
        return {
          ok: true,
          proxyPath: '/https://github.com' + parsed.pathname,
          filename: decodeURIComponent(segments[segments.length - 1] || 'download'),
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
          try { return decodeURIComponent(utf8Match[1]); } catch {}
        }
        const basicMatch = header.match(/filename="([^"]+)"/i);
        return basicMatch && basicMatch[1] ? basicMatch[1] : fallback;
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
          setStatus('error', '无法写入剪贴板，请手动复制。', text, 0);
        }
      }

      document.querySelectorAll('[data-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          input.value = btn.getAttribute('data-preset') || DEMO_URL;
          input.focus();
        });
      });

      nativeDlBtn.addEventListener('click', () => {
        const parsed = parseInputToProxy(input.value || DEMO_URL);
        if (!parsed.ok) { setStatus('error', parsed.error, '', 0); return; }
        triggerNativeDownload(parsed.proxyPath, parsed.filename);
        setStatus('success', '已交由浏览器开始下载：' + parsed.filename, '零网页内存占用 · 请在浏览器下载栏查看进度', 100);
      });

      copyProxyBtn.addEventListener('click', () => {
        const parsed = parseInputToProxy(input.value || DEMO_URL);
        if (!parsed.ok) { setStatus('error', parsed.error, '', 0); return; }
        copyText(window.location.origin + parsed.proxyPath, copyProxyBtn, '复制加速链接');
      });

      copyCurlBtn.addEventListener('click', () => {
        const parsed = parseInputToProxy(input.value || DEMO_URL);
        if (!parsed.ok) { setStatus('error', parsed.error, '', 0); return; }
        const cmd = 'curl -fL -o "' + parsed.filename + '" "' + window.location.origin + parsed.proxyPath + '"';
        copyText(cmd, copyCurlBtn, '复制终端命令');
      });

      cancelBtn.addEventListener('click', () => {
        if (activeController) activeController.abort();
      });

      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const parsed = parseInputToProxy(input.value);
        if (!parsed.ok) { setStatus('error', parsed.error, '', 0); return; }

        if (!supportsDirectDisk) {
          triggerNativeDownload(parsed.proxyPath, parsed.filename);
          setStatus('success', '已交由浏览器流式下载：' + parsed.filename, '零网页内存占用 · 请在浏览器下载栏查看进度', 100);
          return;
        }

        let fileHandle;
        try {
          fileHandle = await window.showSaveFilePicker({ suggestedName: parsed.filename });
        } catch (err) {
          if (err && err.name === 'AbortError') {
            setStatus('error', '已取消保存。', '', 0);
            return;
          }
          triggerNativeDownload(parsed.proxyPath, parsed.filename);
          setStatus('success', '已交由浏览器流式下载：' + parsed.filename, '零网页内存占用 · 请在浏览器下载栏查看进度', 100);
          return;
        }

        if (activeController) activeController.abort();
        const controller = new AbortController();
        activeController = controller;
        downloadBtn.disabled = true;
        cancelBtn.hidden = false;

        const startedAt = performance.now();
        setStatus('info', '正在连接加速节点…', parsed.filename, 6);

        let writable = null;
        try {
          const res = await fetch(parsed.proxyPath, { method: 'GET', signal: controller.signal, cache: 'no-store' });
          if (!res.ok) throw new Error('下载失败（HTTP ' + res.status + '），请确认仓库公开且文件存在。');
          if (!res.body || typeof res.body.getReader !== 'function') throw new Error('当前浏览器不支持流式读取。');

          const totalBytes = res.headers.get('Content-Length') ? Number(res.headers.get('Content-Length')) : NaN;
          const filename = parseFilenameFromDisposition(res.headers.get('Content-Disposition'), parsed.filename);

          writable = await fileHandle.createWritable();
          const reader = res.body.getReader();
          let loaded = 0;

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (!value) continue;

            await writable.write(value);
            loaded += value.byteLength;

            const elapsed = Math.max((performance.now() - startedAt) / 1000, 0.001);
            const speed = loaded / elapsed;
            const pct = Number.isFinite(totalBytes) && totalBytes > 0 ? (loaded / totalBytes) * 100 : 60;
            const metrics = Number.isFinite(totalBytes) && totalBytes > 0
              ? formatBytes(loaded) + ' / ' + formatBytes(totalBytes) + ' (' + pct.toFixed(1) + '%) · ' + formatBytes(speed) + '/s'
              : formatBytes(loaded) + ' · ' + formatBytes(speed) + '/s';
            setStatus('info', '正在流式保存到本地：' + filename, metrics, pct);
          }

          await writable.close();
          writable = null;
          const totalSec = ((performance.now() - startedAt) / 1000).toFixed(2);
          setStatus('success', '已保存到本地：' + filename, '总大小 ' + formatBytes(loaded) + ' · 耗时 ' + totalSec + 's · 零内存缓冲', 100);
        } catch (err) {
          if (writable) { try { await writable.abort(); } catch {} }
          if (err && err.name === 'AbortError') {
            setStatus('error', '已取消下载。', '临时文件已清理', 0);
          } else {
            setStatus('error', err instanceof Error ? err.message : '下载失败，请稍后重试。', '', 0);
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

export function renderDocsHtml(origin: string = SITE_ORIGIN): string {
  const safeOrigin = origin.replace(/\/$/, '');
  const displayHost = safeOrigin.replace(/^https?:\/\//, '');
  const canonicalUrl = `${SITE_ORIGIN}/docs`;

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>技术原理与 API 文档 — upa GitHub Release 加速代理</title>
  <meta name="description" content="了解 upa 基于 Cloudflare Workers 的无状态透传架构、302 拦截与鉴权剥离、完整 API 端点规格、curl/upy/Dockerfile 示例与自部署指南。">
  <meta name="robots" content="index, follow">
  <meta name="theme-color" content="#121215">
  <link rel="canonical" href="${canonicalUrl}">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="upa">
  <meta property="og:url" content="${canonicalUrl}">
  <meta property="og:title" content="技术原理与 API 文档 — upa">
  <meta property="og:description" content="无状态零留痕架构、302 重定向防 SSRF、完整 API 端点速查与 CLI/upy 集成示例。">
  <script type="application/ld+json">${DOCS_STRUCTURED_DATA}</script>
  <style>
    ${SHARED_CSS}

    .doc-hero {
      padding: 44px 0 28px;
      border-bottom: 1px solid var(--border);
    }

    .breadcrumb {
      font-family: var(--mono);
      font-size: 12px;
      color: var(--cf-orange-deep);
      margin-bottom: 10px;
    }
    .breadcrumb a { color: var(--cf-orange-deep); text-decoration: none; }
    .breadcrumb a:hover { text-decoration: underline; }

    h1 {
      margin: 0 0 10px;
      font-size: clamp(28px, 4vw, 40px);
      line-height: 1.15;
      letter-spacing: -0.03em;
      font-weight: 800;
    }

    .doc-lead {
      margin: 0;
      max-width: 700px;
      font-size: 16px;
      color: var(--ink-secondary);
    }

    section { padding: 38px 0; }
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
      font-size: 24px;
      font-weight: 800;
      letter-spacing: -0.02em;
    }

    .section-desc { margin: 0 0 20px; color: var(--ink-secondary); font-size: 15px; }

    /* Pipeline */
    .pipeline {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 1px;
      background: var(--border);
      border: 1px solid var(--border);
      border-radius: 12px;
      overflow: hidden;
      margin-bottom: 20px;
    }
    .pipe-step { background: var(--surface); padding: 16px; }
    .pipe-num { font-family: var(--mono); font-size: 11px; font-weight: 700; color: var(--cf-orange-deep); margin-bottom: 4px; }
    .pipe-name { font-size: 14px; font-weight: 700; margin-bottom: 4px; }
    .pipe-desc { font-size: 13px; color: var(--ink-secondary); margin: 0; }

    /* Bento 2x2 */
    .bento-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
    .bento-card { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 20px; }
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
      margin-bottom: 10px;
    }
    .bento-card h3 { margin: 0 0 8px; font-size: 16px; font-weight: 700; }
    .bento-card p { margin: 0; font-size: 14px; color: var(--ink-secondary); }

    /* Tabs */
    .docs-shell {
      background: var(--dark);
      border: 1px solid var(--dark-border);
      border-radius: 16px;
      overflow: hidden;
    }
    .tab-bar {
      display: flex;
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
    }
    .tab-btn[aria-selected="true"] { color: #121215; background: var(--cf-orange); }
    .doc-panel { display: none; padding: 20px; }
    .doc-panel.is-active { display: block; }
    .doc-panel-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 14px;
    }
    .doc-panel-title { font-size: 14px; font-weight: 600; color: var(--dark-ink); }
    .doc-panel-note { font-size: 13px; color: var(--dark-muted); margin: 4px 0 0; }

    .btn-ghost-dark {
      min-height: 36px;
      padding: 0 12px;
      font-size: 13px;
      font-weight: 600;
      color: var(--dark-ink);
      background: var(--dark-elevated);
      border: 1px solid var(--dark-border);
      border-radius: 8px;
      cursor: pointer;
    }
    .btn-ghost-dark:hover { border-color: rgba(243, 128, 32, 0.55); }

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

    /* Table */
    .table-wrap {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      overflow-x: auto;
    }
    table { width: 100%; border-collapse: collapse; font-size: 14px; text-align: left; }
    th {
      font-family: var(--mono);
      font-size: 12px;
      font-weight: 700;
      color: var(--ink-muted);
      background: var(--surface-warm);
      padding: 12px 16px;
      border-bottom: 1px solid var(--border);
    }
    td { padding: 14px 16px; border-bottom: 1px solid var(--border); vertical-align: top; color: var(--ink-secondary); }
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

    /* FAQ */
    .faq-list { display: grid; gap: 10px; }
    details { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 16px 20px; }
    summary {
      cursor: pointer;
      font-weight: 700;
      font-size: 15px;
      color: var(--ink);
      list-style: none;
      display: flex;
      justify-content: space-between;
      gap: 12px;
    }
    summary::-webkit-details-marker { display: none; }
    summary::after { content: "+"; font-family: var(--mono); font-size: 18px; color: var(--cf-orange-deep); }
    details[open] summary::after { content: "−"; }
    details p { margin: 10px 0 0; font-size: 14px; color: var(--ink-secondary); }

    @media (max-width: 820px) {
      .pipeline { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .bento-2 { grid-template-columns: 1fr; }
    }
    @media (max-width: 600px) {
      .pipeline { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <a class="skip-link" href="#main-content">跳至主要内容</a>
  ${renderHeader('docs')}

  <main id="main-content">
    <div class="doc-hero">
      <div class="container">
        <div class="breadcrumb"><a href="/">首页</a> / 技术原理与文档</div>
        <h1>upa 技术原理、API 与安全部署文档</h1>
        <p class="doc-lead">
          完整说明无状态零留痕边缘代理的请求链路、安全边界、公开/私有 CLI 与 <code>upy</code> 集成示例以及自托管建议。
        </p>
      </div>
    </div>

    <section id="architecture">
      <div class="container">
        <div class="section-kicker">Architecture</div>
        <h2>四阶段边缘流式透传架构</h2>
        <p class="section-desc">所有请求在单次 Cloudflare Worker 内存生命周期内完成流式转发，无持久化存储、无日志留痕。</p>

        <div class="pipeline">
          <div class="pipe-step">
            <div class="pipe-num">STEP 01</div>
            <div class="pipe-name">客户端发起请求</div>
            <p class="pipe-desc">浏览器零内存直写，或 CLI 通过 Authorization Header 传入只读 PAT</p>
          </div>
          <div class="pipe-step">
            <div class="pipe-num">STEP 02</div>
            <div class="pipe-name">边缘安全校验</div>
            <p class="pipe-desc">拦截 Query 传参泄露，校验路径白名单与合法 Authorization 格式</p>
          </div>
          <div class="pipe-step">
            <div class="pipe-num">STEP 03</div>
            <div class="pipe-name">拦截 302 剥离鉴权</div>
            <p class="pipe-desc">逐跳校验 S3/GitHub 域名白名单防 SSRF，向签名链接发起请求前剥离 Auth 头</p>
          </div>
          <div class="pipe-step">
            <div class="pipe-num">STEP 04</div>
            <div class="pipe-name">零落盘流式返回</div>
            <p class="pipe-desc">透传 Content-Length 与 Range，私有响应强制 Cache-Control: private, no-store</p>
          </div>
        </div>

        <div class="bento-2">
          <article class="bento-card">
            <span class="bento-idx">01 · ZERO-MEMORY</span>
            <h3>零存储与零内存流式落盘</h3>
            <p>服务端不绑定 KV / D1 / R2；桌面端浏览器优先使用 <code>File System Access API</code> 边读边写磁盘，Safari / 移动端降级为原生流式下载，均无 200 MB 内存限制。</p>
          </article>
          <article class="bento-card">
            <span class="bento-idx">02 · ZERO-LOGGING</span>
            <h3>Header 鉴权与零留痕</h3>
            <p>禁止 URL Query 传参（拦截 <code>token</code>/<code>pat</code> 等）；<code>wrangler.jsonc</code> 关闭持久化调用日志，私有响应附加 <code>Cache-Control: private, no-store</code>。</p>
          </article>
          <article class="bento-card">
            <span class="bento-idx">03 · RATE-LIMIT SAFE</span>
            <h3>公开免 API 配额 &amp; 私有 HEAD 兼容</h3>
            <p>未携带 Token 的 <code>/r/...</code> 直连 <code>github.com</code> 绕过 60 次/小时匿名限流；私有 <code>HEAD</code> 请求直接走 Metadata API，避免 S3 预签名返回 <code>403</code>。</p>
          </article>
          <article class="bento-card">
            <span class="bento-idx">04 · SSRF GUARD</span>
            <h3>严格白名单与含斜杠 Tag 支持</h3>
            <p>手动跟踪最多 3 跳重定向并校验 <code>https:</code> 与 GitHub 官方存储域；自动清洗 RFC 5987 文件名并支持 <code>cli/v1.2.0</code> 类含 <code>/</code> 的 Git Tag。</p>
          </article>
        </div>
      </div>
    </section>

    <section id="examples">
      <div class="container">
        <div class="section-kicker">Examples</div>
        <h2>CLI、upy 与 CI/CD 接入示例</h2>
        <p class="section-desc">按场景切换标签，一键复制即可在终端或服务器中运行。</p>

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
                <p class="doc-panel-note">支持 latest、含斜杠的 Tag、-C - 断点续传与 -I 元数据探测。</p>
              </div>
              <button class="btn-ghost-dark" type="button" data-copy-target="code-curl">复制代码</button>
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
              <button class="btn-ghost-dark" type="button" data-copy-target="code-upy">复制代码</button>
            </div>
            <pre class="code-box" id="code-upy"><span class="tok-c"># ~/.upy/config.yaml</span>
<span class="tok-k">github:</span>
  token: <span class="tok-s">github_pat_your_readonly_token</span>
  proxy_enabled: <span class="tok-k">true</span>
  proxy_url: <span class="tok-s">${displayHost}</span>

<span class="tok-k">update:</span>
  check: <span class="tok-k">true</span>
  proxy_enabled: <span class="tok-k">true</span>

<span class="tok-c"># 或使用环境变量临时覆盖：</span>
UPY_PROXY_URL=<span class="tok-s">${safeOrigin}</span> upy release latest</pre>
          </div>

          <div class="doc-panel" role="tabpanel" id="panel-api" aria-labelledby="tab-api">
            <div class="doc-panel-head">
              <div>
                <div class="doc-panel-title">GitHub Release API 兼容路由（现有 SDK / 脚本替换 apiBase 即可）</div>
                <p class="doc-panel-note">仅放行 /repos/{owner}/{repo}/releases... 路径。</p>
              </div>
              <button class="btn-ghost-dark" type="button" data-copy-target="code-api">复制代码</button>
            </div>
            <pre class="code-box" id="code-api"><span class="tok-c"># 查询 Release 列表</span>
<span class="tok-k">curl</span> -fsS -H <span class="tok-s">"Authorization: Bearer ghp_your_pat"</span> \\
  <span class="tok-s">"${safeOrigin}/repos/AaronConlon/upy/releases?per_page=10&amp;page=1"</span>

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
                <div class="doc-panel-title">按 Asset ID 单跳下载与 wget 透传示例</div>
                <p class="doc-panel-note">减少一次元数据查询，适合 CI/CD 场景。</p>
              </div>
              <button class="btn-ghost-dark" type="button" data-copy-target="code-asset">复制代码</button>
            </div>
            <pre class="code-box" id="code-asset"><span class="tok-k">curl</span> -fL -H <span class="tok-s">"Authorization: Bearer ghp_your_pat"</span> \\
  -o app.tar.gz \\
  <span class="tok-s">"${safeOrigin}/asset/owner/repo/12345678"</span>

<span class="tok-k">wget</span> -c -O SHA256SUMS \\
  <span class="tok-s">"${safeOrigin}/https://github.com/AaronConlon/upy/releases/latest/download/SHA256SUMS"</span></pre>
          </div>

          <div class="doc-panel" role="tabpanel" id="panel-ci" aria-labelledby="tab-ci">
            <div class="doc-panel-head">
              <div>
                <div class="doc-panel-title">Dockerfile BuildKit Secret 安全拉取私有 Release</div>
                <p class="doc-panel-note">构建完成的镜像层中不留存任何 PAT。</p>
              </div>
              <button class="btn-ghost-dark" type="button" data-copy-target="code-ci">复制代码</button>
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
        <div class="section-kicker">API Reference</div>
        <h2>完整端点规格速查表</h2>
        <p class="section-desc">所有下载端点仅允许 <code>GET</code> 与 <code>HEAD</code> 方法，禁止 Query 传入敏感凭证。</p>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>方法</th><th>路径模式</th><th>说明</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><span class="method-pill">GET / HEAD</span></td>
                <td><code>/r/{owner}/{repo}/{tag}/{filename}</code></td>
                <td>推荐端点。无 Token 直连 <code>github.com</code>（不占 API 配额）；带 Token 走 API 鉴权透传，支持 <code>latest</code> 与含 <code>/</code> 的 Tag。</td>
              </tr>
              <tr>
                <td><span class="method-pill">GET / HEAD</span></td>
                <td><code>/asset/{owner}/{repo}/{asset_id}</code></td>
                <td>按 Asset ID 单跳下载（<code>HEAD</code> 自动走 JSON 元数据避免 S3 403）。</td>
              </tr>
              <tr>
                <td><span class="method-pill">GET / HEAD</span></td>
                <td><code>/repos/{owner}/{repo}/releases[/*]</code></td>
                <td>GitHub Release API 兼容层，供 <code>upy</code> 及第三方 SDK 直接替换 <code>apiBase</code>。</td>
              </tr>
              <tr>
                <td><span class="method-pill">GET / HEAD</span></td>
                <td><code>/https://github.com/{owner}/{repo}/...</code></td>
                <td>公开仓库前缀透传（仅放行 <code>/releases/download/</code>、<code>/releases/latest/download/</code>、<code>/archive/</code>），自动附带 <code>Content-Disposition: attachment</code>。</td>
              </tr>
              <tr>
                <td><span class="method-pill">GET / HEAD</span></td>
                <td><code>/healthz</code></td>
                <td>服务探活接口，返回 <code>{"status":"ok"}</code>。</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section id="faq">
      <div class="container">
        <div class="section-kicker">FAQ</div>
        <h2>技术常见问题</h2>
        <div class="faq-list">
          <details>
            <summary>网页端如何做到「零内存占用、直接流式存入本地电脑」？</summary>
            <p>桌面端 Chrome / Edge 优先使用 <code>File System Access API</code>（<code>showSaveFilePicker</code>）将 <code>ReadableStream</code> 逐块直接写入磁盘；Safari / Firefox / 移动端自动降级为浏览器原生流式下载，均无 200 MB 内存上限。</p>
          </details>
          <details>
            <summary>为什么必须剔除重定向后的 Authorization 头？</summary>
            <p>GitHub Asset API 返回的 302 目标地址是带有临时签名的 S3 / <code>objects.githubusercontent.com</code> 直链。若继续携带 GitHub <code>Authorization</code> 头会被对象存储返回 <code>400/403</code>，<code>upa</code> 在校验域名白名单后会自动剥离。</p>
          </details>
          <details>
            <summary>生产环境如何自行部署并配置防滥用？</summary>
            <p>点击顶部「一键部署」或克隆仓库运行 <code>pnpm install &amp;&amp; pnpm exec wrangler login &amp;&amp; pnpm run deploy</code>，并在 Cloudflare WAF 中配置单 IP 每分钟 60 次请求的 Rate Limiting 规则。</p>
          </details>
        </div>
      </div>
    </section>
  </main>

  ${renderFooter()}

  <script>
    (() => {
      const tabs = [...document.querySelectorAll('[role="tab"]')];
      const panels = [...document.querySelectorAll('[role="tabpanel"]')];
      tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
          const targetId = tab.getAttribute('aria-controls');
          tabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
          panels.forEach((p) => p.classList.toggle('is-active', p.id === targetId));
        });
      });

      document.querySelectorAll('[data-copy-target]').forEach((btn) => {
        const label = btn.textContent || '复制代码';
        btn.addEventListener('click', async () => {
          const id = btn.getAttribute('data-copy-target');
          const el = id ? document.getElementById(id) : null;
          if (!el) return;
          try {
            await navigator.clipboard.writeText(el.textContent || '');
            btn.textContent = '已复制 ✓';
            setTimeout(() => { btn.textContent = label; }, 1600);
          } catch {}
        });
      });
    })();
  </script>
</body>
</html>`;
}
