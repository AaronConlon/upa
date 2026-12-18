import { Button } from '@base-ui/react/button';
import { Field } from '@base-ui/react/field';
import { Progress } from '@base-ui/react/progress';
import { Tooltip } from '@base-ui/react/tooltip';
import { useEffect, useRef, useState } from 'react';

const DEMO_URL = 'https://github.com/AaronConlon/upy/releases/latest/download/SHA256SUMS';
const ALLOWED_GH_PATHS = [
  /^\/([^/]+)\/([^/]+)\/releases\/download\/(.+)\/([^/]+)$/,
  /^\/([^/]+)\/([^/]+)\/releases\/latest\/download\/([^/]+)$/,
  /^\/([^/]+)\/([^/]+)\/archive\/(.+)$/,
];

type ParseResult =
  | { ok: true; proxyPath: string; filename: string }
  | { ok: false; error: string };

interface StatusState {
  visible: boolean;
  kind: 'info' | 'success' | 'error';
  title: string;
  metrics: string;
  percent: number;
}

interface FileSystemWritable {
  write(chunk: Uint8Array): Promise<void>;
  close(): Promise<void>;
  abort(): Promise<void>;
}

interface FileSystemFileHandle {
  createWritable(): Promise<FileSystemWritable>;
}

declare global {
  interface Window {
    showSaveFilePicker?: (opts?: { suggestedName?: string }) => Promise<FileSystemFileHandle>;
  }
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let val = bytes;
  let idx = 0;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx++;
  }
  return `${val.toFixed(idx === 0 ? 0 : 2)} ${units[idx]}`;
}

function parseInputToProxy(rawValue: string): ParseResult {
  const raw = rawValue.trim();
  if (!raw) return { ok: false, error: '请先粘贴一个 GitHub 公开 Release 链接。' };

  if (!raw.includes('://') && !raw.startsWith('/')) {
    const parts = raw.split('/').filter(Boolean);
    if (parts.length >= 4) {
      const owner = parts[0];
      const repo = parts[1];
      const filename = parts[parts.length - 1] ?? 'download';
      const tag = parts.slice(2, -1).join('/');
      return {
        ok: true,
        proxyPath: `/r/${owner}/${repo}/${tag}/${filename}`,
        filename: decodeURIComponent(filename),
      };
    }
    return {
      ok: false,
      error: '链接格式不对，请粘贴完整的 https://github.com/... Release 下载链接。',
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return { ok: false, error: '链接格式无效，请检查后重试。' };
  }

  if (parsed.protocol !== 'https:' || parsed.hostname.toLowerCase() !== 'github.com') {
    return { ok: false, error: '目前仅支持 https://github.com 的公开 Release 或源码包链接。' };
  }

  if (!ALLOWED_GH_PATHS.some((re) => re.test(parsed.pathname))) {
    return {
      ok: false,
      error: '请粘贴具体的 Release 文件下载链接（包含 /releases/download/ 或 /archive/）。',
    };
  }

  const segments = parsed.pathname.split('/').filter(Boolean);
  const last = segments[segments.length - 1] || 'download';
  return {
    ok: true,
    proxyPath: `/https://github.com${parsed.pathname}`,
    filename: decodeURIComponent(last),
  };
}

function parseFilenameFromDisposition(header: string | null, fallback: string): string {
  if (!header) return fallback;
  const utf8Match = header.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1]);
    } catch {
      // ignore
    }
  }
  const basicMatch = header.match(/filename="([^"]+)"/i);
  return basicMatch?.[1] ?? fallback;
}

