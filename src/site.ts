const SITE_ORIGIN = 'https://upa.i5lin.top';
const REPO_URL = 'https://github.com/AaronConlon/upa';
const UPY_REPO_URL = 'https://github.com/AaronConlon/upy';
const DEPLOY_URL = `https://deploy.workers.cloudflare.com/?url=${REPO_URL}`;

export const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <defs>
    <linearGradient id="upaBg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFA447"/>
      <stop offset="52%" stop-color="#F38020"/>
      <stop offset="100%" stop-color="#D44F00"/>
    </linearGradient>
    <linearGradient id="upaRibbon" x1="16" y1="16" x2="48" y2="48" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#FFE6CC"/>
    </linearGradient>
  </defs>
  <rect width="64" height="64" rx="16" fill="url(#upaBg)"/>
  <rect x="2" y="2" width="60" height="60" rx="14" stroke="#FFFFFF" stroke-opacity="0.28" stroke-width="1.5"/>
  <path d="M16 25.5C16 19.7 20.7 15 26.5 15H39" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M20 26L32 38L44 26" stroke="url(#upaRibbon)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M20 38L32 49L44 38" stroke="#FFFFFF" stroke-opacity="0.72" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="46.5" cy="17.5" r="4.5" fill="#FFFFFF"/>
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
  name: 'upa — Cloudflare 边缘节点 GitHub Release 加速下载',
  alternateName: 'upa',
  url: `${SITE_ORIGIN}/`,
  description:
    '基于 Cloudflare 全球 330+ 边缘节点构建的 GitHub Release 极速下载服务，支持零内存流式直存本地电脑，免装软件、零存储、零记录。',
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
            text: '桌面端 Chrome / Edge 优先使用 File System Access API 边读边写入硬盘；Safari / Firefox / 移动端自动降级为浏览器原生流式下载，均不占用网页内存。',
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
    --cf-orange-deep: #B84200;
    --cf-orange-btn: #D95300;
    --cf-orange-btn-hover: #B84200;
    --cf-orange-soft: #FFF3E6;
    --cf-orange-border: #FBD0A8;

    --surface: rgba(255, 255, 255, 0.88);
    --surface-solid: #FFFFFF;
    --surface-warm: #FFF7EF;
    --ink: #1C1917;
    --ink-secondary: #57534E;
    --ink-muted: #68625C;
    --border: #EDE4DA;
    --border-strong: #DECFC0;

    --emerald: #047857;
    --emerald-bg: #ECFDF5;
    --emerald-border: #A7F3D0;
    --danger: #B91C1C;
    --danger-bg: #FEF2F2;
    --danger-border: #FECACA;

    --radius-lg: 16px;
    --radius-md: 12px;
    --radius-sm: 10px;
    --radius-pill: 999px;
    --mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Monaco, Consolas, monospace;
    --sans: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  }

  /* Scroll-reveal entrance animation (progressive enhancement, never hides content without JS) */
  html.has-reveal [data-reveal] {
    opacity: 0;
    transform: translateY(22px);
    transition: opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1), transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
    will-change: opacity, transform;
  }
  html.has-reveal [data-reveal].is-revealed {
    opacity: 1;
    transform: translateY(0);
    will-change: auto;
  }
  html.has-reveal [data-reveal-delay="1"] { transition-delay: 80ms; }
  html.has-reveal [data-reveal-delay="2"] { transition-delay: 160ms; }

  @media (prefers-reduced-motion: reduce) {
    html.has-reveal [data-reveal] {
      opacity: 1 !important;
      transform: none !important;
      transition: none !important;
    }
    .shimmer-text {
      animation: none !important;
      background-position: 50% 0 !important;
    }
  }

  *, *::before, *::after { box-sizing: border-box; }
  html { scroll-behavior: smooth; -webkit-font-smoothing: antialiased; }

  body {
    margin: 0;
    font-family: var(--sans);
    font-size: 16px;
    line-height: 1.65;
    color: var(--ink);
    background-color: #FFFBF7;
    background-image:
      radial-gradient(ellipse 85% 520px at 50% -120px, rgba(243, 128, 32, 0.22), transparent 70%),
      radial-gradient(ellipse 55% 420px at 88% 18%, rgba(255, 176, 103, 0.2), transparent 68%),
      radial-gradient(ellipse 50% 420px at 12% 35%, rgba(254, 215, 170, 0.22), transparent 70%),
      linear-gradient(180deg, #FFF5EA 0%, #FFFBF7 38%, #FFFFFF 100%);
    background-attachment: fixed;
  }

  .skip-link {
    position: absolute;
    left: -9999px;
    top: 0;
    background: var(--cf-orange-btn);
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
    background: rgba(255, 250, 244, 0.82);
    backdrop-filter: blur(14px);
    border-bottom: 1px solid rgba(237, 228, 218, 0.85);
  }

  .nav-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 66px;
    gap: 12px;
  }

  .brand {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    text-decoration: none;
    color: var(--ink);
    font-weight: 800;
    font-size: 20px;
    letter-spacing: -0.03em;
  }

  .brand-tag {
    font-family: var(--mono);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.03em;
    color: var(--cf-orange-deep);
    background: var(--cf-orange-soft);
    border: 1px solid var(--cf-orange-border);
    padding: 2px 9px;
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

  nav a:hover, nav a:focus-visible, nav a[aria-current="page"] {
    color: var(--ink);
    background: rgba(243, 128, 32, 0.1);
    outline: none;
  }

  nav a.nav-cta {
    margin-left: 6px;
    background: var(--cf-orange-btn);
    color: #FFFFFF;
    font-weight: 700;
    padding: 8px 15px;
    box-shadow: 0 4px 12px -4px rgba(217, 83, 0, 0.45);
  }
  nav a.nav-cta:hover { background: var(--cf-orange-btn-hover); color: #FFFFFF; }

  code {
    font-family: var(--mono);
    font-size: 0.88em;
    background: var(--surface-warm);
    color: var(--cf-orange-deep);
    padding: 2px 6px;
    border-radius: 5px;
    border: 1px solid rgba(251, 208, 168, 0.55);
  }

  footer {
    margin-top: 36px;
    border-top: 1px solid var(--border);
    background: rgba(255, 255, 255, 0.82);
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

  .footer-links { display: flex; gap: 18px; flex-wrap: wrap; }
  .footer-links a { color: var(--ink-secondary); text-decoration: none; padding: 4px 0; }
  .footer-links a:hover { color: var(--cf-orange-deep); text-decoration: underline; }

  @media (max-width: 640px) {
    .container { padding: 0 16px; }
    .nav-bar { min-height: 58px; gap: 8px; }
    .brand { font-size: 18px; gap: 8px; flex-shrink: 0; }
    .brand img { width: 26px; height: 26px; }
    .brand-tag { display: none; }
    nav { gap: 2px; flex-wrap: nowrap; }
    nav a { font-size: 13px; padding: 6px 8px; white-space: nowrap; }
    nav a.nav-hide-sm { display: none; }
    nav a.nav-cta { margin-left: 4px; padding: 7px 11px; font-size: 13px; }
    footer { padding: 24px 0; font-size: 13px; }
    .footer-inner { flex-direction: column; align-items: flex-start; gap: 12px; }
    .footer-links { gap: 10px 16px; }
  }
`;

function renderHeader(active: 'home' | 'docs'): string {
  return `<header>
    <div class="container nav-bar">
      <a class="brand" href="/">
        <img src="/favicon.svg" alt="upa 图标" width="30" height="30">
        <span>upa</span>
        <span class="brand-tag">Cloudflare Edge</span>
      </a>
      <nav aria-label="主导航">
        <a class="nav-hide-sm" href="/"${active === 'home' ? ' aria-current="page"' : ''}>首页</a>
        <a href="/docs"${active === 'docs' ? ' aria-current="page"' : ''}>技术文档</a>
        <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a class="nav-cta" href="${DEPLOY_URL}" target="_blank" rel="noopener noreferrer">一键部署</a>
      </nav>
    </div>
  </header>`;
}

function renderFooter(): string {
  return `<footer>
    <div class="container footer-inner">
      <div><strong>upa</strong> · 基于 Cloudflare 全球边缘网络 · MIT License</div>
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
  <title>upa — Cloudflare 边缘节点 GitHub Release 极速下载</title>
  <meta name="description" content="依托 Cloudflare 全球 330+ 边缘节点，粘贴 GitHub 公开 Release 链接即可就近接入高速下载，直接流式保存到本地电脑，免装软件、零存储、零记录。">
  <meta name="keywords" content="Cloudflare 边缘节点, GitHub Release 加速下载, GitHub 代理, upa, upy">
  <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
  <meta name="theme-color" content="#F38020">
  <link rel="canonical" href="${canonicalUrl}">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="upa">
  <meta property="og:locale" content="zh_CN">
  <meta property="og:url" content="${canonicalUrl}">
  <meta property="og:title" content="upa — Cloudflare 边缘节点 GitHub Release 极速下载">
  <meta property="og:description" content="依托 Cloudflare 全球 330+ 边缘节点就近接力，粘贴链接即刻流式保存到本地电脑。">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="upa — Cloudflare 边缘节点 GitHub Release 极速下载">
  <meta name="twitter:description" content="依托 Cloudflare 全球 330+ 边缘节点就近接力，粘贴链接即刻流式保存到本地电脑。">
  <script type="application/ld+json">${HOME_STRUCTURED_DATA}</script>
  <style>
    ${SHARED_CSS}

    /* Hero */
    .hero {
      padding: 52px 0 28px;
      text-align: center;
    }

    .eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      font-weight: 700;
      color: var(--cf-orange-deep);
      background: rgba(255, 255, 255, 0.85);
      border: 1px solid var(--cf-orange-border);
      padding: 6px 14px;
      border-radius: 999px;
      margin-bottom: 18px;
      box-shadow: 0 4px 16px -6px rgba(243, 128, 32, 0.25);
    }

    .pulse-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--cf-orange);
      box-shadow: 0 0 0 4px rgba(243, 128, 32, 0.22);
    }

    h1 {
      margin: 0 auto 14px;
      max-width: 820px;
      font-size: clamp(32px, 5.2vw, 54px);
      line-height: 1.12;
      letter-spacing: -0.035em;
      font-weight: 800;
    }

    .hl {
      --speed: 2.8s;
      --angle: 110deg;
      --shine-width: 2.2ch;
      --start-position: 78%;
      --end-position: 22%;
      color: transparent;
      background-image: linear-gradient(
        var(--angle),
        #C44700 calc(50% - var(--shine-width)),
        #FFC285 50%,
        #C44700 calc(50% + var(--shine-width))
      );
      background-size: 400% 100%;
      background-position: var(--start-position) 0;
      background-clip: text;
      -webkit-background-clip: text;
      animation: upa-shimmer var(--speed) ease-in-out infinite both;
    }

    @keyframes upa-shimmer {
      0% { background-position: var(--start-position) 0; }
      72%, 100% { background-position: var(--end-position) 0; }
    }

    .lead {
      margin: 0 auto 28px;
      max-width: 620px;
      font-size: 17px;
      color: var(--ink-secondary);
    }

    /* Light Frosted Download Card (NO dark/black block) */
    .download-card {
      text-align: left;
      background: rgba(255, 255, 255, 0.92);
      backdrop-filter: blur(16px);
      border: 1.5px solid var(--cf-orange-border);
      border-radius: var(--radius-lg);
      padding: 24px 26px;
      box-shadow:
        0 20px 50px -24px rgba(243, 128, 32, 0.26),
        0 4px 14px -4px rgba(28, 25, 23, 0.05);
    }

    .card-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 12px;
    }

    .field-label {
      font-size: 14px;
      font-weight: 700;
      color: var(--ink);
    }

    .mode-pill {
      font-family: var(--mono);
      font-size: 12px;
      font-weight: 600;
      color: var(--cf-orange-deep);
      background: var(--cf-orange-soft);
      border: 1px solid var(--cf-orange-border);
      padding: 4px 10px;
      border-radius: 999px;
    }

    .input-row {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    .url-input {
      flex: 1 1 360px;
      min-height: 54px;
      padding: 12px 16px;
      font-family: var(--mono);
      font-size: 14px;
      color: var(--ink);
      background: #FFFBF7;
      border: 1.5px solid var(--border-strong);
      border-radius: var(--radius-sm);
      transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
    }
    .url-input::placeholder { color: #9A928A; }
    .url-input:focus {
      outline: none;
      background: #FFFFFF;
      border-color: var(--cf-orange);
      box-shadow: 0 0 0 4px rgba(243, 128, 32, 0.18);
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 54px;
      padding: 0 26px;
      font-family: var(--sans);
      font-size: 15px;
      font-weight: 700;
      border-radius: var(--radius-sm);
      border: 1px solid transparent;
      cursor: pointer;
      transition: all 0.15s ease;
      white-space: nowrap;
    }
    .btn:active { transform: translateY(1px); }
    .btn:disabled { opacity: 0.55; cursor: not-allowed; }

    /* WCAG AA+: #FFFFFF on #D95300 = 4.65:1+ */
    .btn-cf {
      background: linear-gradient(135deg, #E55E00 0%, #D95300 100%);
      color: #FFFFFF;
      box-shadow: 0 8px 20px -8px rgba(217, 83, 0, 0.55);
    }
    .btn-cf:hover:not(:disabled) {
      background: linear-gradient(135deg, #D95300 0%, #B84200 100%);
    }

    .btn-soft {
      min-height: 38px;
      padding: 0 13px;
      font-size: 13px;
      font-weight: 600;
      color: var(--ink-secondary);
      background: #FFF8F1;
      border-color: var(--border);
      border-radius: var(--radius-sm);
    }
    .btn-soft:hover:not(:disabled) {
      color: var(--cf-orange-deep);
      border-color: var(--cf-orange-border);
      background: var(--cf-orange-soft);
    }

    .btn-cancel {
      min-height: 36px;
      padding: 0 12px;
      font-size: 13px;
      font-weight: 600;
      color: var(--danger);
      background: var(--danger-bg);
      border-color: var(--danger-border);
      border-radius: var(--radius-sm);
    }

    .card-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 14px;
    }

    .chip-group { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .chip-label { font-size: 13px; color: var(--ink-muted); }

    /* Status Panel */
    .status-panel {
      margin-top: 16px;
      padding: 16px;
      border-radius: 12px;
      background: #FFF9F3;
      border: 1px solid var(--cf-orange-border);
      display: none;
    }
    .status-panel.is-visible { display: block; }
    .status-panel.is-error { background: var(--danger-bg); border-color: var(--danger-border); }
    .status-panel.is-success { background: var(--emerald-bg); border-color: var(--emerald-border); }

    .status-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 10px;
    }
    .status-title { font-size: 14px; font-weight: 700; color: var(--ink); word-break: break-all; }
    .status-panel.is-error .status-title { color: var(--danger); }
    .status-panel.is-success .status-title { color: var(--emerald); }

    .progress-track {
      width: 100%;
      height: 8px;
      border-radius: 999px;
      background: rgba(243, 128, 32, 0.16);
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
    .status-panel.is-success .progress-fill { background: var(--emerald); }
    .telemetry { font-family: var(--mono); font-size: 12px; color: var(--ink-secondary); }

    /* Big Panoramic Cloudflare Edge Network Graphic */
    .edge-hero-visual {
      margin-top: 26px;
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.94) 0%, rgba(255, 245, 234, 0.92) 55%, rgba(255, 237, 217, 0.88) 100%);
      border: 1px solid var(--cf-orange-border);
      border-radius: var(--radius-lg);
      padding: 26px 26px 22px;
      box-shadow: 0 24px 56px -28px rgba(243, 128, 32, 0.24);
      text-align: left;
    }

    .edge-visual-top {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 14px;
      margin-bottom: 16px;
    }

    .edge-visual-title {
      margin: 0 0 4px;
      font-size: 20px;
      font-weight: 800;
      letter-spacing: -0.02em;
    }

    .edge-visual-sub {
      margin: 0;
      font-size: 14px;
      color: var(--ink-secondary);
    }

    .edge-stats {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    .stat-chip {
      background: #FFFFFF;
      border: 1px solid var(--cf-orange-border);
      border-radius: 12px;
      padding: 8px 14px;
      text-align: left;
    }

    .stat-num {
      display: block;
      font-family: var(--mono);
      font-size: 16px;
      font-weight: 800;
      color: var(--cf-orange-deep);
      line-height: 1.2;
    }

    .stat-lbl {
      font-size: 12px;
      color: var(--ink-muted);
    }

    .edge-map-frame {
      background: linear-gradient(180deg, #FFFFFF 0%, #FFF9F2 100%);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: 10px;
      overflow: hidden;
    }

    .edge-svg-mobile { display: none; }
    .edge-svg-desktop { display: block; }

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

    /* Before / After Comparison (Light & Luminous) */
    .compare-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px;
    }

    .compare-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .compare-card.is-upa {
      border: 2px solid var(--cf-orange);
      background: linear-gradient(180deg, #FFF9F2 0%, #FFFFFF 55%);
      box-shadow: 0 18px 42px -24px rgba(243, 128, 32, 0.32);
    }

    .compare-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .compare-title { margin: 0; font-size: 18px; font-weight: 800; }

    .pill-muted {
      font-family: var(--mono);
      font-size: 12px;
      font-weight: 600;
      color: var(--ink-muted);
      background: #F4EFEA;
      padding: 3px 10px;
      border-radius: 999px;
    }

    .pill-orange {
      font-family: var(--mono);
      font-size: 12px;
      font-weight: 700;
      color: #FFFFFF;
      background: var(--cf-orange-btn);
      padding: 3px 10px;
      border-radius: 999px;
    }

    .diagram-box {
      background: #FAF6F2;
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 14px 12px;
    }

    .compare-card.is-upa .diagram-box {
      background: linear-gradient(135deg, #FFF3E5 0%, #FFE4C7 100%);
      border-color: var(--cf-orange-border);
    }

    .speed-row { display: grid; gap: 8px; }
    .speed-meta { display: flex; justify-content: space-between; font-size: 13px; font-weight: 600; }
    .speed-bar { height: 10px; border-radius: 999px; background: #F1E9E0; overflow: hidden; }
    .speed-fill-slow { width: 14%; height: 100%; background: #DC2626; border-radius: 999px; }
    .speed-fill-fast { width: 95%; height: 100%; background: linear-gradient(90deg, #D95300 0%, #F38020 55%, #FFAA5B 100%); border-radius: 999px; }

    .compare-points {
      margin: 0;
      padding: 0;
      list-style: none;
      display: grid;
      gap: 10px;
      font-size: 14px;
      color: var(--ink-secondary);
    }
    .compare-points li { display: flex; align-items: flex-start; gap: 8px; line-height: 1.55; }
    .icon-bad { color: #B91C1C; font-weight: 800; flex-shrink: 0; line-height: 1.55; }
    .icon-good { color: var(--cf-orange-deep); font-weight: 800; flex-shrink: 0; line-height: 1.55; }

    /* 3 Product Cards */
    .feature-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 18px;
    }

    .feature-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 24px;
      box-shadow: 0 8px 24px -18px rgba(28, 25, 23, 0.14);
    }

    .feature-icon {
      width: 46px;
      height: 46px;
      border-radius: var(--radius-md);
      background: linear-gradient(135deg, #FFF2E4 0%, #FFE1C2 100%);
      border: 1px solid var(--cf-orange-border);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 14px;
    }

    .feature-card h3 { margin: 0 0 8px; font-size: 17px; font-weight: 700; }
    .feature-card p { margin: 0; font-size: 14px; color: var(--ink-secondary); }

    /* Light Gradient Docs Banner (NO dark/black block) */
    .docs-banner {
      background: linear-gradient(135deg, #FFF4E8 0%, #FFE8CE 55%, #FFF9F2 100%);
      border: 1.5px solid var(--cf-orange-border);
      border-radius: var(--radius-lg);
      padding: 30px;
      display: grid;
      grid-template-columns: 1.1fr 1fr;
      gap: 24px;
      align-items: center;
      box-shadow: 0 18px 40px -26px rgba(243, 128, 32, 0.3);
    }

    .docs-banner h2 {
      color: var(--ink);
      font-size: 24px;
      margin: 0 0 10px;
    }

    .docs-banner p {
      margin: 0 0 18px;
      color: var(--ink-secondary);
      font-size: 15px;
    }

    .banner-actions { display: flex; gap: 10px; flex-wrap: wrap; }

    .btn-link-cf {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 44px;
      padding: 0 20px;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 700;
      text-decoration: none;
      background: var(--cf-orange-btn);
      color: #FFFFFF;
      box-shadow: 0 6px 16px -6px rgba(217, 83, 0, 0.5);
    }
    .btn-link-cf:hover { background: var(--cf-orange-btn-hover); }

    .btn-link-light {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 44px;
      padding: 0 18px;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 600;
      text-decoration: none;
      background: #FFFFFF;
      color: var(--ink);
      border: 1px solid var(--cf-orange-border);
    }
    .btn-link-light:hover { background: #FFFBF7; }

    .mini-code {
      margin: 0;
      padding: 18px;
      border-radius: var(--radius-md);
      background: rgba(255, 255, 255, 0.92);
      border: 1px solid var(--cf-orange-border);
      font-family: var(--mono);
      font-size: 13px;
      line-height: 1.65;
      color: var(--ink);
      overflow-x: auto;
    }
    .tok-c { color: #78716C; }
    .tok-k { color: #B84200; font-weight: 700; }
    .tok-s { color: #047857; }

    @media (max-width: 860px) {
      .compare-grid, .feature-grid, .docs-banner { grid-template-columns: 1fr; }
    }

    @media (max-width: 640px) {
      .hero { padding: 28px 0 16px; text-align: left; }
      .eyebrow { font-size: 12px; padding: 5px 12px; margin-bottom: 14px; }
      h1 { font-size: 28px; line-height: 1.22; margin-bottom: 10px; }
      .lead { font-size: 15px; line-height: 1.6; margin-bottom: 20px; }

      .download-card { padding: 18px 16px; border-radius: 16px; }
      .card-top { flex-direction: column; align-items: flex-start; gap: 6px; margin-bottom: 12px; }
      .url-input { min-height: 48px; padding: 10px 13px; font-size: 13px; border-radius: 10px; }
      .btn-cf { width: 100%; min-height: 48px; font-size: 15px; border-radius: 10px; }
      .card-actions { flex-direction: column; align-items: stretch; gap: 10px; margin-top: 12px; }
      .preset-group { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
      .preset-group .btn-soft { min-height: 34px; padding: 0 11px; font-size: 12px; }
      .tool-action-group {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
        width: 100%;
      }
      .tool-action-group .btn-soft {
        width: 100%;
        min-height: 38px;
        padding: 0 6px;
        font-size: 12px;
      }

      .edge-hero-visual { margin-top: 18px; padding: 18px 16px 16px; border-radius: var(--radius-lg); }
      .edge-visual-top { gap: 12px; margin-bottom: 14px; }
      .edge-visual-title { font-size: 18px; line-height: 1.3; }
      .edge-visual-sub { font-size: 13px; line-height: 1.55; }
      .edge-stats {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
        width: 100%;
      }
      .stat-chip { padding: 9px 10px; border-radius: var(--radius-md); text-align: center; }
      .stat-num { font-size: 14px; }
      .stat-lbl { font-size: 11px; }
      .edge-map-frame { padding: 12px 10px; border-radius: var(--radius-md); }
      .edge-svg-desktop { display: none; }
      .edge-svg-mobile { display: block; }

      section { padding: 28px 0; }
      .section-head { text-align: left; margin-bottom: 18px; }
      h2 { font-size: 22px; }
      .section-desc { font-size: 14px; }

      .compare-grid, .feature-grid { gap: 14px; }
      .compare-card, .feature-card { padding: 18px 16px; border-radius: var(--radius-lg); gap: 14px; }
      .compare-title { font-size: 16px; }
      .diagram-box { padding: 10px 8px; }
      .compare-points { font-size: 13.5px; }

      .feature-icon { width: 40px; height: 40px; border-radius: var(--radius-md); margin-bottom: 12px; }
      .feature-card h3 { font-size: 16px; }
      .feature-card p { font-size: 13.5px; }

      .docs-banner { padding: 20px 16px; border-radius: var(--radius-lg); gap: 18px; }
      .docs-banner h2 { font-size: 20px; }
      .docs-banner p { font-size: 14px; margin-bottom: 14px; }
      .banner-actions { display: grid; grid-template-columns: 1fr; gap: 10px; }
      .btn-link-cf, .btn-link-light { width: 100%; min-height: 44px; }
      .mini-code { padding: 14px; font-size: 12px; border-radius: var(--radius-md); }
    }
  </style>
</head>
<body>
  <a class="skip-link" href="#main-content">跳至主要内容</a>
  ${renderHeader('home')}

  <main id="main-content">
    <section class="hero" id="downloader">
      <div class="container">
        <div class="eyebrow"><span class="pulse-dot" aria-hidden="true"></span>Cloudflare 330+ 边缘节点加速 · 零存储零记录</div>
        <h1>借力 Cloudflare 边缘网络，<span class="hl shimmer-text">极速下载</span> GitHub Release</h1>
        <p class="lead">
          粘贴任意公开 Release 链接，请求自动路由至离你最近的 Cloudflare 边缘节点接力传输，直接流式写入本地硬盘，告别龟速与断流。
        </p>

        <div class="download-card">
          <form id="download-form" novalidate>
            <div class="card-top">
              <label class="field-label" for="release-url">粘贴 GitHub 公开 Release 下载地址</label>
              <span class="mode-pill" id="stream-mode-badge">流式直写硬盘 · 零内存占用</span>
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
              <button id="download-btn" class="btn btn-cf" type="submit">边缘加速下载</button>
            </div>

            <div class="card-actions">
              <div class="chip-group preset-group">
                <span class="chip-label">快捷体验：</span>
                <button class="btn btn-soft" type="button" data-preset="https://github.com/AaronConlon/upy/releases/latest/download/SHA256SUMS">upy 校验文件</button>
                <button class="btn btn-soft" type="button" data-preset="AaronConlon/upy/latest/SHA256SUMS">简写格式</button>
              </div>
              <div class="chip-group tool-action-group">
                <button id="native-dl-btn" class="btn btn-soft" type="button">浏览器直下</button>
                <button id="copy-proxy-btn" class="btn btn-soft" type="button">复制链接</button>
                <button id="copy-curl-btn" class="btn btn-soft" type="button">复制命令</button>
              </div>
            </div>
          </form>

          <div id="status-panel" class="status-panel" role="status" aria-live="polite">
            <div class="status-top">
              <span id="status-title" class="status-title">准备就绪</span>
              <button id="cancel-btn" class="btn btn-cancel" type="button" hidden>取消</button>
            </div>
            <div class="progress-track" aria-hidden="true">
              <div id="progress-fill" class="progress-fill"></div>
            </div>
            <div id="telemetry" class="telemetry"></div>
          </div>
        </div>

        <!-- Big Panoramic Cloudflare Global Edge Network Illustration -->
        <figure class="edge-hero-visual" data-reveal aria-label="Cloudflare 全球边缘节点流式加速示意图">
          <div class="edge-visual-top">
            <div>
              <h2 class="edge-visual-title">Cloudflare 全球边缘网络 · 毫秒级就近接力</h2>
              <p class="edge-visual-sub">Anycast 自动分配距你物理距离最近的边缘节点，经高速骨干网直连 GitHub 对象存储，全程流式透传不落盘。</p>
            </div>
            <div class="edge-stats">
              <div class="stat-chip">
                <span class="stat-num">330+</span>
                <span class="stat-lbl">全球边缘节点</span>
              </div>
              <div class="stat-chip">
                <span class="stat-num">0 MB</span>
                <span class="stat-lbl">服务端落盘缓存</span>
              </div>
              <div class="stat-chip">
                <span class="stat-num">Anycast</span>
                <span class="stat-lbl">自动就近路由</span>
              </div>
            </div>
          </div>

          <div class="edge-map-frame">
            <svg class="edge-svg-desktop" viewBox="0 0 980 320" width="100%" role="img" aria-label="全球边缘节点路由全景图：用户设备就近连接 Cloudflare 边缘节点，经高速骨干直连 GitHub 源站" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <radialGradient id="edgeGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stop-color="#F38020" stop-opacity="0.32"/>
                  <stop offset="100%" stop-color="#F38020" stop-opacity="0"/>
                </radialGradient>
                <linearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#F38020"/>
                  <stop offset="50%" stop-color="#FF9A3C"/>
                  <stop offset="100%" stop-color="#D95300"/>
                </linearGradient>
                <linearGradient id="cardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#FF9436"/>
                  <stop offset="100%" stop-color="#D95300"/>
                </linearGradient>
              </defs>

              <!-- Soft Stylized World Dot Silhouette -->
              <g fill="#E7D8C9" opacity="0.65">
                <!-- Americas -->
                <circle cx="150" cy="110" r="3"/><circle cx="168" cy="102" r="3"/><circle cx="186" cy="108" r="3"/><circle cx="204" cy="118" r="3"/>
                <circle cx="156" cy="128" r="3"/><circle cx="174" cy="126" r="3"/><circle cx="192" cy="134" r="3"/><circle cx="210" cy="140" r="3"/>
                <circle cx="172" cy="148" r="3"/><circle cx="190" cy="154" r="3"/><circle cx="208" cy="168" r="3"/><circle cx="222" cy="186" r="3"/>
                <circle cx="236" cy="204" r="3"/><circle cx="250" cy="222" r="3"/><circle cx="240" cy="242" r="3"/><circle cx="228" cy="256" r="3"/>
                <!-- Europe & Africa -->
                <circle cx="430" cy="94" r="3"/><circle cx="448" cy="88" r="3"/><circle cx="468" cy="92" r="3"/><circle cx="486" cy="98" r="3"/>
                <circle cx="438" cy="112" r="3"/><circle cx="458" cy="110" r="3"/><circle cx="478" cy="116" r="3"/><circle cx="496" cy="122" r="3"/>
                <circle cx="452" cy="142" r="3"/><circle cx="472" cy="146" r="3"/><circle cx="492" cy="152" r="3"/><circle cx="466" cy="170" r="3"/>
                <circle cx="486" cy="176" r="3"/><circle cx="478" cy="198" r="3"/><circle cx="494" cy="214" r="3"/><circle cx="484" cy="236" r="3"/>
                <!-- Asia & Oceania -->
                <circle cx="560" cy="96" r="3"/><circle cx="582" cy="92" r="3"/><circle cx="606" cy="96" r="3"/><circle cx="630" cy="100" r="3"/>
                <circle cx="654" cy="104" r="3"/><circle cx="678" cy="110" r="3"/><circle cx="702" cy="116" r="3"/><circle cx="726" cy="122" r="3"/>
                <circle cx="576" cy="118" r="3"/><circle cx="600" cy="120" r="3"/><circle cx="624" cy="124" r="3"/><circle cx="648" cy="128" r="3"/>
                <circle cx="672" cy="134" r="3"/><circle cx="696" cy="140" r="3"/><circle cx="720" cy="144" r="3"/><circle cx="744" cy="142" r="3"/>
                <circle cx="634" cy="150" r="3"/><circle cx="658" cy="156" r="3"/><circle cx="682" cy="164" r="3"/><circle cx="706" cy="172" r="3"/>
                <circle cx="728" cy="186" r="3"/><circle cx="752" cy="216" r="3"/><circle cx="776" cy="224" r="3"/><circle cx="798" cy="232" r="3"/>
                <circle cx="764" cy="240" r="3"/><circle cx="788" cy="248" r="3"/>
              </g>

              <!-- Ambient Edge Glows -->
              <circle cx="490" cy="158" r="118" fill="url(#edgeGlow)"/>
              <circle cx="732" cy="148" r="56" fill="url(#edgeGlow)"/>
              <circle cx="196" cy="146" r="56" fill="url(#edgeGlow)"/>

              <!-- Global Edge Mesh Connections -->
              <g stroke="#F38020" stroke-opacity="0.28" stroke-width="1.5" fill="none" stroke-dasharray="4 5">
                <path d="M490 158 Q 360 72, 196 146"/>
                <path d="M490 158 Q 610 82, 732 148"/>
                <path d="M490 158 Q 585 230, 686 196"/>
                <path d="M490 158 Q 415 225, 316 196"/>
              </g>

              <!-- Primary High-Speed Stream Arcs -->
              <path d="M180 162 Q 335 78, 490 158" stroke="url(#arcGrad)" stroke-width="3.5" fill="none" stroke-linecap="round"/>
              <path d="M490 158 Q 645 78, 800 162" stroke="url(#arcGrad)" stroke-width="3.5" fill="none" stroke-linecap="round"/>

              <!-- Satellite PoP Nodes -->
              <g>
                <circle cx="316" cy="196" r="5" fill="#F38020"/>
                <text x="316" y="216" text-anchor="middle" fill="#68625C" font-size="11" font-family="ui-monospace">Frankfurt</text>

                <circle cx="686" cy="196" r="5" fill="#F38020"/>
                <text x="686" y="216" text-anchor="middle" fill="#68625C" font-size="11" font-family="ui-monospace">Singapore</text>

                <circle cx="732" cy="148" r="5.5" fill="#F38020"/>
                <text x="732" y="134" text-anchor="middle" fill="#68625C" font-size="11" font-family="ui-monospace">Tokyo</text>

                <circle cx="246" cy="126" r="5" fill="#F38020"/>
                <text x="246" y="112" text-anchor="middle" fill="#68625C" font-size="11" font-family="ui-monospace">San Jose</text>
              </g>

              <!-- Left Card: User Device -->
              <g transform="translate(52, 122)">
                <rect width="164" height="80" rx="16" fill="#FFFFFF" stroke="#FBD0A8" stroke-width="1.5"/>
                <circle cx="28" cy="40" r="14" fill="#FFF3E6"/>
                <path d="M22 36h12v7H22zM20 45h16" stroke="#B84200" stroke-width="1.8" stroke-linecap="round" fill="none"/>
                <text x="52" y="36" fill="#1C1917" font-size="14" font-weight="800" font-family="system-ui">你的设备</text>
                <text x="52" y="55" fill="#68625C" font-size="11.5" font-family="system-ui">浏览器 / VPS / upy</text>
              </g>

              <!-- Center Hero Card: Cloudflare Edge Node (upa) -->
              <g transform="translate(384, 108)">
                <rect width="212" height="100" rx="20" fill="url(#cardGrad)"/>
                <rect x="4" y="4" width="204" height="92" rx="16" fill="none" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="1.2"/>
                <text x="106" y="38" text-anchor="middle" fill="#FFFFFF" font-size="12" font-weight="700" font-family="ui-monospace" letter-spacing="0.06em">CLOUDFLARE EDGE</text>
                <text x="106" y="62" text-anchor="middle" fill="#FFFFFF" font-size="18" font-weight="800" font-family="system-ui">upa 就近边缘节点</text>
                <text x="106" y="83" text-anchor="middle" fill="#FFF3E6" font-size="11.5" font-family="system-ui">流式接力 · 零存储 · 自动剥离鉴权</text>
              </g>

              <!-- Right Card: GitHub / S3 Origin -->
              <g transform="translate(764, 122)">
                <rect width="164" height="80" rx="16" fill="#FFFFFF" stroke="#FBD0A8" stroke-width="1.5"/>
                <circle cx="28" cy="40" r="14" fill="#FFF3E6"/>
                <path d="M28 31v18M21 38l7-7 7 7" stroke="#B84200" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
                <text x="52" y="36" fill="#1C1917" font-size="14" font-weight="800" font-family="system-ui">GitHub 源站</text>
                <text x="52" y="55" fill="#68625C" font-size="11.5" font-family="system-ui">Releases &amp; S3 直链</text>
              </g>

              <!-- Route Badges -->
              <g>
                <rect x="242" y="74" width="124" height="26" rx="13" fill="#FFF3E6" stroke="#FBD0A8"/>
                <text x="304" y="91" text-anchor="middle" fill="#B84200" font-size="11.5" font-weight="700" font-family="system-ui">就近接入 · 低延迟</text>

                <rect x="614" y="74" width="124" height="26" rx="13" fill="#FFF3E6" stroke="#FBD0A8"/>
                <text x="676" y="91" text-anchor="middle" fill="#B84200" font-size="11.5" font-weight="700" font-family="system-ui">高速骨干 · 稳态回源</text>
              </g>

              <!-- Bottom Strip Labels -->
              <text x="490" y="294" text-anchor="middle" fill="#68625C" font-size="12" font-family="system-ui">
                数据全程在边缘节点内存中流式转发，无需等待中转下载，首字节到达即开始写入你的硬盘
              </text>
            </svg>

            <!-- Dedicated Crisp Vertical Edge Flow Graphic for Mobile -->
            <svg class="edge-svg-mobile" viewBox="0 0 340 318" width="100%" role="img" aria-label="移动端 Cloudflare 边缘节点接力路由图" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="mCardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#FF9436"/>
                  <stop offset="100%" stop-color="#D95300"/>
                </linearGradient>
                <radialGradient id="mGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stop-color="#F38020" stop-opacity="0.24"/>
                  <stop offset="100%" stop-color="#F38020" stop-opacity="0"/>
                </radialGradient>
              </defs>

              <circle cx="170" cy="158" r="96" fill="url(#mGlow)"/>

              <!-- Vertical Connectors -->
              <line x1="170" y1="68" x2="170" y2="112" stroke="#F38020" stroke-width="3" stroke-linecap="round"/>
              <line x1="170" y1="204" x2="170" y2="248" stroke="#F38020" stroke-width="3" stroke-linecap="round"/>

              <!-- Node 1: User Device -->
              <rect x="28" y="8" width="284" height="60" rx="14" fill="#FFFFFF" stroke="#FBD0A8" stroke-width="1.5"/>
              <circle cx="58" cy="38" r="14" fill="#FFF3E6"/>
              <path d="M52 34h12v7H52zM50 43h16" stroke="#B84200" stroke-width="1.8" stroke-linecap="round" fill="none"/>
              <text x="84" y="34" fill="#1C1917" font-size="14" font-weight="800" font-family="system-ui">你的设备</text>
              <text x="84" y="52" fill="#68625C" font-size="12" font-family="system-ui">浏览器 / 手机 / VPS / upy</text>

              <!-- Pill 1 -->
              <rect x="108" y="77" width="124" height="24" rx="12" fill="#FFF3E6" stroke="#FBD0A8"/>
              <text x="170" y="93" text-anchor="middle" fill="#B84200" font-size="11" font-weight="700" font-family="system-ui">Anycast 就近接入</text>

              <!-- Node 2: Cloudflare Edge Centerpiece -->
              <rect x="18" y="112" width="304" height="92" rx="18" fill="url(#mCardGrad)"/>
              <rect x="22" y="116" width="296" height="84" rx="14" fill="none" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="1.2"/>
              <text x="170" y="138" text-anchor="middle" fill="#FFF3E6" font-size="11" font-weight="700" font-family="ui-monospace" letter-spacing="0.06em">CLOUDFLARE EDGE · 330+ POPS</text>
              <text x="170" y="164" text-anchor="middle" fill="#FFFFFF" font-size="17" font-weight="800" font-family="system-ui">upa 就近边缘节点</text>
              <text x="170" y="186" text-anchor="middle" fill="#FFF3E6" font-size="12" font-family="system-ui">Tokyo · Singapore · Frankfurt · San Jose</text>

              <!-- Pill 2 -->
              <rect x="108" y="213" width="124" height="24" rx="12" fill="#FFF3E6" stroke="#FBD0A8"/>
              <text x="170" y="229" text-anchor="middle" fill="#B84200" font-size="11" font-weight="700" font-family="system-ui">高速骨干 · 流式回源</text>

              <!-- Node 3: GitHub Origin -->
              <rect x="28" y="248" width="284" height="60" rx="14" fill="#FFFFFF" stroke="#FBD0A8" stroke-width="1.5"/>
              <circle cx="58" cy="278" r="14" fill="#FFF3E6"/>
              <path d="M58 269v18M51 276l7-7 7 7" stroke="#B84200" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
              <text x="84" y="274" fill="#1C1917" font-size="14" font-weight="800" font-family="system-ui">GitHub 源站 &amp; S3</text>
              <text x="84" y="292" fill="#68625C" font-size="12" font-family="system-ui">零落盘透传 · 自动剥离鉴权</text>
            </svg>
          </div>
        </figure>
      </div>
    </section>

    <section id="compare" data-reveal>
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
              <svg viewBox="0 0 420 72" width="100%" height="72" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="4" y="16" width="96" height="40" rx="10" fill="#FFFFFF" stroke="#DECFC0"/>
                <text x="52" y="41" text-anchor="middle" fill="#1C1917" font-size="13" font-weight="700" font-family="system-ui">你的电脑</text>
                <path d="M104 36 H314" stroke="#DC2626" stroke-width="2.5" stroke-dasharray="6 6"/>
                <rect x="164" y="22" width="92" height="28" rx="14" fill="#FEF2F2" stroke="#FECACA"/>
                <text x="210" y="40" text-anchor="middle" fill="#B91C1C" font-size="12" font-weight="700" font-family="system-ui">绕路拥堵</text>
                <rect x="320" y="16" width="96" height="40" rx="10" fill="#FFFFFF" stroke="#DECFC0"/>
                <text x="368" y="41" text-anchor="middle" fill="#1C1917" font-size="13" font-weight="700" font-family="system-ui">GitHub</text>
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
              <svg viewBox="0 0 420 72" width="100%" height="72" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="4" y="16" width="88" height="40" rx="10" fill="#FFFFFF" stroke="#FBD0A8"/>
                <text x="48" y="41" text-anchor="middle" fill="#1C1917" font-size="13" font-weight="700" font-family="system-ui">你的电脑</text>
                <path d="M96 36 H152" stroke="#E55E00" stroke-width="3"/>
                <rect x="156" y="12" width="108" height="48" rx="12" fill="#D95300"/>
                <text x="210" y="34" text-anchor="middle" fill="#FFFFFF" font-size="13" font-weight="800" font-family="system-ui">upa 边缘节点</text>
                <text x="210" y="50" text-anchor="middle" fill="#FFF3E6" font-size="11" font-weight="600" font-family="ui-monospace">流式直传</text>
                <path d="M268 36 H324" stroke="#E55E00" stroke-width="3"/>
                <rect x="328" y="16" width="88" height="40" rx="10" fill="#FFFFFF" stroke="#FBD0A8"/>
                <text x="372" y="41" text-anchor="middle" fill="#1C1917" font-size="13" font-weight="700" font-family="system-ui">GitHub</text>
              </svg>
            </div>

            <div class="speed-row">
              <div class="speed-meta">
                <span>就近边缘接力</span>
                <span style="color:#B84200">高速稳定 · 零内存落盘</span>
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
        <div class="section-head" data-reveal>
          <div class="section-kicker">Why upa</div>
          <h2>专注一件事，把下载体验做到极致</h2>
        </div>

        <div class="feature-grid">
          <article class="feature-card" data-reveal>
            <div class="feature-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#B84200" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>
            </div>
            <h3>打开即用，直接存硬盘</h3>
            <p>无需安装任何插件或客户端。桌面端 Chrome / Edge 直接流式写入本地文件，不占内存；Safari 与手机自动走原生下载。</p>
          </article>

          <article class="feature-card" data-reveal data-reveal-delay="1">
            <div class="feature-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#B84200" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            </div>
            <h3>不存文件，不留任何记录</h3>
            <p>纯内存转发不落盘，默认关闭日志记录；私有仓库凭证仅在单次请求中临时透传，用完即焚。</p>
          </article>

          <article class="feature-card" data-reveal data-reveal-delay="2">
            <div class="feature-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#B84200" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>
            </div>
            <h3>终端、VPS 与 upy 无缝配合</h3>
            <p>不仅能在浏览器里下，服务器部署脚本、Dockerfile 与 <code>upy</code> 只需改一行配置，即可给公开与私有 Release 全面提速。</p>
          </article>
        </div>
      </div>
    </section>

    <section data-reveal>
      <div class="container">
        <div class="docs-banner">
          <div>
            <h2>需要私有仓库下载、API 兼容或自部署？</h2>
            <p>
              完整的技术原理、边缘安全白名单、<code>curl</code> / <code>upy</code> / <code>Dockerfile</code> 实战示例与一键部署指南都已整理在独立文档页。
            </p>
            <div class="banner-actions">
              <a class="btn-link-cf" href="/docs">查看技术原理与完整文档 →</a>
              <a class="btn-link-light" href="${UPY_REPO_URL}" target="_blank" rel="noopener noreferrer">配合 upy 自动部署</a>
            </div>
          </div>

          <pre class="mini-code"><span class="tok-c"># 一行命令高速拉取最新 Release</span>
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
        copyText(window.location.origin + parsed.proxyPath, copyProxyBtn, '复制链接');
      });

      copyCurlBtn.addEventListener('click', () => {
        const parsed = parseInputToProxy(input.value || DEMO_URL);
        if (!parsed.ok) { setStatus('error', parsed.error, '', 0); return; }
        const cmd = 'curl -fL -o "' + parsed.filename + '" "' + window.location.origin + parsed.proxyPath + '"';
        copyText(cmd, copyCurlBtn, '复制命令');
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
        setStatus('info', '正在连接 Cloudflare 边缘节点…', parsed.filename, 6);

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

      // Scroll-reveal fade-in for major modules entering viewport
      const revealEls = [...document.querySelectorAll('[data-reveal]')];
      if (revealEls.length > 0 && 'IntersectionObserver' in window) {
        document.documentElement.classList.add('has-reveal');
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-revealed');
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
        );
        revealEls.forEach((el) => observer.observe(el));
      }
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
  <meta name="theme-color" content="#F38020">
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

    .doc-lead { margin: 0; max-width: 700px; font-size: 16px; color: var(--ink-secondary); }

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

    h2 { margin: 0 0 8px; font-size: 24px; font-weight: 800; letter-spacing: -0.02em; }
    .section-desc { margin: 0 0 20px; color: var(--ink-secondary); font-size: 15px; }

    .pipeline {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 1px;
      background: var(--border);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      overflow: hidden;
      margin-bottom: 20px;
    }
    .pipe-step { background: var(--surface-solid); padding: 18px; }
    .pipe-num { font-family: var(--mono); font-size: 11px; font-weight: 700; color: var(--cf-orange-deep); margin-bottom: 4px; }
    .pipe-name { font-size: 14px; font-weight: 700; margin-bottom: 4px; }
    .pipe-desc { font-size: 13px; color: var(--ink-secondary); margin: 0; }

    .bento-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
    .bento-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 22px; }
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

    /* Light Tabbed Docs Shell */
    .docs-shell {
      background: rgba(255, 255, 255, 0.94);
      border: 1.5px solid var(--cf-orange-border);
      border-radius: var(--radius-lg);
      overflow: hidden;
      box-shadow: 0 14px 36px -24px rgba(243, 128, 32, 0.25);
    }
    .tab-bar {
      display: flex;
      gap: 6px;
      overflow-x: auto;
      padding: 12px 16px;
      background: #FFF6EC;
      border-bottom: 1px solid var(--cf-orange-border);
    }
    .tab-btn {
      font-family: var(--mono);
      font-size: 13px;
      font-weight: 600;
      color: var(--ink-secondary);
      background: transparent;
      border: 1px solid transparent;
      border-radius: var(--radius-sm);
      padding: 8px 14px;
      min-height: 38px;
      cursor: pointer;
      white-space: nowrap;
    }
    .tab-btn:hover { background: rgba(243, 128, 32, 0.1); color: var(--ink); }
    .tab-btn[aria-selected="true"] { color: #FFFFFF; background: var(--cf-orange-btn); }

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
    .doc-panel-title { font-size: 15px; font-weight: 700; color: var(--ink); }
    .doc-panel-note { font-size: 13px; color: var(--ink-secondary); margin: 4px 0 0; }

    .btn-copy-light {
      min-height: 36px;
      padding: 0 14px;
      font-size: 13px;
      font-weight: 600;
      color: var(--cf-orange-deep);
      background: var(--cf-orange-soft);
      border: 1px solid var(--cf-orange-border);
      border-radius: var(--radius-sm);
      cursor: pointer;
    }
    .btn-copy-light:hover { background: #FFE6CC; }

    .code-box {
      margin: 0;
      padding: 18px;
      border-radius: var(--radius-md);
      background: #FFFBF7;
      border: 1px solid var(--border);
      overflow-x: auto;
      font-family: var(--mono);
      font-size: 13px;
      line-height: 1.65;
      color: var(--ink);
    }
    .tok-c { color: #78716C; }
    .tok-k { color: #B84200; font-weight: 700; }
    .tok-s { color: #047857; }

    .table-wrap {
      background: var(--surface-solid);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      overflow-x: auto;
    }
    table { width: 100%; border-collapse: collapse; font-size: 14px; text-align: left; }
    th {
      font-family: var(--mono);
      font-size: 12px;
      font-weight: 700;
      color: var(--ink-muted);
      background: #FFF6EC;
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

    .faq-list { display: grid; gap: 10px; }
    details { background: var(--surface-solid); border: 1px solid var(--border); border-radius: 12px; padding: 16px 20px; }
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

    <section id="architecture" data-reveal>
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
            <p>服务端不绑定 KV / D1 / R2；桌面端浏览器优先使用 <code>File System Access API</code> 边读边写磁盘，Safari / 移动端降级为原生流式下载，均无大小上限。</p>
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

    <section id="examples" data-reveal>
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
              <button class="btn-copy-light" type="button" data-copy-target="code-curl">复制代码</button>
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
              <button class="btn-copy-light" type="button" data-copy-target="code-upy">复制代码</button>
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
              <button class="btn-copy-light" type="button" data-copy-target="code-api">复制代码</button>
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
              <button class="btn-copy-light" type="button" data-copy-target="code-asset">复制代码</button>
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
              <button class="btn-copy-light" type="button" data-copy-target="code-ci">复制代码</button>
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

    <section id="endpoints" data-reveal>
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

    <section id="faq" data-reveal>
      <div class="container">
        <div class="section-kicker">FAQ</div>
        <h2>技术常见问题</h2>
        <div class="faq-list">
          <details>
            <summary>网页端如何做到「零内存占用、直接流式存入本地电脑」？</summary>
            <p>桌面端 Chrome / Edge 优先使用 <code>File System Access API</code>（<code>showSaveFilePicker</code>）将 <code>ReadableStream</code> 逐块直接写入磁盘；Safari / Firefox / 移动端自动降级为浏览器原生流式下载，均无大小上限。</p>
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

      const revealEls = [...document.querySelectorAll('[data-reveal]')];
      if (revealEls.length > 0 && 'IntersectionObserver' in window) {
        document.documentElement.classList.add('has-reveal');
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-revealed');
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
        );
        revealEls.forEach((el) => observer.observe(el));
      }
    })();
  </script>
</body>
</html>`;
}
