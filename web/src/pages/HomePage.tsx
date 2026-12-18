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
          <div className="eyebrow">
            <span className="pulse-dot" aria-hidden="true" />
            Cloudflare 330+ 边缘节点加速 · 零存储零记录
          </div>
          <h1>
            借力 Cloudflare 边缘网络，
            <span className="shimmer-text">极速下载</span> GitHub Release
          </h1>
          <p className="lead">
            粘贴任意公开 Release 链接，请求自动路由至离你最近的 Cloudflare
            边缘节点接力传输，直接流式写入本地硬盘，告别龟速与断流。
          </p>

          <DownloaderCard onStreamingChange={setIsStreaming} />
          <EdgeNetworkGraphic isStreaming={isStreaming} />
        </div>
      </section>

      <section id="compare" data-reveal="">
        <div className="container">
          <div className="section-head">
            <div className="section-kicker">Before &amp; After</div>
            <h2>直观对比：告别跨洋龟速与中断</h2>
            <p className="section-desc">
              不用配置代理软件、不用忍受浏览器下载卡死，打开网页就能把大文件稳稳存到本地。
            </p>
          </div>

          <div className="compare-grid">
            <article className="compare-card">
              <div className="compare-top">
                <h3 className="compare-title">传统直连 GitHub</h3>
                <span className="pill-muted">直连源站</span>
              </div>

              <div className="diagram-box" aria-hidden="true">
                <svg
                  viewBox="0 0 420 72"
                  width="100%"
                  height="72"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect x="4" y="16" width="96" height="40" rx="10" fill="#FFFFFF" stroke="#DECFC0" />
                  <text x="52" y="41" textAnchor="middle" fill="#1C1917" fontSize="13" fontWeight="700" fontFamily="system-ui">
                    你的电脑
                  </text>
                  <path d="M104 36 H314" stroke="#DC2626" strokeWidth="2.5" strokeDasharray="6 6" />
                  <rect x="164" y="22" width="92" height="28" rx="14" fill="#FEF2F2" stroke="#FECACA" />
                  <text x="210" y="40" textAnchor="middle" fill="#B91C1C" fontSize="12" fontWeight="700" fontFamily="system-ui">
                    绕路拥堵
                  </text>
                  <rect x="320" y="16" width="96" height="40" rx="10" fill="#FFFFFF" stroke="#DECFC0" />
                  <text x="368" y="41" textAnchor="middle" fill="#1C1917" fontSize="13" fontWeight="700" fontFamily="system-ui">
                    GitHub
                  </text>
                </svg>
              </div>

              <div className="speed-row">
                <div className="speed-meta">
                  <span>常见直连体验</span>
                  <span style={{ color: '#B91C1C' }}>波动大 · 易失败</span>
                </div>
                <div className="speed-bar">
                  <div className="speed-fill-slow" />
                </div>
              </div>

              <ul className="compare-points">
                <li>
                  <span className="icon-bad" aria-hidden="true">✕</span>
                  下载速度常跌至几十 KB/s，大包动辄超时失败
                </li>
                <li>
                  <span className="icon-bad" aria-hidden="true">✕</span>
                  私有仓库拉取步骤繁琐，需要自己查 Asset ID
                </li>
                <li>
                  <span className="icon-bad" aria-hidden="true">✕</span>
                  公共镜像站不稳定，还担心 Token 安全泄露
                </li>
              </ul>
            </article>

            <article className="compare-card is-upa">
              <div className="compare-top">
                <h3 className="compare-title">使用 upa 边缘加速</h3>
                <span className="pill-orange">Cloudflare 接力</span>
              </div>

              <div className="diagram-box" aria-hidden="true">
                <svg
                  viewBox="0 0 420 72"
                  width="100%"
                  height="72"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect x="4" y="16" width="88" height="40" rx="10" fill="#FFFFFF" stroke="#FBD0A8" />
                  <text x="48" y="41" textAnchor="middle" fill="#1C1917" fontSize="13" fontWeight="700" fontFamily="system-ui">
                    你的电脑
                  </text>
                  <path d="M96 36 H152" stroke="#E55E00" strokeWidth="3" />
                  <rect x="156" y="12" width="108" height="48" rx="12" fill="#D95300" />
                  <text x="210" y="34" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="800" fontFamily="system-ui">
                    upa 边缘节点
                  </text>
                  <text x="210" y="50" textAnchor="middle" fill="#FFF3E6" fontSize="11" fontWeight="600" fontFamily="ui-monospace">
                    流式直传
                  </text>
                  <path d="M268 36 H324" stroke="#E55E00" strokeWidth="3" />
                  <rect x="328" y="16" width="88" height="40" rx="10" fill="#FFFFFF" stroke="#FBD0A8" />
                  <text x="372" y="41" textAnchor="middle" fill="#1C1917" fontSize="13" fontWeight="700" fontFamily="system-ui">
                    GitHub
                  </text>
                </svg>
              </div>

              <div className="speed-row">
                <div className="speed-meta">
                  <span>就近边缘接力</span>
                  <span style={{ color: '#B84200' }}>高速稳定 · 零内存落盘</span>
                </div>
                <div className="speed-bar">
                  <div className="speed-fill-fast" />
                </div>
              </div>

              <ul className="compare-points">
                <li>
                  <span className="icon-good" aria-hidden="true">✓</span>
                  网页粘贴即下，边下边写硬盘，大文件不卡浏览器
                </li>
                <li>
                  <span className="icon-good" aria-hidden="true">✓</span>
                  私有仓库一行命令直达，免查 ID，支持断点续传
                </li>
                <li>
                  <span className="icon-good" aria-hidden="true">✓</span>
                  开源透明不存文件不留日志，随时 1 分钟自部署
                </li>
              </ul>
            </article>
          </div>
        </div>
      </section>

      <section id="highlights">
        <div className="container">
          <div className="section-head" data-reveal="">
            <div className="section-kicker">Why upa</div>
            <h2>专注一件事，把下载体验做到极致</h2>
          </div>

          <div className="feature-grid">
            <article className="feature-card" data-reveal="">
              <div className="feature-icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#B84200" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3v12" />
                  <path d="m7 10 5 5 5-5" />
                  <path d="M5 20h14" />
                </svg>
              </div>
              <h3>打开即用，直接存硬盘</h3>
              <p>
                无需安装任何插件或客户端。桌面端 Chrome / Edge 直接流式写入本地文件，不占内存；Safari 与手机自动走原生下载。
              </p>
            </article>

            <article className="feature-card" data-reveal="" data-reveal-delay="1">
              <div className="feature-icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#B84200" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>
              <h3>不存文件，不留任何记录</h3>
              <p>
                纯内存转发不落盘，默认关闭日志记录；私有仓库凭证仅在单次请求中临时透传，用完即焚。
              </p>
            </article>

            <article className="feature-card" data-reveal="" data-reveal-delay="2">
              <div className="feature-icon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#B84200" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="4 17 10 11 4 5" />
                  <line x1="12" y1="19" x2="20" y2="19" />
                </svg>
              </div>
              <h3>终端、VPS 与 upy 无缝配合</h3>
              <p>
                不仅能在浏览器里下，服务器部署脚本、Dockerfile 与 <code>upy</code> 只需改一行配置，即可给公开与私有 Release 全面提速。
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
                完整的技术原理、边缘安全白名单、<code>curl</code> / <code>upy</code> / <code>Dockerfile</code> 实战示例与一键部署指南都已整理在独立文档页。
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
