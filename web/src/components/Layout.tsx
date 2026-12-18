import { Separator } from '@base-ui/react/separator';
import { Tooltip } from '@base-ui/react/tooltip';
import type { ReactNode } from 'react';

export const SITE_ORIGIN = 'https://upa.i5lin.top';
export const REPO_URL = 'https://github.com/AaronConlon/upa';
export const UPY_REPO_URL = 'https://github.com/AaronConlon/upy';
export const DEPLOY_URL = `https://deploy.workers.cloudflare.com/?url=${REPO_URL}`;

export function Layout({
  active,
  children,
}: {
  active: 'home' | 'docs';
  children: ReactNode;
}) {
  return (
    <Tooltip.Provider delay={200}>
      <a className="skip-link" href="#main-content">
        跳至主要内容
      </a>

      <header>
        <div className="container nav-bar">
          <a className="brand" href="/">
            <img src="/favicon.svg" alt="upa 图标" width={30} height={30} />
            <span>upa</span>
            <span className="brand-tag">Cloudflare Edge</span>
          </a>
          <nav aria-label="主导航">
            <a
              className="nav-hide-sm"
              href="/"
              aria-current={active === 'home' ? 'page' : undefined}
            >
              首页
            </a>
            <a
              href="/docs"
              aria-current={active === 'docs' ? 'page' : undefined}
            >
              技术文档
            </a>
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            <a
              className="nav-cta"
              href={DEPLOY_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              一键部署
            </a>
          </nav>
        </div>
      </header>

      <main id="main-content">{children}</main>

      <Separator className="bui-separator" />
      <footer>
        <div className="container footer-inner">
          <div>
            <strong>upa</strong> · 基于 Cloudflare 全球边缘网络 · MIT License
          </div>
          <div className="footer-links">
            <a href="/docs">技术原理与文档</a>
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
              GitHub 源码
            </a>
            <a href={DEPLOY_URL} target="_blank" rel="noopener noreferrer">
              一键部署到 Cloudflare
            </a>
            <a href="/healthz">服务状态</a>
          </div>
        </div>
      </footer>
    </Tooltip.Provider>
  );
}
