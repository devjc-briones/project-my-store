import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

function renderBootFallback(detail?: string) {
  const rootEl = document.getElementById('root');
  if (!rootEl || rootEl.childElementCount > 0) return;

  const wrapper = document.createElement('div');
  wrapper.style.cssText =
    'min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#f8fafc;color:#0f172a;font-family:system-ui,-apple-system,sans-serif;';

  const card = document.createElement('div');
  card.style.cssText =
    'max-width:420px;width:100%;background:#fff;border:1px solid #e2e8f0;border-radius:20px;padding:24px;text-align:center;box-shadow:0 10px 30px rgba(15,23,42,0.08);';

  const title = document.createElement('h1');
  title.textContent = 'Unable to load this page';
  title.style.cssText = 'font-size:18px;font-weight:700;margin:0 0 8px;';

  const desc = document.createElement('p');
  desc.textContent = 'Please reload the page or clear saved site data if this keeps happening.';
  desc.style.cssText = 'font-size:13px;color:#475569;margin:0 0 14px;line-height:1.5;';

  card.appendChild(title);
  card.appendChild(desc);

  if (detail) {
    const errBox = document.createElement('p');
    errBox.textContent = detail;
    errBox.style.cssText =
      'font-size:11px;font-family:monospace;color:#64748b;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:8px 10px;margin:0 0 16px;word-break:break-word;';
    card.appendChild(errBox);
  }

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = 'Reload Page';
  btn.style.cssText =
    'width:100%;padding:11px 16px;border-radius:12px;border:none;background:#0f172a;color:#fff;font-size:13px;font-weight:600;cursor:pointer;';
  btn.onclick = () => window.location.reload();
  card.appendChild(btn);

  wrapper.appendChild(card);
  rootEl.appendChild(wrapper);
}

const onBootError = (event: ErrorEvent) => {
  renderBootFallback(event?.message || 'Unexpected startup error.');
};
window.addEventListener('error', onBootError, { once: true });

try {
  const rootEl = document.getElementById('root');
  if (!rootEl) {
    throw new Error('Root container not found.');
  }
  createRoot(rootEl).render(<App />);
  window.setTimeout(() => {
    window.removeEventListener('error', onBootError);
  }, 3000);
} catch (err) {
  renderBootFallback(err instanceof Error ? err.message : 'Unexpected startup error.');
}

