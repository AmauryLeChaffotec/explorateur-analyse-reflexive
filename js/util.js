// Petits utilitaires partagés par les vues.

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const ENT = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = s => String(s).replace(/[&<>"']/g, c => ENT[c]);

export const store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v == null ? fallback : JSON.parse(v);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* stockage indisponible : on continue sans mémoriser */
    }
  },
};

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function onResize(el, fn) {
  const sizeWatcher = new ResizeObserver(() => fn());
  sizeWatcher.observe(el);
  return sizeWatcher;
}

// Signale une erreur de syntaxe avec un curseur sous la position fautive.
export function caretHTML(src, pos, message) {
  const at = Math.max(0, Math.min(pos ?? 0, src.length));
  return `<span class="err-msg">${esc(message)}</span><code class="err-src">${esc(src.slice(0, at))}<mark>${esc(src.slice(at, at + 1) || ' ')}</mark>${esc(src.slice(at + 1))}</code>`;
}