function triggerNativeDownload(proxyPath: string, filename: string) {
  const link = document.createElement('a');
  link.href = proxyPath;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export function DownloaderCard({
  onStreamingChange,
}: {
  onStreamingChange?: (streaming: boolean) => void;
}) {
  const [urlValue, setUrlValue] = useState('');
  const [supportsDirectDisk, setSupportsDirectDisk] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [copiedProxy, setCopiedProxy] = useState(false);
  const [copiedCurl, setCopiedCurl] = useState(false);
  const [status, setStatus] = useState<StatusState>({
    visible: false,
    kind: 'info',
    title: '准备就绪',
    metrics: '',
    percent: 0,
  });

  const controllerRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setSupportsDirectDisk(typeof window.showSaveFilePicker === 'function');
  }, []);

  useEffect(() => {
    onStreamingChange?.(downloading);
  }, [downloading, onStreamingChange]);

  const setBanner = (
    kind: StatusState['kind'],
    title: string,
    metrics: string,
    percent: number,
  ) => {
    setStatus({ visible: true, kind, title, metrics, percent });
  };

  const handleCopy = async (kind: 'proxy' | 'curl') => {
    const parsed = parseInputToProxy(urlValue || DEMO_URL);
    if (!parsed.ok) {
      setBanner('error', parsed.error, '', 0);
      return;
    }
    const text =
      kind === 'proxy'
        ? `${window.location.origin}${parsed.proxyPath}`
        : `curl -fL -o "${parsed.filename}" "${window.location.origin}${parsed.proxyPath}"`;
    try {
      await navigator.clipboard.writeText(text);
      if (kind === 'proxy') {
        setCopiedProxy(true);
        setTimeout(() => setCopiedProxy(false), 1600);
      } else {
        setCopiedCurl(true);
        setTimeout(() => setCopiedCurl(false), 1600);
      }
    } catch {
      setBanner('error', '无法写入剪贴板，请手动复制。', text, 0);
    }
  };

  const handleNativeDownload = () => {
    const parsed = parseInputToProxy(urlValue || DEMO_URL);
    if (!parsed.ok) {
      setBanner('error', parsed.error, '', 0);
      return;
    }
    triggerNativeDownload(parsed.proxyPath, parsed.filename);
    setBanner(
      'success',
      `已交由浏览器开始下载：${parsed.filename}`,
      '零网页内存占用 · 请在浏览器下载栏查看进度',
      100,
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInputToProxy(urlValue);
    if (!parsed.ok) {
      setBanner('error', parsed.error, '', 0);
      return;
    }

    if (!supportsDirectDisk || !window.showSaveFilePicker) {
      triggerNativeDownload(parsed.proxyPath, parsed.filename);
      setBanner(
        'success',
        `已交由浏览器流式下载：${parsed.filename}`,
        '零网页内存占用 · 请在浏览器下载栏查看进度',
        100,
      );
      return;
    }

    let fileHandle: FileSystemFileHandle;
    try {
      fileHandle = await window.showSaveFilePicker({ suggestedName: parsed.filename });
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        setBanner('error', '已取消保存。', '', 0);
        return;
      }
      triggerNativeDownload(parsed.proxyPath, parsed.filename);
      setBanner(
        'success',
        `已交由浏览器流式下载：${parsed.filename}`,
        '零网页内存占用 · 请在浏览器下载栏查看进度',
        100,
      );
      return;
    }

    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setDownloading(true);

    const startedAt = performance.now();
    setBanner('info', '正在连接 Cloudflare 边缘节点…', parsed.filename, 6);

    let writable: FileSystemWritable | null = null;
    try {
      const res = await fetch(parsed.proxyPath, {
        method: 'GET',
        signal: controller.signal,
        cache: 'no-store',
      });
      if (!res.ok) {
        throw new Error(`下载失败（HTTP ${res.status}），请确认仓库公开且文件存在。`);
      }
      if (!res.body || typeof res.body.getReader !== 'function') {
        throw new Error('当前浏览器不支持流式读取。');
      }

      const contentLen = res.headers.get('Content-Length');
      const totalBytes = contentLen ? Number(contentLen) : Number.NaN;
      const filename = parseFilenameFromDisposition(
        res.headers.get('Content-Disposition'),
        parsed.filename,
      );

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
        const pct =
          Number.isFinite(totalBytes) && totalBytes > 0 ? (loaded / totalBytes) * 100 : 60;
        const metrics =
          Number.isFinite(totalBytes) && totalBytes > 0
            ? `${formatBytes(loaded)} / ${formatBytes(totalBytes)} (${pct.toFixed(1)}%) · ${formatBytes(speed)}/s`
            : `${formatBytes(loaded)} · ${formatBytes(speed)}/s`;
        setBanner('info', `正在流式保存到本地：${filename}`, metrics, pct);
      }

      await writable.close();
      writable = null;
      const totalSec = ((performance.now() - startedAt) / 1000).toFixed(2);
      setBanner(
        'success',
        `已保存到本地：${filename}`,
        `总大小 ${formatBytes(loaded)} · 耗时 ${totalSec}s · 零内存缓冲`,
        100,
      );
    } catch (err) {
      if (writable) {
        try {
          await writable.abort();
        } catch {
          // ignore
        }
      }
      if (err instanceof Error && err.name === 'AbortError') {
        setBanner('error', '已取消下载。', '临时文件已清理', 0);
      } else {
        setBanner('error', err instanceof Error ? err.message : '下载失败，请稍后重试。', '', 0);
      }
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null;
      }
      setDownloading(false);
    }
  };

  return (
    <div className="download-card">
      <form id="download-form" onSubmit={handleSubmit} noValidate>
        <Field.Root name="releaseUrl">
          <div className="card-top">
            <Field.Label className="field-label" htmlFor="release-url">
              粘贴 GitHub 公开 Release 下载地址
            </Field.Label>
            <Tooltip.Root>
              <Tooltip.Trigger render={<span className="mode-pill" id="stream-mode-badge" tabIndex={0} />}>
                {supportsDirectDisk ? '流式直写硬盘 · 零内存占用' : '浏览器原生流式直下 · 零内存占用'}
              </Tooltip.Trigger>
              <Tooltip.Portal>
                <Tooltip.Positioner sideOffset={8}>
                  <Tooltip.Popup className="bui-tooltip">
                    桌面端 Chrome/Edge 边下边写硬盘，不占网页内存；Safari/移动端自动切换浏览器原生流式下载
                  </Tooltip.Popup>
                </Tooltip.Positioner>
              </Tooltip.Portal>
            </Tooltip.Root>
          </div>

          <div className="input-row">
            <Field.Control
              ref={inputRef}
              id="release-url"
              className="url-input"
              type="url"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              value={urlValue}
              onValueChange={setUrlValue}
              placeholder="https://github.com/owner/repo/releases/download/v1.0.0/app.tar.gz"
              required
            />
            <Button id="download-btn" className="btn btn-cf" type="submit" disabled={downloading}>
              {downloading ? '流式传输中…' : '边缘加速下载'}
            </Button>
          </div>
        </Field.Root>

        <div className="card-actions">
          <div className="chip-group preset-group">
            <span className="chip-label">快捷体验：</span>
            <Button
              className="btn btn-soft"
              type="button"
              data-preset={DEMO_URL}
              onClick={() => {
                setUrlValue(DEMO_URL);
                inputRef.current?.focus();
              }}
            >
              upy 校验文件
            </Button>
            <Button
              className="btn btn-soft"
              type="button"
              data-preset="AaronConlon/upy/latest/SHA256SUMS"
              onClick={() => {
                setUrlValue('AaronConlon/upy/latest/SHA256SUMS');
                inputRef.current?.focus();
              }}
            >
              简写格式
            </Button>
          </div>

          <div className="chip-group tool-action-group">
            <Button
              id="native-dl-btn"
              className="btn btn-soft"
              type="button"
              onClick={handleNativeDownload}
            >
              浏览器直下
            </Button>
            <Button
              id="copy-proxy-btn"
              className="btn btn-soft"
              type="button"
              onClick={() => handleCopy('proxy')}
            >
              {copiedProxy ? '已复制 ✓' : '复制链接'}
            </Button>
            <Button
              id="copy-curl-btn"
              className="btn btn-soft"
              type="button"
              onClick={() => handleCopy('curl')}
            >
              {copiedCurl ? '已复制 ✓' : '复制命令'}
            </Button>
          </div>
        </div>
      </form>

      {status.visible && (
        <Progress.Root
          id="status-panel"
          value={status.percent}
          className={`status-panel ${status.kind === 'error' ? 'is-error' : ''} ${status.kind === 'success' ? 'is-success' : ''}`}
          role="status"
          aria-live="polite"
        >
          <div className="status-top">
            <Progress.Label id="status-title" className="status-title">
              {status.title}
            </Progress.Label>
            {downloading && (
              <Button
                id="cancel-btn"
                className="btn btn-cancel"
                type="button"
                onClick={() => controllerRef.current?.abort()}
              >
                取消
              </Button>
            )}
          </div>
          <Progress.Track className="progress-track">
            <Progress.Indicator className="progress-fill" />
          </Progress.Track>
          <div id="telemetry" className="telemetry">
            {status.metrics}
          </div>
        </Progress.Root>
      )}
    </div>
  );
}
