# upa — GitHub Release 中转代理服务设计方案（Cloudflare Workers）

## 1. 项目概述与目标

**upa** 是一个基于 **Cloudflare Workers** 构建的轻量级、无状态 GitHub Release 资源中转加速服务，主要解决国内或特定网络环境下 VPS 拉取 GitHub Release（含公开与私有仓库）速度慢的问题。

### 核心设计原则

- **纯透传、零存储**：不引入 KV / D1 / R2 等任何持久化存储，不落盘任何用户文件或凭证。
- **零留痕（Zero-Logging）**：用户通过 HTTP Header 临时传入 GitHub PAT（Personal Access Token），Worker 仅在单次请求的内存生命周期内使用，不写入日志、不拼接在 URL 中；私有响应显式禁止中间缓存。
- **严格白名单**：仅代理 GitHub Release / Archive 相关域名与路径，拒绝作为通用开放代理使用，防止滥用与域名风控。
- **可自部署与透明化**：代码简洁、无重型框架依赖、单元测试完备，支持开发者一键部署到自己的 Cloudflare 账号以建立信任。

---

## 2. 架构与请求流设计

### 2.1 私有仓库（携带 `Authorization` 头）

对于 **Private Release**，GitHub API 不会直接返回文件流，而是返回一个 `302 Found` 重定向到带有临时签名的 AWS S3 / `objects.githubusercontent.com` 直链。因此中转逻辑必须在 Worker 内部完成重定向拦截与流式透传：

```text
客户端 (VPS / curl / wget)
   │  GET /r/{owner}/{repo}/{tag}/{filename}
   │  Header: Authorization: Bearer ghp_xxx
   ▼
Cloudflare Worker (无状态边缘节点)
   ├─ 1. 校验请求方法、禁止 Query 传参、校验 Authorization 格式
   ├─ 2. 携用户的 Authorization 请求 GitHub API 查询 Release 元数据，匹配 filename 获取 asset
   │     └─ 若为 HEAD 请求：直接用 asset 元数据 (size / content_type) 返回 200，避免 S3 预签名拒绝对 HEAD 的请求
   ├─ 3. 携用户的 Authorization + Accept: application/octet-stream 请求 asset 接口 (redirect: 'manual')
   ├─ 4. 拦截 302 响应，提取 Location (带签名的 S3 直链) 并校验协议与 Host 白名单
   ├─ 5. 剔除 Authorization 头，向 Location 发起 GET fetch 获取文件流（透传 Range）
   └─ 6. 透传安全响应头 + Cache-Control: private, no-store，将 response.body 流式返回客户端
```

> **为什么必须剔除 `Authorization` 头？**
> 最终的 `objects.githubusercontent.com` / S3 签名链接已经包含了鉴权信息，若继续携带 GitHub 的 `Authorization` 头，上游存储服务通常会直接返回 `400 Bad Request` 或 `403 Forbidden`。

> **为什么私有 `HEAD` 请求不能直接发给 S3 签名链接？**
> GitHub 为私有 Release Asset 签发的 S3 预签名 URL 仅针对 `GET` 方法签名，直接转发 `HEAD` 会触发 S3 `403 SignatureDoesNotMatch`。因此在 Worker 中通过 GitHub Metadata API 返回 `Content-Length` / `Content-Type` / `Content-Disposition`，既兼容 `curl -I` 等探测场景，又减少了上游请求次数。

### 2.2 公开仓库（未携带 `Authorization` 头）

Cloudflare Workers 出口 IP 为共享节点，GitHub 未认证 REST API 限额仅 **60 次/小时/IP**。若公开下载也走 `api.github.com`，在高并发或共享出口下极易触发 `403 rate limit exceeded`。

因此，当 `/r/{owner}/{repo}/{tag}/{filename}` **未携带 `Authorization` 头**时，直接改写为 GitHub 网页下载直链（不消耗 REST API 配额）：

- `tag === 'latest'` -> `https://github.com/{owner}/{repo}/releases/latest/download/{filename}`
- 指定 tag -> `https://github.com/{owner}/{repo}/releases/download/{tag}/{filename}`

随后通过**手动重定向跟踪（最多 3 跳）+ Host 白名单校验**完成流式透传。

---

## 3. 接口设计

支持三种下载路由及健康检查端点：

### 3.1 公开仓库直连透传

适用于无需鉴权的公开 Release 附件或源码归档包下载：

```http
GET  /https://github.com/{owner}/{repo}/releases/download/{tag}/{filename}
GET  /https://github.com/{owner}/{repo}/releases/latest/download/{filename}
GET  /https://github.com/{owner}/{repo}/archive/{ref}
HEAD /https://github.com/{owner}/{repo}/...
```

