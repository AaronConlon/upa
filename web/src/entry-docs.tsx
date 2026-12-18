import { hydrateRoot } from 'react-dom/client';
import { DocsPage } from './pages/DocsPage';
import './styles.css';

const rootEl = document.getElementById('root');
if (rootEl) {
  hydrateRoot(rootEl, <DocsPage />);
}
