# upa

轻量级、无状态、零留痕的 GitHub Release 中转代理服务，基于 **Cloudflare Workers** 构建，支持公开与私有仓库 Release 附件及源码归档包的高速流式拉取。

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/AaronConlon/upa)

## 特性

- **纯透传、零存储**：不依赖 KV / D1 / R2，不缓存、不落盘任何文件或凭证。
- **零留痕（Zero-Logging）**：仅通过 `Authorization` 请求头在内存中临时传递 PAT；禁止通过 URL Query 传参；默认关闭 Worker 持久化调用日志；私有响应强制附加 `Cache-Control: private, no-store` 与 `Vary: Authorization`。
- **免查 Asset ID**：通过 `/r/{owner}/{repo}/{tag}/{filename}` 按 Tag + 文件名直接下载私有 Release（支持 `latest` 与含 `/` 的 Tag，如 `cli/v1.0.0`）。
- **免消耗匿名 API 配额**：公开仓库走 `/r/...` 时自动直连 `github.com`，绕过 GitHub 60 次/小时/IP 的未认证 API 限流。
- **严格 SSRF 与白名单防护**：所有上游重定向均手动拦截并校验 `https:` 与 GitHub 官方域名白名单，跳转前自动剥离 `Authorization` 头。
- **完整支持 `Range` 与 `HEAD`**：支持断点续传；私有仓库 `HEAD` 请求直接通过 GitHub Metadata API 返回文件头，避免 S3 预签名拒绝 `HEAD`。

---

## 接口与调用示例

假设自定义域名为 `https://gh.example.com`：

### 1. 按 Tag + 文件名下载（推荐）

```bash
# 私有仓库指定 Tag（PAT 仅在内存中通过 Header 传递）
curl -fL \
  -H "Authorization: Bearer ghp_your_fine_grained_pat" \
  -o app-linux-amd64.tar.gz \
  "https://gh.example.com/r/owner/repo/v1.0.0/app-linux-amd64.tar.gz"

# 私有仓库最新 Release
curl -fL \
  -H "Authorization: Bearer ghp_your_fine_grained_pat" \
  -o app-linux-amd64.tar.gz \
  "https://gh.example.com/r/owner/repo/latest/app-linux-amd64.tar.gz"

# 公开仓库最新 Release（无需 Authorization，不消耗 GitHub API 配额）
curl -fL -o app-linux-amd64.tar.gz \
  "https://gh.example.com/r/owner/repo/latest/app-linux-amd64.tar.gz"
```

### 2. 按 Asset ID 单跳下载

```bash
curl -fL \
  -H "Authorization: Bearer ghp_your_fine_grained_pat" \
  -o app-linux-amd64.tar.gz \
  "https://gh.example.com/asset/owner/repo/12345678"
```

### 3. GitHub Release API 兼容路由（第三方 CLI / SDK 零改动接入）

如果现有工具（如 `upy`、Go/Node 客户端、CI 脚本）原本请求 `https://api.github.com`，只需将 API Base URL 替换为 `https://gh.example.com`，即可直接复用：

- `GET /repos/{owner}/{repo}/releases?per_page=100&page=1`
- `GET /repos/{owner}/{repo}/releases/latest`
- `GET /repos/{owner}/{repo}/releases/tags/{tag}`
- `GET /repos/{owner}/{repo}/releases/assets/{asset_id}`（`Accept: application/octet-stream` 自动拦截 302、剥离 `Authorization` 并流式透传；`Accept: application/vnd.github+json` 返回元数据）

```bash
# 例如将 upy 或自定义脚本的 apiBase 指向 upa：
curl -fsS "https://gh.example.com/repos/AaronConlon/upy/releases/latest"
```

### 4. 公开仓库完整 URL 透传（兼容 `ghfast.top` 前缀风格）

仅放行 `github.com` 下的 `/releases/download/`、`/releases/latest/download/` 与 `/archive/`：

```bash
curl -fL -o app-linux-amd64.tar.gz \
  "https://gh.example.com/https://github.com/owner/repo/releases/download/v1.0.0/app-linux-amd64.tar.gz"
```

### 5. 健康检查

```bash
curl -fsS "https://gh.example.com/healthz"
# {"status":"ok"}
```

---

## 安全建议

1. **最小权限 PAT**：建议使用 GitHub **Fine-grained Personal Access Token**，仅勾选目标私有仓库，且只授予 `Contents: Read-only` 权限。
2. **推荐自行部署**：敏感生产环境建议 Fork 本仓库或点击上方按钮部署到你自己的 Cloudflare 账号。
3. **绑定自定义域名 + 配置 WAF 限流**：生产环境请绑定自定义二级域名（避免直接暴露 `*.workers.dev`），并在 Cloudflare WAF 中添加 Rate Limiting 规则（例如单 IP 每分钟最多 60 次请求，超限返回 `429`）。

---

## 本地开发与部署

需要 Node.js 20+ 与 pnpm：

```bash
pnpm install
pnpm run typecheck
pnpm test
pnpm run dev        # 默认监听 http://127.0.0.1:17664

# 另开终端运行本地端到端真实冒烟测试
pnpm run test:local
```

部署到你的 Cloudflare 账号：

```bash
pnpm exec wrangler login
pnpm run deploy
```

更多架构与设计细节见 [DESIGN.md](./DESIGN.md)。

## License

[MIT](./LICENSE)