- 兼容部分客户端或代理将 `https://` 折叠为 `https:/` 的路径规范化行为。
- 严格校验上游 Host 仅允许 `github.com`，且路径必须匹配 `/releases/download/`、`/releases/latest/download/` 或 `/archive/`。
- 强制剔除 `Authorization` 头，手动跟踪最多 3 跳重定向并逐跳校验白名单（含 `codeload.github.com`），支持 HTTP `Range` 断点续传。

### 3.2 私有/公开仓库按 Tag + 文件名下载（推荐）

无需用户提前调用 GitHub API 查询 `asset_id`，体验最友好：

```http
GET  /r/{owner}/{repo}/{tag}/{filename}
HEAD /r/{owner}/{repo}/{tag}/{filename}
Authorization: Bearer <YOUR_GITHUB_PAT>   # 公开仓库可省略
```

- **支持含 `/` 的 Git Tag**（例如 `cli/v1.2.0`）：由于 GitHub Release Asset 文件名不含 `/`，路由将最后一段锚定为 `{filename}`，中间全部归为 `{tag}`。
- 若 `{tag}` 为 `latest`：
  - 携带 `Authorization` 时请求 `/repos/{owner}/{repo}/releases/latest`；
  - 未携带 `Authorization` 时直连 `https://github.com/{owner}/{repo}/releases/latest/download/{filename}`。

### 3.3 私有/公开仓库按 Asset ID 下载（单跳，更省请求数）

适合 CI/CD 或脚本已提前拿到 `asset_id` 的场景，减少一次元数据查询：

```http
GET  /asset/{owner}/{repo}/{asset_id}
HEAD /asset/{owner}/{repo}/{asset_id}
Authorization: Bearer <YOUR_GITHUB_PAT>   # 公开仓库可省略
```

- `GET` 请求直接调用 `/repos/{owner}/{repo}/releases/assets/{asset_id}`（`Accept: application/octet-stream`，`redirect: 'manual'`）。
- `HEAD` 请求调用同一端点但使用 `Accept: application/vnd.github+json`，用元数据构造 `200 OK` 响应头，避免 S3 签名方法不匹配。

### 3.4 健康检查

```http
GET /healthz
```

返回 `200 OK` 与 `{"status":"ok"}`，用于探活与部署验收。

---

## 4. 核心安全与防滥用策略

| 风险点 | 防护措施 |
| --- | --- |
| PAT 泄露风险 | 禁用 URL Query 传参（拦截 `token`、`pat`、`access_token`、`gh_token`、`auth` 等参数），强制仅从 `Authorization` 请求头读取且仅放行 `Bearer ` / `token ` 前缀；代码层面禁止记录请求头；`wrangler.jsonc` 不开启持久化请求头日志。 |
| 私有内容被误缓存 | 凡携带 `Authorization` 的请求，响应头强制设置 `Cache-Control: private, no-store` 与 `Vary: Authorization`。 |
| 被当成通用代理刷量 | 严格正则校验路径与上游 Host，仅允许 `github.com`、`api.github.com`、`objects.githubusercontent.com`、`release-assets.githubusercontent.com`、`github-releases.githubusercontent.com` 与 `codeload.github.com`。 |
| SSRF / 异常跳转 | 所有重定向均使用 `redirect: 'manual'`，最多跟踪 3 跳，每跳校验协议为 `https:` 且目标 Host 严格命中白名单，并在跳转后始终剥离 `Authorization`。 |
| Header 注入 / 中文文件名乱码 | 清洗文件名中的控制字符（`\r`/`\n`）与引号，输出符合 RFC 5987 的 `Content-Disposition: attachment; filename="..."; filename*=UTF-8''...`。 |
| CC / 脚本刷配额 | 在 Cloudflare WAF 中配置 Rate Limiting（例如单 IP 每分钟最多 60 次请求，超限返回 `429 Too Many Requests`）。 |
| 域名阻断 / 限速 | 生产环境绑定自定义二级域名（如 `gh.example.com`），不直接对外暴露默认的 `*.workers.dev`。 |
| API 协议漂移 | 所有 `api.github.com` 请求显式携带 `X-GitHub-Api-Version: 2022-11-28`。 |

### 用户侧安全建议（写入 README）

- 建议使用 GitHub Fine-grained PAT，仅勾选目标私有仓库，且只授予 `Contents: Read-only` 权限。
- 敏感生产环境建议 Fork 仓库并自行部署到自己的 Cloudflare 账号。

---

## 5. 模块结构设计

