import { Tooltip } from '@base-ui/react/tooltip';

interface EdgeNetworkGraphicProps {
  isStreaming?: boolean;
}

export function EdgeNetworkGraphic({ isStreaming = false }: EdgeNetworkGraphicProps) {
  const dur = isStreaming ? '1.1s' : '2.4s';
  const reqDur = isStreaming ? '1.6s' : '3.2s';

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
            Anycast 自动分配距你物理距离最近的边缘节点，经高速骨干网直连 GitHub 对象存储，全程流式透传不落盘。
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
              <span className="stat-lbl">服务端落盘缓存</span>
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Positioner sideOffset={8}>
                <Tooltip.Popup className="bui-tooltip">
                  无 KV / D1 / R2 存储，数据流只在单次请求内存中实时透传
                </Tooltip.Popup>
              </Tooltip.Positioner>
            </Tooltip.Portal>
          </Tooltip.Root>

          <Tooltip.Root>
            <Tooltip.Trigger render={<div className="stat-chip" tabIndex={0} />}>
              <span className="stat-num">Anycast</span>
              <span className="stat-lbl">自动就近路由</span>
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Positioner sideOffset={8}>
                <Tooltip.Popup className="bui-tooltip">
                  无需手动选区，Cloudflare Anycast 自动优选最快回源路径
                </Tooltip.Popup>
              </Tooltip.Positioner>
            </Tooltip.Portal>
          </Tooltip.Root>
        </div>
      </div>

      <div className="edge-map-frame">
        {/* Desktop Panoramic Animated Edge Network SVG */}
        <svg
          className="edge-svg-desktop"
          viewBox="0 0 980 320"
          width="100%"
          role="img"
          aria-label="全球边缘节点模拟实时流式传输动画图"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="edgeGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F38020" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#F38020" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="pktGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
              <stop offset="45%" stopColor="#FF9436" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#F38020" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F38020" />
              <stop offset="50%" stopColor="#FF9A3C" />
              <stop offset="100%" stopColor="#D95300" />
            </linearGradient>
            <linearGradient id="cardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF9436" />
              <stop offset="100%" stopColor="#D95300" />
            </linearGradient>
          </defs>

          {/* Soft World Dot Silhouette */}
          <g fill="#E7D8C9" opacity="0.65">
            <circle cx="150" cy="110" r="3" /><circle cx="168" cy="102" r="3" /><circle cx="186" cy="108" r="3" /><circle cx="204" cy="118" r="3" />
            <circle cx="156" cy="128" r="3" /><circle cx="174" cy="126" r="3" /><circle cx="192" cy="134" r="3" /><circle cx="210" cy="140" r="3" />
            <circle cx="172" cy="148" r="3" /><circle cx="190" cy="154" r="3" /><circle cx="208" cy="168" r="3" /><circle cx="222" cy="186" r="3" />
            <circle cx="236" cy="204" r="3" /><circle cx="250" cy="222" r="3" /><circle cx="240" cy="242" r="3" /><circle cx="228" cy="256" r="3" />
            <circle cx="430" cy="94" r="3" /><circle cx="448" cy="88" r="3" /><circle cx="468" cy="92" r="3" /><circle cx="486" cy="98" r="3" />
            <circle cx="438" cy="112" r="3" /><circle cx="458" cy="110" r="3" /><circle cx="478" cy="116" r="3" /><circle cx="496" cy="122" r="3" />
            <circle cx="452" cy="142" r="3" /><circle cx="472" cy="146" r="3" /><circle cx="492" cy="152" r="3" /><circle cx="466" cy="170" r="3" />
            <circle cx="486" cy="176" r="3" /><circle cx="478" cy="198" r="3" /><circle cx="494" cy="214" r="3" /><circle cx="484" cy="236" r="3" />
            <circle cx="560" cy="96" r="3" /><circle cx="582" cy="92" r="3" /><circle cx="606" cy="96" r="3" /><circle cx="630" cy="100" r="3" />
            <circle cx="654" cy="104" r="3" /><circle cx="678" cy="110" r="3" /><circle cx="702" cy="116" r="3" /><circle cx="726" cy="122" r="3" />
            <circle cx="576" cy="118" r="3" /><circle cx="600" cy="120" r="3" /><circle cx="624" cy="124" r="3" /><circle cx="648" cy="128" r="3" />
            <circle cx="672" cy="134" r="3" /><circle cx="696" cy="140" r="3" /><circle cx="720" cy="144" r="3" /><circle cx="744" cy="142" r="3" />
            <circle cx="634" cy="150" r="3" /><circle cx="658" cy="156" r="3" /><circle cx="682" cy="164" r="3" /><circle cx="706" cy="172" r="3" />
            <circle cx="728" cy="186" r="3" /><circle cx="752" cy="216" r="3" /><circle cx="776" cy="224" r="3" /><circle cx="798" cy="232" r="3" />
            <circle cx="764" cy="240" r="3" /><circle cx="788" cy="248" r="3" />
          </g>

          {/* Ambient Edge Glows + Pulsing Radar Ripples */}
          <circle cx="490" cy="158" r="118" fill="url(#edgeGlow)" />
          <circle cx="490" cy="158" r="76" fill="none" stroke="#F38020" strokeWidth="1.6" className="edge-radar-ring" />
          <circle cx="490" cy="158" r="76" fill="none" stroke="#FF9436" strokeWidth="1.2" className="edge-radar-ring is-delay" />

          {/* Animated Flowing Global Edge Mesh */}
          <g className="edge-mesh-flow" stroke="#F38020" strokeOpacity="0.32" strokeWidth="1.5" fill="none" strokeDasharray="5 7">
            <path d="M490 158 Q 360 72, 246 126" />
            <path d="M490 158 Q 610 82, 732 148" />
            <path d="M490 158 Q 585 230, 686 196" />
            <path d="M490 158 Q 415 225, 316 196" />
          </g>

          {/* Primary High-Speed Stream Arcs */}
          <path d="M216 162 Q 350 78, 490 158" stroke="url(#arcGrad)" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeOpacity="0.32" />
          <path d="M490 158 Q 630 78, 764 162" stroke="url(#arcGrad)" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeOpacity="0.32" />

          {/* Simulated Live Streaming Data Packets (GitHub -> Edge -> User) */}
          <g>
            {[0, 0.8, 1.6].map((offset) => (
              <g key={`dl-right-${offset}`}>
                <circle r="11" fill="url(#pktGlow)">
                  <animateMotion dur={dur} begin={`${offset}s`} repeatCount="indefinite" path="M764 162 Q 630 78, 490 158" />
                </circle>
                <circle r="4" fill="#FFFFFF" stroke="#D95300" strokeWidth="1.8">
                  <animateMotion dur={dur} begin={`${offset}s`} repeatCount="indefinite" path="M764 162 Q 630 78, 490 158" />
                </circle>
              </g>
            ))}
            {[0.25, 1.05, 1.85].map((offset) => (
              <g key={`dl-left-${offset}`}>
                <circle r="11" fill="url(#pktGlow)">
                  <animateMotion dur={dur} begin={`${offset}s`} repeatCount="indefinite" path="M490 158 Q 350 78, 216 162" />
                </circle>
                <circle r="4" fill="#FFFFFF" stroke="#D95300" strokeWidth="1.8">
                  <animateMotion dur={dur} begin={`${offset}s`} repeatCount="indefinite" path="M490 158 Q 350 78, 216 162" />
                </circle>
              </g>
            ))}
            {/* Subtle Request Probe Packet (User -> Edge -> GitHub) */}
            <circle r="3" fill="#B84200" opacity="0.65">
              <animateMotion dur={reqDur} begin="0s" repeatCount="indefinite" path="M216 162 Q 350 78, 490 158 Q 630 78, 764 162" />
            </circle>
          </g>

          {/* Satellite PoP Nodes with Heartbeat Pings */}
          <g>
            <circle cx="316" cy="196" r="5" fill="none" stroke="#F38020" strokeWidth="1.5" className="edge-pop-ping" />
            <circle cx="316" cy="196" r="4.5" fill="#F38020" />
            <text x="316" y="217" textAnchor="middle" fill="#68625C" fontSize="11" fontFamily="ui-monospace">Frankfurt</text>

            <circle cx="686" cy="196" r="5" fill="none" stroke="#F38020" strokeWidth="1.5" className="edge-pop-ping d1" />
            <circle cx="686" cy="196" r="4.5" fill="#F38020" />
            <text x="686" y="217" textAnchor="middle" fill="#68625C" fontSize="11" fontFamily="ui-monospace">Singapore</text>

            <circle cx="732" cy="148" r="5" fill="none" stroke="#F38020" strokeWidth="1.5" className="edge-pop-ping d2" />
            <circle cx="732" cy="148" r="5" fill="#F38020" />
            <text x="732" y="132" textAnchor="middle" fill="#68625C" fontSize="11" fontFamily="ui-monospace">Tokyo</text>

            <circle cx="246" cy="126" r="5" fill="none" stroke="#F38020" strokeWidth="1.5" className="edge-pop-ping d3" />
            <circle cx="246" cy="126" r="4.5" fill="#F38020" />
            <text x="246" y="110" textAnchor="middle" fill="#68625C" fontSize="11" fontFamily="ui-monospace">San Jose</text>
          </g>

          {/* Left Card: User Device */}
          <g transform="translate(52, 122)">
            <rect width="164" height="80" rx="14" fill="#FFFFFF" stroke="#FBD0A8" strokeWidth="1.5" />
            <circle cx="28" cy="40" r="14" fill="#FFF3E6" />
            <path d="M22 36h12v7H22zM20 45h16" stroke="#B84200" strokeWidth="1.8" strokeLinecap="round" fill="none" />
            <text x="52" y="36" fill="#1C1917" fontSize="14" fontWeight="800" fontFamily="system-ui">你的设备</text>
            <text x="52" y="55" fill="#68625C" fontSize="11.5" fontFamily="system-ui">浏览器 / VPS / upy</text>
          </g>

          {/* Center Hero Card: Cloudflare Edge Node */}
          <g transform="translate(384, 108)">
            <rect width="212" height="100" rx="16" fill="url(#cardGrad)" />
            <rect x="4" y="4" width="204" height="92" rx="12" fill="none" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1.2" />
            <text x="106" y="38" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700" fontFamily="ui-monospace" letterSpacing="0.06em">
              CLOUDFLARE EDGE
            </text>
            <text x="106" y="62" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="800" fontFamily="system-ui">
              upa 就近边缘节点
            </text>
            <text x="106" y="83" textAnchor="middle" fill="#FFF3E6" fontSize="11.5" fontFamily="system-ui">
              {isStreaming ? '正在高速流式传输中…' : '流式接力 · 零存储 · 自动剥离鉴权'}
            </text>
          </g>

          {/* Right Card: GitHub Origin */}
          <g transform="translate(764, 122)">
            <rect width="164" height="80" rx="14" fill="#FFFFFF" stroke="#FBD0A8" strokeWidth="1.5" />
            <circle cx="28" cy="40" r="14" fill="#FFF3E6" />
            <path d="M28 31v18M21 38l7-7 7 7" stroke="#B84200" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <text x="52" y="36" fill="#1C1917" fontSize="14" fontWeight="800" fontFamily="system-ui">GitHub 源站</text>
            <text x="52" y="55" fill="#68625C" fontSize="11.5" fontFamily="system-ui">Releases &amp; S3 直链</text>
          </g>

          {/* Route Badges */}
          <g>
            <rect x="242" y="72" width="124" height="26" rx="13" fill="#FFF3E6" stroke="#FBD0A8" />
            <text x="304" y="89" textAnchor="middle" fill="#B84200" fontSize="11.5" fontWeight="700" fontFamily="system-ui">
              就近接入 · 低延迟
            </text>
            <rect x="614" y="72" width="124" height="26" rx="13" fill="#FFF3E6" stroke="#FBD0A8" />
            <text x="676" y="89" textAnchor="middle" fill="#B84200" fontSize="11.5" fontWeight="700" fontFamily="system-ui">
              高速骨干 · 稳态回源
            </text>
          </g>

          <text x="490" y="294" textAnchor="middle" fill="#68625C" fontSize="12" fontFamily="system-ui">
            数据全程在边缘节点内存中流式转发，无需等待中转下载，首字节到达即开始写入你的硬盘
          </text>
        </svg>

        {/* Mobile Vertical Animated Edge Flow SVG */}
        <svg
          className="edge-svg-mobile"
          viewBox="0 0 340 318"
          width="100%"
          role="img"
          aria-label="移动端 Cloudflare 边缘节点实时传输动画图"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="mCardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF9436" />
              <stop offset="100%" stopColor="#D95300" />
            </linearGradient>
            <radialGradient id="mGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F38020" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#F38020" stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle cx="170" cy="158" r="96" fill="url(#mGlow)" />
          <circle cx="170" cy="158" r="56" fill="none" stroke="#F38020" strokeWidth="1.4" className="edge-radar-ring" />

          {/* Vertical Tracks */}
          <line x1="170" y1="68" x2="170" y2="112" stroke="#F38020" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
          <line x1="170" y1="204" x2="170" y2="248" stroke="#F38020" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />

          {/* Animated Vertical Streaming Packets (GitHub -> Edge -> User) */}
          {[0, 0.9].map((offset) => (
            <g key={`m-pkt-${offset}`}>
              <circle r="4.5" fill="#F38020" stroke="#FFFFFF" strokeWidth="1.5">
                <animateMotion dur="1.8s" begin={`${offset}s`} repeatCount="indefinite" path="M170 248 L170 204" />
              </circle>
              <circle r="4.5" fill="#F38020" stroke="#FFFFFF" strokeWidth="1.5">
                <animateMotion dur="1.8s" begin={`${offset + 0.3}s`} repeatCount="indefinite" path="M170 112 L170 68" />
              </circle>
            </g>
          ))}

          {/* Node 1: User Device */}
          <rect x="28" y="8" width="284" height="60" rx="12" fill="#FFFFFF" stroke="#FBD0A8" strokeWidth="1.5" />
          <circle cx="58" cy="38" r="14" fill="#FFF3E6" />
          <path d="M52 34h12v7H52zM50 43h16" stroke="#B84200" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <text x="84" y="34" fill="#1C1917" fontSize="14" fontWeight="800" fontFamily="system-ui">你的设备</text>
          <text x="84" y="52" fill="#68625C" fontSize="12" fontFamily="system-ui">浏览器 / 手机 / VPS / upy</text>

          <rect x="108" y="77" width="124" height="24" rx="12" fill="#FFF3E6" stroke="#FBD0A8" />
          <text x="170" y="93" textAnchor="middle" fill="#B84200" fontSize="11" fontWeight="700" fontFamily="system-ui">Anycast 就近接入</text>

          {/* Node 2: Cloudflare Edge */}
          <rect x="18" y="112" width="304" height="92" rx="16" fill="url(#mCardGrad)" />
          <rect x="22" y="116" width="296" height="84" rx="12" fill="none" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1.2" />
          <text x="170" y="138" textAnchor="middle" fill="#FFF3E6" fontSize="11" fontWeight="700" fontFamily="ui-monospace" letterSpacing="0.06em">
            CLOUDFLARE EDGE · 330+ POPS
          </text>
          <text x="170" y="164" textAnchor="middle" fill="#FFFFFF" fontSize="17" fontWeight="800" fontFamily="system-ui">
            upa 就近边缘节点
          </text>
          <text x="170" y="186" textAnchor="middle" fill="#FFF3E6" fontSize="12" fontFamily="system-ui">
            Tokyo · Singapore · Frankfurt · San Jose
          </text>

          <rect x="108" y="213" width="124" height="24" rx="12" fill="#FFF3E6" stroke="#FBD0A8" />
          <text x="170" y="229" textAnchor="middle" fill="#B84200" fontSize="11" fontWeight="700" fontFamily="system-ui">高速骨干 · 流式回源</text>

          {/* Node 3: GitHub Origin */}
          <rect x="28" y="248" width="284" height="60" rx="12" fill="#FFFFFF" stroke="#FBD0A8" strokeWidth="1.5" />
          <circle cx="58" cy="278" r="14" fill="#FFF3E6" />
          <path d="M58 269v18M51 276l7-7 7 7" stroke="#B84200" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <text x="84" y="274" fill="#1C1917" fontSize="14" fontWeight="800" fontFamily="system-ui">GitHub 源站 &amp; S3</text>
          <text x="84" y="292" fill="#68625C" fontSize="12" fontFamily="system-ui">零落盘透传 · 自动剥离鉴权</text>
        </svg>
      </div>
    </figure>
  );
}
