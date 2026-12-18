import { useState } from 'react';
import { DownloaderCard } from '../components/DownloaderCard';
import { EdgeNetworkGraphic } from '../components/EdgeNetworkGraphic';
import { Layout, SITE_ORIGIN, UPY_REPO_URL } from '../components/Layout';
import { useScrollReveal } from '../hooks/useReveal';

export function HomePage() {
  const [isStreaming, setIsStreaming] = useState(false);
  useScrollReveal();

  const displayHost = SITE_ORIGIN.replace(/^https?:\/\//, '');

  return (
    <Layout active="home">
      <section className="hero" id="downloader">
        <div className="container">
          <h1>
            解决 VPS 拉取 GitHub Release 慢与断流，
            <span className="shimmer-text">边缘极速直达</span>
          </h1>
          <p className="lead">
            专为服务器部署与 <code>upy</code> 打造的边缘加速代理，彻底告别私有仓库繁琐鉴权；绝不记录你的 PAT 与下载记录，也支持浏览器直接流式下载。
          </p>

          <DownloaderCard onStreamingChange={setIsStreaming} />
          <EdgeNetworkGraphic isStreaming={isStreaming} />
        </div>
      </section>

      <section id="compare" data-reveal="">
        <div className="container">
          <div className="section-head">
            <h2>直观对比：VPS 拉取不再龟速断流</h2>
            <p className="section-desc">
              无需在服务器上折腾复杂代理，也无需手写多步脚本查私有仓库 Asset ID，一条链接即可稳态拉取。
            </p>
          </div>

          <div className="compare-grid">
            <article className="compare-card">
              <div className="compare-top">
                <h3 className="compare-title">VPS 直连 GitHub</h3>
                <span className="compare-tag">直连源站</span>
              </div>

              <svg
                viewBox="0 0 420 64"
                width="100%"
                height="64"
                fill="none"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect x="2" y="12" width="96" height="40" rx="10" fill="#FFFFFF" />
                <text x="50" y="37" textAnchor="middle" fill="#111827" fontSize="13" fontWeight="600" fontFamily="var(--sans)">
                  VPS / 终端
                </text>
                <path d="M104 32 H314" stroke="#DC2626" strokeWidth="2.2" strokeDasharray="6 6" />
                <text x="210" y="24" textAnchor="middle" fill="#B91C1C" fontSize="12" fontWeight="600" fontFamily="var(--sans)">
                  跨洋拥堵
                </text>
                <rect x="322" y="12" width="96" height="40" rx="10" fill="#FFFFFF" />
                <text x="370" y="37" textAnchor="middle" fill="#111827" fontSize="13" fontWeight="600" fontFamily="var(--sans)">
                  GitHub
                </text>
              </svg>

              <div className="speed-row">
                <div className="speed-meta">
                  <span>部分地区 VPS 直连</span>
                  <span style={{ color: '#B91C1C' }}>波动大 · 易断流</span>
                </div>
                <div className="speed-bar">
                  <div className="speed-fill-slow" />
                </div>
              </div>

              <ul className="compare-points">
                <li>
                  <span className="icon-bad" aria-hidden="true">✕</span>
                  部分地区 VPS 拉取发布包跌至几十 KB/s，部署动辄超时中断
                </li>
                <li>
                  <span className="icon-bad" aria-hidden="true">✕</span>
                  私有仓库下载极繁琐：先查 Release、再拿 Asset ID、还要拦截 302 剥离鉴权
                </li>
                <li>
                  <span className="icon-bad" aria-hidden="true">✕</span>
                  第三方公共加速站不稳定，更不敢把私有仓库 PAT 交给不透明服务
                </li>
              </ul>
            </article>

            <article className="compare-card is-upa">
              <div className="compare-top">
                <h3 className="compare-title">通过 upa 边缘加速</h3>
                <span className="compare-tag">Cloudflare 接力</span>
              </div>

              <svg
                viewBox="0 0 420 64"
                width="100%"
                height="64"
                fill="none"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect x="2" y="12" width="88" height="40" rx="10" fill="#FFFFFF" />
                <text x="46" y="37" textAnchor="middle" fill="#111827" fontSize="13" fontWeight="600" fontFamily="var(--sans)">
                  VPS / 终端
                </text>
                <path d="M94 32 H152" stroke="#D95300" strokeWidth="2.8" />
                <rect x="156" y="10" width="108" height="44" rx="12" fill="#D95300" />
                <text x="210" y="37" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700" fontFamily="var(--sans)">
                  upa 边缘节点
                </text>
                <path d="M268 32 H326" stroke="#D95300" strokeWidth="2.8" />
                <rect x="330" y="12" width="88" height="40" rx="10" fill="#FFFFFF" />
                <text x="374" y="37" textAnchor="middle" fill="#111827" fontSize="13" fontWeight="600" fontFamily="var(--sans)">
                  GitHub
                </text>
              </svg>

              <div className="speed-row">
                <div className="speed-meta">
                  <span>就近边缘接力</span>
                  <span style={{ color: '#C2410C' }}>稳态高速 · 支持断点续传</span>
                </div>
                <div className="speed-bar">
                  <div className="speed-fill-fast" />
                </div>
              </div>

              <ul className="compare-points">
                <li>
                  <span className="icon-good" aria-hidden="true">✓</span>
                  VPS 与 <code>upy</code> 一行配置全面提速，自动就近接入全球边缘节点
                </li>
                <li>
                  <span className="icon-good" aria-hidden="true">✓</span>
                  私有仓库按 Tag + 文件名直接拉取，自动处理 302 跳转与 S3 鉴权剥离
                </li>
                <li>
                  <span className="icon-good" aria-hidden="true">✓</span>
                  绝不记录你的 PAT 与任何下载记录，代码全开源，1 分钟即可自部署
                </li>
              </ul>
            </article>
          </div>
        </div>
      </section>

      <section id="highlights">
        <div className="container">
          <div className="feature-grid">
            <article className="feature-card" data-reveal="">
              <div className="feature-icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#C2410C" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="4 17 10 11 4 5" />
                  <line x1="12" y1="19" x2="20" y2="19" />
                </svg>
              </div>
              <h3>专为 VPS 与 upy 提速</h3>
              <p>
                解决部分地区服务器拉取 GitHub 发布包慢与断流问题，与 <code>upy</code> 协作只需一行配置即可加速全量部署。
              </p>
            </article>

            <article className="feature-card" data-reveal="" data-reveal-delay="1">
              <div className="feature-icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#C2410C" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>
              <h3>私有仓库极简拉取，绝不留痕</h3>
              <p>
                省去查 Asset ID 与处理 S3 跳转的繁琐步骤；PAT 仅在单次请求内存中临时透传，绝不记录你的 PAT 与下载记录。
              </p>
            </article>

            <article className="feature-card" data-reveal="" data-reveal-delay="2">
              <div className="feature-icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#C2410C" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3v12" />
                  <path d="m7 10 5 5 5-5" />
                  <path d="M5 20h14" />
                </svg>
              </div>
              <h3>兼顾本地浏览器流式直下</h3>
              <p>
                临时在电脑上拉取公开 Release 时无需开终端，粘贴链接即可流式直写本地硬盘，不占网页内存。
              </p>
            </article>
          </div>
        </div>
      </section>

      <section data-reveal="">
        <div className="container">
          <div className="docs-banner">
            <div>
              <h2>需要私有仓库下载、API 兼容或自部署？</h2>
              <p>
                完整的技术原理、安全白名单、<code>curl</code> / <code>upy</code> / <code>Dockerfile</code> 实战示例与一键部署指南都已整理在独立文档页。
              </p>
              <div className="banner-actions">
                <a className="btn-link-cf" href="/docs">
                  查看技术原理与完整文档 →
                </a>
                <a
                  className="btn-link-light"
                  href={UPY_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  配合 upy 自动部署
                </a>
              </div>
            </div>

            <pre className="mini-code">
              <span className="tok-c"># 一行命令高速拉取最新 Release</span>
              {'\n'}
              <span className="tok-k">curl</span> -fL -o SHA256SUMS \{'\n'}
              {'  '}
              <span className="tok-s">{`"${SITE_ORIGIN}/r/AaronConlon/upy/latest/SHA256SUMS"`}</span>
              {'\n\n'}
              <span className="tok-c"># 或在 ~/.upy/config.yaml 中开启加速</span>
              {'\n'}
              <span className="tok-k">github:</span>
              {'\n'}
              {'  '}proxy_enabled: <span className="tok-k">true</span>
              {'\n'}
              {'  '}proxy_url: <span className="tok-s">{displayHost}</span>
            </pre>
          </div>
        </div>
      </section>
    </Layout>
  );
}
