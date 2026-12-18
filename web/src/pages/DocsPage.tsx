import { Accordion } from '@base-ui/react/accordion';
import { Button } from '@base-ui/react/button';
import { Separator } from '@base-ui/react/separator';
import { Tabs } from '@base-ui/react/tabs';
import { useState } from 'react';
import { Layout, SITE_ORIGIN } from '../components/Layout';
import { useScrollReveal } from '../hooks/useReveal';

const DISPLAY_HOST = SITE_ORIGIN.replace(/^https?:\/\//, '');

const DOC_TABS = [
  {
    value: 'curl',
    label: 'curl 公开 / 私有',
    title: '使用 curl 按 Tag + 文件名拉取（免查 Asset ID，支持断点续传）',
    note: '支持 latest、含斜杠的 Tag、-C - 断点续传与 -I 元数据探测。',
    code: `# 1. 公开仓库最新 Release（直连 github.com，不消耗 API 限额）
curl -fL -o SHA256SUMS \\
  "${SITE_ORIGIN}/r/AaronConlon/upy/latest/SHA256SUMS"

# 2. 私有仓库指定 Tag（PAT 仅通过 Authorization Header 传递）
curl -fL -H "Authorization: Bearer ghp_your_fine_grained_pat" \\
  -o app-linux-amd64.tar.gz \\
  "${SITE_ORIGIN}/r/owner/repo/v1.0.0/app-linux-amd64.tar.gz"

# 3. 支持含 "/" 的 Git Tag 与大文件断点续传 (-C -)
curl -fL -C - -H "Authorization: Bearer ghp_your_pat" \\
  -o cli-linux.tar.gz \\
  "${SITE_ORIGIN}/r/owner/repo/cli/v1.2.0/cli-linux.tar.gz"

# 4. HEAD 请求探测文件大小（私有仓库同样返回 200 与 Content-Length）
curl -fsI -H "Authorization: Bearer ghp_your_pat" \\
  "${SITE_ORIGIN}/r/owner/repo/latest/app-linux-amd64.tar.gz"`,
  },
  {
    value: 'upy',
    label: 'upy 集成配置',
    title: '在 upy v0.8.11+ 中配置全局代理加速与自更新加速',
    note: '支持填写纯域名自动补全 https://，也可用环境变量 UPY_PROXY_URL 临时覆盖。',
    code: `# ~/.upy/config.yaml
github:
  token: github_pat_your_readonly_token
  proxy_enabled: true
  proxy_url: ${DISPLAY_HOST}

update:
  check: true
  proxy_enabled: true

# 或使用环境变量临时覆盖：
UPY_PROXY_URL=${SITE_ORIGIN} upy release latest`,
  },
  {
    value: 'api',
    label: 'GitHub API 兼容',
    title: 'GitHub Release API 兼容路由（现有 SDK / 脚本替换 apiBase 即可）',
    note: '仅放行 /repos/{owner}/{repo}/releases... 路径。',
    code: `# 查询 Release 列表
curl -fsS -H "Authorization: Bearer ghp_your_pat" \\
  "${SITE_ORIGIN}/repos/AaronConlon/upy/releases?per_page=10&page=1"

# 下载私有 Asset 二进制流（自动拦截 302 并剥离 Authorization）
curl -fL \\
  -H "Authorization: Bearer ghp_your_pat" \\
  -H "Accept: application/octet-stream" \\
  -o bundle.zip \\
  "${SITE_ORIGIN}/repos/owner/repo/releases/assets/12345678"`,
  },
  {
    value: 'asset',
    label: 'Asset 单跳 / wget',
    title: '按 Asset ID 单跳下载与 wget 透传示例',
    note: '减少一次元数据查询，适合 CI/CD 场景。',
    code: `curl -fL -H "Authorization: Bearer ghp_your_pat" \\
  -o app.tar.gz \\
  "${SITE_ORIGIN}/asset/owner/repo/12345678"

wget -c -O SHA256SUMS \\
  "${SITE_ORIGIN}/https://github.com/AaronConlon/upy/releases/latest/download/SHA256SUMS"`,
  },
  {
    value: 'ci',
    label: 'Dockerfile / CI',
    title: 'Dockerfile BuildKit Secret 安全拉取私有 Release',
    note: '构建完成的镜像层中不留存任何 PAT。',
    code: `# syntax=docker/dockerfile:1
FROM alpine:3.21
RUN apk add --no-cache curl ca-certificates
RUN --mount=type=secret,id=gh_pat \\
    curl -fsSL \\
      -H "Authorization: Bearer $(cat /run/secrets/gh_pat)" \\
      -o /usr/local/bin/app \\
      "${SITE_ORIGIN}/r/owner/private-repo/v1.0.0/app-linux-amd64" \\
    && chmod +x /usr/local/bin/app`,
  },
] as const;

const FAQ_ITEMS = [
  {
    id: 'zero-mem',
    q: '网页端如何做到「零内存占用、直接流式存入本地电脑」？',
    a: '桌面端 Chrome / Edge 优先使用 File System Access API（showSaveFilePicker）将 ReadableStream 逐块直接写入磁盘；Safari / Firefox / 移动端自动降级为浏览器原生流式下载，均不占用网页内存且无大小上限。',
  },
  {
    id: 'strip-auth',
    q: '为什么必须剔除重定向后的 Authorization 头？',
    a: 'GitHub Asset API 返回的 302 目标地址是带有临时签名的 S3 / objects.githubusercontent.com 直链。若继续携带 GitHub Authorization 头会被对象存储返回 400/403，upa 在校验域名白名单后会自动剥离。',
  },
  {
    id: 'self-host',
    q: '生产环境如何自行部署并配置防滥用？',
    a: '点击顶部「一键部署」或克隆仓库运行 pnpm install && pnpm exec wrangler login && pnpm run deploy，并在 Cloudflare WAF 中配置单 IP 每分钟 60 次请求的 Rate Limiting 规则。',
  },
] as const;

export function DocsPage() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  useScrollReveal();

  const copyCode = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <Layout active="docs">
      <div className="doc-hero">
        <div className="container">
          <div className="breadcrumb">
            <a href="/">首页</a> / 技术原理与文档
          </div>
          <h1>upa 技术原理、API 与安全部署文档</h1>
          <p className="doc-lead">
            完整说明无状态零留痕边缘代理的请求链路、安全边界、公开/私有 CLI 与 <code>upy</code> 集成示例以及自托管建议。
          </p>
        </div>
      </div>
      <Separator className="bui-separator" />

      <section id="architecture" data-reveal="">
        <div className="container">
          <div className="section-kicker">Architecture</div>
          <h2>四阶段边缘流式透传架构</h2>
          <p className="section-desc">
            所有请求在单次 Cloudflare Worker 内存生命周期内完成流式转发，无持久化存储、无日志留痕。
          </p>

          <div className="pipeline">
            <div className="pipe-step">
              <div className="pipe-num">STEP 01</div>
              <div className="pipe-name">客户端发起请求</div>
              <p className="pipe-desc">浏览器零内存直写，或 CLI 通过 Authorization Header 传入只读 PAT</p>
            </div>
            <div className="pipe-step">
              <div className="pipe-num">STEP 02</div>
              <div className="pipe-name">边缘安全校验</div>
              <p className="pipe-desc">拦截 Query 传参泄露，校验路径白名单与合法 Authorization 格式</p>
            </div>
            <div className="pipe-step">
              <div className="pipe-num">STEP 03</div>
              <div className="pipe-name">拦截 302 剥离鉴权</div>
              <p className="pipe-desc">逐跳校验 S3/GitHub 域名白名单防 SSRF，向签名链接发起请求前剥离 Auth 头</p>
            </div>
            <div className="pipe-step">
              <div className="pipe-num">STEP 04</div>
              <div className="pipe-name">零落盘流式返回</div>
              <p className="pipe-desc">透传 Content-Length 与 Range，私有响应强制 Cache-Control: private, no-store</p>
            </div>
          </div>

          <div className="bento-2">
            <article className="bento-card">
              <span className="bento-idx">01 · ZERO-MEMORY</span>
              <h3>零存储与零内存流式落盘</h3>
              <p>
                服务端不绑定 KV / D1 / R2；桌面端浏览器优先使用 <code>File System Access API</code> 边读边写磁盘，Safari / 移动端降级为原生流式下载，均无大小上限。
              </p>
            </article>
            <article className="bento-card">
              <span className="bento-idx">02 · ZERO-LOGGING</span>
              <h3>Header 鉴权与零留痕</h3>
              <p>
                禁止 URL Query 传参（拦截 <code>token</code>/<code>pat</code> 等）；<code>wrangler.jsonc</code> 关闭持久化调用日志，私有响应附加 <code>Cache-Control: private, no-store</code>。
              </p>
            </article>
            <article className="bento-card">
              <span className="bento-idx">03 · RATE-LIMIT SAFE</span>
              <h3>公开免 API 配额 &amp; 私有 HEAD 兼容</h3>
              <p>
                未携带 Token 的 <code>/r/...</code> 直连 <code>github.com</code> 绕过 60 次/小时匿名限流；私有 <code>HEAD</code> 请求直接走 Metadata API，避免 S3 预签名返回 <code>403</code>。
              </p>
            </article>
            <article className="bento-card">
              <span className="bento-idx">04 · SSRF GUARD</span>
              <h3>严格白名单与含斜杠 Tag 支持</h3>
              <p>
                手动跟踪最多 3 跳重定向并校验 <code>https:</code> 与 GitHub 官方存储域；自动清洗 RFC 5987 文件名并支持 <code>cli/v1.2.0</code> 类含 <code>/</code> 的 Git Tag。
              </p>
            </article>
          </div>
        </div>
      </section>

      <section id="examples" data-reveal="">
        <div className="container">
          <div className="section-kicker">Examples</div>
          <h2>CLI、upy 与 CI/CD 接入示例</h2>
          <p className="section-desc">按场景切换标签，一键复制即可在终端或服务器中运行。</p>

          <Tabs.Root defaultValue="curl" className="docs-shell">
            <Tabs.List className="bui-tabs-list" aria-label="集成文档示例切换">
              {DOC_TABS.map((t) => (
                <Tabs.Tab key={t.value} value={t.value} className="bui-tab">
                  {t.label}
                </Tabs.Tab>
              ))}
              <Tabs.Indicator className="bui-tab-indicator" />
            </Tabs.List>

            {DOC_TABS.map((t) => (
              <Tabs.Panel key={t.value} value={t.value} className="bui-tab-panel">
                <div className="doc-panel-head">
                  <div>
                    <div className="doc-panel-title">{t.title}</div>
                    <p className="doc-panel-note">{t.note}</p>
                  </div>
                  <Button
                    type="button"
                    className="btn-copy-light"
                    onClick={() => copyCode(t.value, t.code)}
                  >
                    {copiedId === t.value ? '已复制 ✓' : '复制代码'}
                  </Button>
                </div>
                <pre className="code-box">{t.code}</pre>
              </Tabs.Panel>
            ))}
          </Tabs.Root>
        </div>
      </section>

      <section id="endpoints" data-reveal="">
        <div className="container">
          <div className="section-kicker">API Reference</div>
          <h2>完整端点规格速查表</h2>
          <p className="section-desc">
            所有下载端点仅允许 <code>GET</code> 与 <code>HEAD</code> 方法，禁止 Query 传入敏感凭证。
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>方法</th>
                  <th>路径模式</th>
                  <th>说明</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><span className="method-pill">GET / HEAD</span></td>
                  <td><code>/r/{'{owner}'}/{'{repo}'}/{'{tag}'}/{'{filename}'}</code></td>
                  <td>推荐端点。无 Token 直连 <code>github.com</code>（不占 API 配额）；带 Token 走 API 鉴权透传，支持 <code>latest</code> 与含 <code>/</code> 的 Tag。</td>
                </tr>
                <tr>
                  <td><span className="method-pill">GET / HEAD</span></td>
                  <td><code>/asset/{'{owner}'}/{'{repo}'}/{'{asset_id}'}</code></td>
                  <td>按 Asset ID 单跳下载（<code>HEAD</code> 自动走 JSON 元数据避免 S3 403）。</td>
                </tr>
                <tr>
                  <td><span className="method-pill">GET / HEAD</span></td>
                  <td><code>/repos/{'{owner}'}/{'{repo}'}/releases[/*]</code></td>
                  <td>GitHub Release API 兼容层，供 <code>upy</code> 及第三方 SDK 直接替换 <code>apiBase</code>。</td>
                </tr>
                <tr>
                  <td><span className="method-pill">GET / HEAD</span></td>
                  <td><code>/https://github.com/{'{owner}'}/{'{repo}'}/...</code></td>
                  <td>公开仓库前缀透传（仅放行 <code>/releases/download/</code>、<code>/releases/latest/download/</code>、<code>/archive/</code>），自动附带 <code>Content-Disposition: attachment</code>。</td>
                </tr>
                <tr>
                  <td><span className="method-pill">GET / HEAD</span></td>
                  <td><code>/healthz</code></td>
                  <td>服务探活接口，返回 <code>{'{"status":"ok"}'}</code>。</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="faq" data-reveal="">
        <div className="container">
          <div className="section-kicker">FAQ</div>
          <h2>技术常见问题</h2>
          <Accordion.Root className="bui-accordion" defaultValue={['zero-mem']}>
            {FAQ_ITEMS.map((item) => (
              <Accordion.Item key={item.id} value={item.id} className="bui-acc-item">
                <Accordion.Header className="bui-acc-header">
                  <Accordion.Trigger className="bui-acc-trigger">
                    <span>{item.q}</span>
                    <span className="bui-acc-plus" aria-hidden="true">+</span>
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Panel className="bui-acc-panel">
                  <p style={{ margin: 0 }}>{item.a}</p>
                </Accordion.Panel>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </div>
      </section>
    </Layout>
  );
}