```text
upa/
├── src/
│   ├── index.ts                # Worker fetch 入口、路由分发与统一异常处理
│   ├── security.ts             # Query 参数拦截、Authorization 校验、Host 白名单与 URL 校验
│   ├── http.ts                 # 手动安全跳转、Content-Disposition 构造、响应头透传与错误响应
│   └── routes/
│       ├── release.ts          # /r/{owner}/{repo}/{tag}/{filename}
│       ├── asset.ts            # /asset/{owner}/{repo}/{asset_id}
│       └── passthrough.ts      # /https://github.com/... 公开直连透传
├── test/
│   ├── security.test.ts        # 安全校验单元测试
│   ├── http.test.ts            # 响应头与重定向辅助函数单元测试
│   ├── release.test.ts         # /r 路由单元测试（公开/私有、含斜杠 tag、HEAD、Range）
│   ├── asset.test.ts           # /asset 路由单元测试（GET/HEAD、SSRF 拦截）
│   └── worker.test.ts          # 端到端路由分发与公开直连透传测试
├── wrangler.jsonc              # Cloudflare Workers 配置
├── tsconfig.json               # TypeScript 严格模式配置
├── package.json                # 脚本与依赖
├── DESIGN.md                   # 设计方案文档
└── README.md                   # 使用文档、安全建议与部署指南
```

---

## 6. 成本评估（Cloudflare Workers）

Cloudflare Workers 不按流出流量（GB）计费，纯流式透传几乎不消耗 CPU 时间，主要计费维度为请求数：

| 版本 | 月费 | 请求配额 | CPU 时间配额 | 适用阶段 |
| --- | --- | --- | --- | --- |
| Workers Free | $0 | 100,000 次 / 天 | 10 ms / 次 | 个人自用、小众开源工具冷启动 |
| Workers Paid | $5 起 | 10,000,000 次 / 月（超出 ~$0.30/百万次） | 30,000,000 ms / 月 | 对外公开服务、中高频下载分发 |

> **合规提示**：虽然不按流量计费，但 Cloudflare 服务条款对将 Workers 作为纯大文件/网盘/视频 CDN 分发节点存在风控边界。正常规模的开源二进制包分发通常无碍；若单日带宽异常暴增，建议引导重度用户自行部署私有实例。

---

## 7. 客户端调用示例

```bash
# 下载私有仓库指定 Tag 的 Release 附件（PAT 仅在内存中通过 Header 传递）
curl -fL \
  -H "Authorization: Bearer ghp_your_fine_grained_pat" \
  -o app-linux-amd64.tar.gz \
  "https://gh.example.com/r/owner/repo/v1.0.0/app-linux-amd64.tar.gz"

# 下载公开仓库最新 Release 附件（不消耗 GitHub API 限额）
curl -fL -o app-linux-amd64.tar.gz \
  "https://gh.example.com/r/owner/repo/latest/app-linux-amd64.tar.gz"

# 按 Asset ID 单跳下载私有仓库附件
curl -fL \
  -H "Authorization: Bearer ghp_your_fine_grained_pat" \
  -o app-linux-amd64.tar.gz \
  "https://gh.example.com/asset/owner/repo/12345678"

# 公开仓库完整 URL 透传
curl -fL -o app-linux-amd64.tar.gz \
  "https://gh.example.com/https://github.com/owner/repo/releases/download/v1.0.0/app-linux-amd64.tar.gz"
```

---

## 8. 开发计划与渐进提交路线

1. **Commit 1 (`docs`)**：初始化 Git 仓库与公开 GitHub 仓库 `upa`，提交修订后的 `DESIGN.md`。
2. **Commit 2 (`chore`)**：搭建 Cloudflare Workers + TypeScript + Vitest 脚手架（`package.json`、`tsconfig.json`、`wrangler.jsonc`、`.gitignore`、`src/index.ts`）。
3. **Commit 3 (`feat`)**：实现安全守卫与 HTTP 辅助模块（`src/security.ts`、`src/http.ts`）及单元测试。
4. **Commit 4 (`feat`)**：实现 `/r/...` 与 `/asset/...` 核心代理路由（`src/routes/release.ts`、`src/routes/asset.ts`）及单元测试。
5. **Commit 5 (`feat`)**：实现公开直连透传路由（`src/routes/passthrough.ts`）、总路由分发（`src/index.ts`）及端到端测试。
6. **Commit 6 (`docs`)**：补充 `README.md`、MIT `LICENSE` 与 GitHub Actions CI 工作流（类型检查 + 测试）。
7. **后续迭代**：自定义域名 + WAF 限流上线、极简 Web 命令生成页、可选公开资源 `caches.default` 边缘缓存。
