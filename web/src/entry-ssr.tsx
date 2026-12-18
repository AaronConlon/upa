import { renderToString } from 'react-dom/server';
import { DocsPage } from './pages/DocsPage';
import { HomePage } from './pages/HomePage';

export function renderHome(): string {
  return renderToString(<HomePage />);
}

export function renderDocs(): string {
  return renderToString(<DocsPage />);
}
