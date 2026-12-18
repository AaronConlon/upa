import { hydrateRoot } from 'react-dom/client';
import { HomePage } from './pages/HomePage';
import './styles.css';

const rootEl = document.getElementById('root');
if (rootEl) {
  hydrateRoot(rootEl, <HomePage />);
}
