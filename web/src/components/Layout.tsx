import { Separator } from '@base-ui/react/separator';
import { Tooltip } from '@base-ui/react/tooltip';
import type { ReactNode } from 'react';

export const SITE_ORIGIN = 'https://upa.i5lin.top';
export const REPO_URL = 'https://github.com/AaronConlon/upa';
export const UPY_REPO_URL = 'https://github.com/AaronConlon/upy';
export const AUTHOR_X_URL = 'https://x.com/intent/follow?screen_name=aaronconlondev';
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
            <img src="/logo.png" alt="upa 图标" width={32} height={32} style={{ borderRadius: 8 }} />
            <span>upa</span>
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
            <Tooltip.Root>
              <Tooltip.Trigger
                render={
                  <a
                    className="nav-author"
                    href={AUTHOR_X_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="在 X 上关注开发者 @aaronconlondev"
                  />
                }
              >
                <img
                  src="/author-avatar.jpg"
                  alt="开发者 AaronConlon 头像"
                  width={30}
                  height={30}
                />
              </Tooltip.Trigger>
              <Tooltip.Portal>
                <Tooltip.Positioner sideOffset={8}>
                  <Tooltip.Popup className="bui-tooltip">
                    在 X 上关注作者 @aaronconlondev
                  </Tooltip.Popup>
                </Tooltip.Positioner>
              </Tooltip.Portal>
            </Tooltip.Root>
          </nav>
        </div>
      </header>

      <main id="main-content">{children}</main>

      <Separator className="bui-separator" />
      <footer>
        <div className="container footer-inner">
          <div className="footer-brand">
            <strong>upa</strong> · 由{' '}
            <a
              className="footer-author"
              href={AUTHOR_X_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <img src="/author-avatar.jpg" alt="" width={18} height={18} />
              <span>@aaronconlondev</span>
            </a>{' '}
            打造 · 与{' '}
            <a
              className="footer-partner"
              href={UPY_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              upy
            </a>{' '}
            协作加速部署 · MIT License
          </div>
          <div className="footer-links">
            <a href="/docs">技术原理与文档</a>
            <a href={UPY_REPO_URL} target="_blank" rel="noopener noreferrer">
              upy 协作部署工具
            </a>
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
              GitHub 源码
            </a>
            <a href={DEPLOY_URL} target="_blank" rel="noopener noreferrer">
              一键部署
            </a>
            <a href="/healthz">服务状态</a>
          </div>
        </div>
      </footer>
    </Tooltip.Provider>
  );
}
