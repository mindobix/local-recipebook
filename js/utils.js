/* ============================================================
   utils.js — Pure helper functions (no state dependencies)
   ============================================================ */

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

/** Safely escape a string for insertion into HTML */
function esc(str) {
  const d = document.createElement('div');
  d.appendChild(document.createTextNode(str || ''));
  return d.innerHTML;
}

function fmtDate(ts) {
  return new Date(ts).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

/** Resolve emoji for a category ID (or legacy name string) */
function catEmoji(categoryId) {
  if (!categoryId) return '🍴';
  const cat = state.categories?.find(c => c.id === categoryId || c.name === categoryId);
  return cat?.emoji || '🍴';
}

function fileToBase64(file) {
  return new Promise((res, rej) => {
    const reader = new FileReader();
    reader.onload = e => res(e.target.result);
    reader.onerror = rej;
    reader.readAsDataURL(file);
  });
}

// ── UI Helpers ────────────────────────────────────────────────

function showToast(msg, type = 'success') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `toast toast-${type} show`;
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.className = 'toast'; }, 3200);
}

function confirmDialog(title, message, onConfirm) {
  const overlay = document.getElementById('modal-overlay');
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-message').textContent = message;
  overlay.classList.remove('hidden');

  // Clone to drop any stale event listeners
  const okOld = document.getElementById('modal-confirm');
  const caOld = document.getElementById('modal-cancel');
  const ok = okOld.cloneNode(true);
  const ca = caOld.cloneNode(true);
  okOld.replaceWith(ok);
  caOld.replaceWith(ca);

  const close = () => overlay.classList.add('hidden');
  ok.addEventListener('click', () => { close(); onConfirm(); });
  ca.addEventListener('click', close);
}
