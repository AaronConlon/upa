import { Tooltip } from '@base-ui/react/tooltip';
import { useEffect, useState } from 'react';

interface EdgeNetworkGraphicProps {
  isStreaming?: boolean;
}

interface StatsResponse {
  total?: number;
  windowDays?: number;
  available?: boolean;
}

function formatRelayCount(count: number): string {
  return new Intl.NumberFormat('zh-CN').format(count);
}

export function EdgeNetworkGraphic({ isStreaming = false }: EdgeNetworkGraphicProps) {
  const dur = isStreaming ? '1.1s' : '2.4s';
  const reqDur = isStreaming ? '1.6s' : '3.2s';
  const [relayStats, setRelayStats] = useState<{ total: number; windowDays: number } | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/stats', { headers: { Accept: 'application/json' } })
      .then((res) => (res.ok ? (res.json() as Promise<StatsResponse>) : null))
      .then((data) => {
        if (!active || !data || !data.available) return;
        const total = typeof data.total === 'number' && Number.isFinite(data.total) ? data.total : 0;
        if (total > 0) {
          setRelayStats({
            total,
            windowDays: typeof data.windowDays === 'number' && data.windowDays > 0 ? data.windowDays : 90,
          });
        }
      })
      .catch(() => {
        // Keep static fallback stat chip if /stats is unavailable.
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <figure
      className="edge-hero-visual"
      data-reveal=""
      aria-label="Cloudflare 全球边缘节点流式加速示意图"
    >
      <div className="edge-visual-top">
        <div>
          <h2 className="edge-visual-title">Cloudflare 全球边缘网络 · 毫秒级就近接力</h2>
          <p className="edge-visual-sub">
            自动路由至距你最近的边缘节点，经高速骨干网直连 GitHub 源站，全程流式透传不落盘。
          </p>
        </div>
        <div className="edge-stats">
          <Tooltip.Root>
            <Tooltip.Trigger render={<div className="stat-chip" tabIndex={0} />}>
              <span className="stat-num">330+</span>
              <span className="stat-lbl">全球边缘节点</span>
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Positioner sideOffset={8}>
                <Tooltip.Popup className="bui-tooltip">
                  覆盖全球 120+ 国家与地区，自动匹配距你最近的边缘节点接入
                </Tooltip.Popup>
              </Tooltip.Positioner>
            </Tooltip.Portal>
          </Tooltip.Root>

          <Tooltip.Root>
            <Tooltip.Trigger render={<div className="stat-chip" tabIndex={0} />}>
              <span className="stat-num">0 MB</span>
              <span className="stat-lbl">服务端落盘</span>
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Positioner sideOffset={8}>
                <Tooltip.Popup className="bui-tooltip">
                  无数据库或对象存储，数据流仅在单次请求内存中实时转发
                </Tooltip.Popup>
              </Tooltip.Positioner>
            </Tooltip.Portal>
          </Tooltip.Root>

          <Tooltip.Root>
            <Tooltip.Trigger render={<div className="stat-chip" tabIndex={0} />}>
              <span className="stat-num">
                {relayStats ? formatRelayCount(relayStats.total) : '就近接入'}
              </span>
              <span className="stat-lbl">
                {relayStats ? `近 ${relayStats.windowDays} 天匿名加速` : '自动智能路由'}
              </span>
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Positioner sideOffset={8}>
                <Tooltip.Popup className="bui-tooltip">
                  {relayStats
                    ? '由 Cloudflare Workers Analytics Engine 纯匿名聚合统计，仅记录路由类型与状态码，绝不记录仓库、文件名、IP 或 PAT'
                    : '无需手动选区，Anycast 自动优选最快回源路径'}
                </Tooltip.Popup>
              </Tooltip.Positioner>
            </Tooltip.Portal>
          </Tooltip.Root>
        </div>
      </div>

      {/* Desktop Panoramic Animated Edge Network SVG (directly on flat surface, no extra wrapper frame) */}
      <svg
        className="edge-svg-desktop"
        viewBox="0 0 980 300"
        width="100%"
        role="img"
        aria-label="全球边缘节点模拟实时流式传输动画图"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="edgeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F38020" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#F38020" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="pktGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="45%" stopColor="#FF9436" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#F38020" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F38020" />
            <stop offset="50%" stopColor="#FF9A3C" />
            <stop offset="100%" stopColor="#D95300" />
          </linearGradient>
          <linearGradient id="cardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F38020" />
            <stop offset="100%" stopColor="#D95300" />
          </linearGradient>
        </defs>

        {/* Subtle Neutral World Dot Silhouette */}
        <g fill="#D1D5DB" opacity="0.6">
          <circle cx="150" cy="100" r="2.8" /><circle cx="168" cy="92" r="2.8" /><circle cx="186" cy="98" r="2.8" /><circle cx="204" cy="108" r="2.8" />
          <circle cx="156" cy="118" r="2.8" /><circle cx="174" cy="116" r="2.8" /><circle cx="192" cy="124" r="2.8" /><circle cx="210" cy="130" r="2.8" />
          <circle cx="172" cy="138" r="2.8" /><circle cx="190" cy="144" r="2.8" /><circle cx="208" cy="158" r="2.8" /><circle cx="222" cy="176" r="2.8" />
          <circle cx="236" cy="194" r="2.8" /><circle cx="250" cy="212" r="2.8" /><circle cx="240" cy="232" r="2.8" />
          <circle cx="430" cy="84" r="2.8" /><circle cx="448" cy="78" r="2.8" /><circle cx="468" cy="82" r="2.8" /><circle cx="486" cy="88" r="2.8" />
          <circle cx="438" cy="102" r="2.8" /><circle cx="458" cy="100" r="2.8" /><circle cx="478" cy="106" r="2.8" /><circle cx="496" cy="112" r="2.8" />
          <circle cx="452" cy="132" r="2.8" /><circle cx="472" cy="136" r="2.8" /><circle cx="492" cy="142" r="2.8" /><circle cx="466" cy="160" r="2.8" />
          <circle cx="486" cy="166" r="2.8" /><circle cx="478" cy="188" r="2.8" /><circle cx="494" cy="204" r="2.8" />
          <circle cx="560" cy="86" r="2.8" /><circle cx="582" cy="82" r="2.8" /><circle cx="606" cy="86" r="2.8" /><circle cx="630" cy="90" r="2.8" />
          <circle cx="654" cy="94" r="2.8" /><circle cx="678" cy="100" r="2.8" /><circle cx="702" cy="106" r="2.8" /><circle cx="726" cy="112" r="2.8" />
          <circle cx="576" cy="108" r="2.8" /><circle cx="600" cy="110" r="2.8" /><circle cx="624" cy="114" r="2.8" /><circle cx="648" cy="118" r="2.8" />
          <circle cx="672" cy="124" r="2.8" /><circle cx="696" cy="130" r="2.8" /><circle cx="720" cy="134" r="2.8" /><circle cx="744" cy="132" r="2.8" />
          <circle cx="634" cy="140" r="2.8" /><circle cx="658" cy="146" r="2.8" /><circle cx="682" cy="154" r="2.8" /><circle cx="706" cy="162" r="2.8" />
          <circle cx="728" cy="176" r="2.8" /><circle cx="752" cy="206" r="2.8" /><circle cx="776" cy="214" r="2.8" /><circle cx="798" cy="222" r="2.8" />
        </g>

        {/* Ambient Edge Glows + Radar Ripples */}
        <circle cx="490" cy="148" r="110" fill="url(#edgeGlow)" />
        <circle cx="490" cy="148" r="72" fill="none" stroke="#F38020" strokeWidth="1.5" className="edge-radar-ring" />
        <circle cx="490" cy="148" r="72" fill="none" stroke="#FF9436" strokeWidth="1.1" className="edge-radar-ring is-delay" />

        {/* Flowing Mesh */}
        <g className="edge-mesh-flow" stroke="#F38020" strokeOpacity="0.26" strokeWidth="1.4" fill="none" strokeDasharray="5 7">
          <path d="M490 148 Q 360 64, 246 116" />
          <path d="M490 148 Q 610 74, 732 138" />
          <path d="M490 148 Q 585 218, 686 186" />
          <path d="M490 148 Q 415 214, 316 186" />
        </g>

        {/* Primary Stream Arcs */}
        <path d="M216 152 Q 350 70, 490 148" stroke="url(#arcGrad)" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeOpacity="0.3" />
        <path d="M490 148 Q 630 70, 764 152" stroke="url(#arcGrad)" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeOpacity="0.3" />

        {/* Live Flowing Data Packets */}
        <g>
          {[0, 0.8, 1.6].map((offset) => (
            <g key={`dl-right-${offset}`}>
              <circle r="11" fill="url(#pktGlow)">
                <animateMotion dur={dur} begin={`${offset}s`} repeatCount="indefinite" path="M764 152 Q 630 70, 490 148" />
              </circle>
              <circle r="4" fill="#FFFFFF" stroke="#D95300" strokeWidth="1.8">
                <animateMotion dur={dur} begin={`${offset}s`} repeatCount="indefinite" path="M764 152 Q 630 70, 490 148" />
              </circle>
            </g>
          ))}
          {[0.25, 1.05, 1.85].map((offset) => (
            <g key={`dl-left-${offset}`}>
              <circle r="11" fill="url(#pktGlow)">
                <animateMotion dur={dur} begin={`${offset}s`} repeatCount="indefinite" path="M490 148 Q 350 70, 216 152" />
              </circle>
              <circle r="4" fill="#FFFFFF" stroke="#D95300" strokeWidth="1.8">
                <animateMotion dur={dur} begin={`${offset}s`} repeatCount="indefinite" path="M490 148 Q 350 70, 216 152" />
              </circle>
            </g>
          ))}
          <circle r="3" fill="#C2410C" opacity="0.6">
            <animateMotion dur={reqDur} begin="0s" repeatCount="indefinite" path="M216 152 Q 350 70, 490 148 Q 630 70, 764 152" />
          </circle>
        </g>

        {/* Satellite PoP Nodes */}
        <g>
          <circle cx="316" cy="186" r="4.5" fill="none" stroke="#F38020" strokeWidth="1.4" className="edge-pop-ping" />
          <circle cx="316" cy="186" r="4" fill="#F38020" />
          <text x="316" y="206" textAnchor="middle" fill="#6B7280" fontSize="11" fontFamily="var(--sans)">法兰克福</text>

          <circle cx="686" cy="186" r="4.5" fill="none" stroke="#F38020" strokeWidth="1.4" className="edge-pop-ping d1" />
          <circle cx="686" cy="186" r="4" fill="#F38020" />
          <text x="686" y="206" textAnchor="middle" fill="#6B7280" fontSize="11" fontFamily="var(--sans)">新加坡</text>

          <circle cx="732" cy="138" r="4.5" fill="none" stroke="#F38020" strokeWidth="1.4" className="edge-pop-ping d2" />
          <circle cx="732" cy="138" r="4.5" fill="#F38020" />
          <text x="732" y="122" textAnchor="middle" fill="#6B7280" fontSize="11" fontFamily="var(--sans)">东京</text>

          <circle cx="246" cy="116" r="4.5" fill="none" stroke="#F38020" strokeWidth="1.4" className="edge-pop-ping d3" />
          <circle cx="246" cy="116" r="4" fill="#F38020" />
          <text x="246" y="100" textAnchor="middle" fill="#6B7280" fontSize="11" fontFamily="var(--sans)">圣何塞</text>
        </g>

        {/* Left Node: User Device */}
        <g transform="translate(52, 112)">
          <rect width="164" height="78" rx="14" fill="#FFFFFF" />
          <circle cx="28" cy="39" r="14" fill="#F3F4F6" />
          <path d="M22 35h12v7H22zM20 44h16" stroke="#111827" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <text x="52" y="35" fill="#111827" fontSize="14" fontWeight="700" fontFamily="var(--sans)">VPS / 终端</text>
          <text x="52" y="54" fill="#6B7280" fontSize="11.5" fontFamily="var(--sans)">upy / curl / 浏览器</text>
        </g>

        {/* Center Highlight Node: Cloudflare Edge */}
        <g transform="translate(384, 100)">
          <rect width="212" height="96" rx="16" fill="url(#cardGrad)" />
          <text x="106" y="42" textAnchor="middle" fill="#FFFFFF" fontSize="17" fontWeight="700" fontFamily="var(--sans)">
            upa 边缘节点
          </text>
          <text x="106" y="66" textAnchor="middle" fill="#FFF3E6" fontSize="12" fontFamily="var(--sans)">
            {isStreaming ? '正在高速流式传输中…' : '就近接力 · 零落盘透传'}
          </text>
        </g>

        {/* Right Node: GitHub Origin */}
        <g transform="translate(764, 112)">
          <rect width="164" height="78" rx="14" fill="#FFFFFF" />
          <circle cx="28" cy="39" r="14" fill="#F3F4F6" />
          <path d="M28 30v18M21 37l7-7 7 7" stroke="#111827" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <text x="52" y="35" fill="#111827" fontSize="14" fontWeight="700" fontFamily="var(--sans)">GitHub 源站</text>
          <text x="52" y="54" fill="#6B7280" fontSize="11.5" fontFamily="var(--sans)">Releases &amp; S3 直链</text>
        </g>

        {/* Route Captions */}
        <text x="304" y="82" textAnchor="middle" fill="#C2410C" fontSize="12" fontWeight="600" fontFamily="var(--sans)">
          就近接入 · 低延迟
        </text>
        <text x="676" y="82" textAnchor="middle" fill="#C2410C" fontSize="12" fontWeight="600" fontFamily="var(--sans)">
          高速骨干 · 稳态回源
        </text>

        <text x="490" y="276" textAnchor="middle" fill="#6B7280" fontSize="12" fontFamily="var(--sans)">
          数据全程在边缘节点内存中流式转发，绝不记录 PAT 与下载记录
        </text>
      </svg>

      {/* Mobile Vertical Animated Edge Flow SVG */}
      <svg
        className="edge-svg-mobile"
        viewBox="0 0 340 310"
        width="100%"
        role="img"
        aria-label="移动端 Cloudflare 边缘节点实时传输动画图"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="mCardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F38020" />
            <stop offset="100%" stopColor="#D95300" />
          </linearGradient>
          <radialGradient id="mGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F38020" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#F38020" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="170" cy="154" r="90" fill="url(#mGlow)" />
        <circle cx="170" cy="154" r="52" fill="none" stroke="#F38020" strokeWidth="1.4" className="edge-radar-ring" />

        <line x1="170" y1="68" x2="170" y2="110" stroke="#F38020" strokeOpacity="0.32" strokeWidth="3" strokeLinecap="round" />
        <line x1="170" y1="198" x2="170" y2="240" stroke="#F38020" strokeOpacity="0.32" strokeWidth="3" strokeLinecap="round" />

        {[0, 0.9].map((offset) => (
          <g key={`m-pkt-${offset}`}>
            <circle r="4.5" fill="#F38020" stroke="#FFFFFF" strokeWidth="1.5">
              <animateMotion dur="1.8s" begin={`${offset}s`} repeatCount="indefinite" path="M170 240 L170 198" />
            </circle>
            <circle r="4.5" fill="#F38020" stroke="#FFFFFF" strokeWidth="1.5">
              <animateMotion dur="1.8s" begin={`${offset + 0.3}s`} repeatCount="indefinite" path="M170 110 L170 68" />
            </circle>
          </g>
        ))}

        <rect x="24" y="8" width="292" height="60" rx="12" fill="#FFFFFF" />
        <circle cx="54" cy="38" r="14" fill="#F3F4F6" />
        <path d="M48 34h12v7H48zM46 43h16" stroke="#111827" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        <text x="80" y="34" fill="#111827" fontSize="14" fontWeight="700" fontFamily="var(--sans)">VPS / 终端</text>
        <text x="80" y="52" fill="#6B7280" fontSize="12" fontFamily="var(--sans)">upy / curl / 浏览器</text>

        <text x="170" y="94" textAnchor="middle" fill="#C2410C" fontSize="11.5" fontWeight="600" fontFamily="var(--sans)">就近接入</text>

        <rect x="16" y="110" width="308" height="88" rx="16" fill="url(#mCardGrad)" />
        <text x="170" y="148" textAnchor="middle" fill="#FFFFFF" fontSize="17" fontWeight="700" fontFamily="var(--sans)">
          upa 边缘节点
        </text>
        <text x="170" y="172" textAnchor="middle" fill="#FFF3E6" fontSize="12" fontFamily="var(--sans)">
          东京 · 新加坡 · 法兰克福 · 圣何塞
        </text>

        <text x="170" y="224" textAnchor="middle" fill="#C2410C" fontSize="11.5" fontWeight="600" fontFamily="var(--sans)">高速回源</text>

        <rect x="24" y="240" width="292" height="60" rx="12" fill="#FFFFFF" />
        <circle cx="54" cy="270" r="14" fill="#F3F4F6" />
        <path d="M54 261v18M47 268l7-7 7 7" stroke="#111827" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <text x="80" y="266" fill="#111827" fontSize="14" fontWeight="700" fontFamily="var(--sans)">GitHub 源站 &amp; S3</text>
        <text x="80" y="284" fill="#6B7280" fontSize="12" fontFamily="var(--sans)">零落盘透传 · 自动剥离鉴权</text>
      </svg>
    </figure>
  );
}
