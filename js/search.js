import { safeMarkup } from './safe-markup.js';
// Search saved apps locally and delegate web searches to Firefox.
import { containerDot, openInContainer } from './containers.js';

const ICON = {
  search: '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l4.5 4.5"/></g></svg>',
  arrow: '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M5 12h13M13 6l6 6-6 6"/></svg>',
};

/** How well an app matches what's typed (0 = no match). */
function score(app, q) {
  const n = app.name.toLowerCase();
  if (!q) return 0;
  if (n === q) return 100;
  if (n.startsWith(q)) return 90 - (n.length - q.length) * 0.1;
  const words = n.split(/[\s\-_.]+/);
  if (words.some((w) => w.startsWith(q))) return 80;
  let host = '';
  try { host = new URL(app.url).hostname.replace(/^www\./, ''); } catch { /* ignore */ }
  if (host.startsWith(q)) return 72;
  if (n.includes(q)) return 60;
  if (words.map((w) => w[0]).join('').startsWith(q)) return 55;   // "pv" → Prime Video
  let i = 0;
  for (const ch of n) if (ch === q[i]) i++;
  return i === q.length ? 30 : 0;                                   // letters in order
}

export function createSearch({ root, getApps, iconFor, containerFor, getOptions = () => ({}) }) {
  root.replaceChildren(safeMarkup(`
    <div class="sr-results" id="srResults" aria-live="polite"><div class="sr-label">Apps</div><div class="sr-apps" role="listbox"></div></div>
    <div class="sr-bar">
      <span class="sr-glass-icon">${ICON.search}</span>
      <input type="text" class="sr-input" placeholder="Search" spellcheck="false" autocomplete="off" aria-label="Search apps and the web">
      <span class="sr-go" aria-hidden="true">${ICON.arrow}</span>
    </div>
    <div class="sr-hint"><div class="sr-hint-inner"></div></div>`));
  const bar = root.querySelector('.sr-bar');
  const input = root.querySelector('.sr-input');
  const results = root.querySelector('.sr-results');
  const appsBox = results.querySelector('.sr-apps');
  const hint = root.querySelector('.sr-hint-inner');
  let matches = [];
  let sel = 0;            // index in matches; matches.length = the "search" option
  let lastKey = '';

  function paintPlaceholder() {
    input.placeholder = root.classList.contains('open') ? 'Search apps or the web' : 'Search';
  }

  /* ---------- open / close with a liquid squish ---------- */
  // The placeholder changes while the bar morphs, so it's hidden until the shape settles.
  let phTimer;
  function hidePlaceholder() {
    root.classList.add('ph-wait');
    clearTimeout(phTimer);
    phTimer = setTimeout(() => root.classList.remove('ph-wait'), 380);
  }
  function open() {
    if (root.classList.contains('open')) return;
    hidePlaceholder();
    root.classList.add('open');
    bar.classList.remove('squish');
    void bar.offsetWidth;
    bar.classList.add('squish');
    paintPlaceholder();
  }
  function close(force = false) {
    if (!force && input.value.trim()) return;
    hidePlaceholder();
    root.classList.remove('open', 'has-results');
    if (force) input.value = '';
    matches = [];
    paintPlaceholder();
    renderHint();
  }

  /* ---------- results ---------- */
  function update() {
    const q = input.value.trim().toLowerCase();
    const key = q;
    matches = q && getOptions().apps !== false ? getApps()
      .map((a) => ({ a, s: score(a, q) }))
      .filter((x) => x.s > 0)
      .sort((x, y) => y.s - x.s)
      .slice(0, 7)
      .map((x) => x.a) : [];
    if (key !== lastKey) sel = 0;
    lastKey = key;
    root.classList.toggle('has-results', matches.length > 0);
    const prev = new Map([...appsBox.children].map((el, i) => [el.dataset.url, { el, i }]));
    const next = matches.map((a, i) => {
      const had = prev.get(a.url);
      let b = had?.el;
      if (!b) {
        b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('role', 'option');
        b.dataset.url = a.url;
        b.innerHTML = '<img alt=""><span></span>';
        b.querySelector('img').src = iconFor(a);
        b.querySelector('span').textContent = a.name;
        b.addEventListener('mousedown', (e) => e.preventDefault()); // keep focus in the box
        b.addEventListener('click', () => {
          const app = matches.find((item) => item.url === b.dataset.url);
          if (app) go(app.url, containerFor?.(app));
        });
        b.addEventListener('animationend', () => b.classList.remove('enter'));
      }
      b.querySelector('.c-dot')?.remove();
      const identity = containerFor?.(a);
      if (identity) b.append(containerDot(identity));
      b.title = identity ? `${identity.name} container` : '';
      if (identity) b.setAttribute('aria-label', `${a.name}, ${identity.name} container`);
      else b.removeAttribute('aria-label');
      const moved = !had || had.i !== i;
      const playing = !moved && b.classList.contains('enter');
      b.className = 'sr-app' + (i === sel ? ' sel' : '') + (playing ? ' enter' : '');
      if (moved) { b.style.setProperty('--i', had ? 0 : i); void b.offsetWidth; b.classList.add('enter'); }
      return b;
    });
    appsBox.replaceChildren(...next);
    renderHint();
  }

  function renderHint() {
    const q = input.value.trim();
    if (!q || getOptions().hints === false) { hint.innerHTML = ''; root.classList.remove('has-hint'); return; }
    root.classList.add('has-hint');
    const app = matches[sel];
    hint.replaceChildren(safeMarkup(app
      ? `Press <kbd>Enter</kbd> to open <b></b><span class="sr-sep">·</span><kbd>Shift</kbd> <kbd>Enter</kbd> to search with the browser default`
      : `Press <kbd>Enter</kbd> to search with the browser default`));
    if (app) hint.querySelector('b').textContent = app.name;
  }

  /* ---------- go ---------- */
  function go(url, identity) {
    const newTab = !!getOptions().newTab;
    if (identity) void openInContainer(url, identity.cookieStoreId, { newTab });
    else if (newTab) window.open(url, '_blank', 'noopener');
    else location.assign(url);
    if (newTab) { close(true); input.blur(); }
  }
  async function search() {
    const text = input.value.trim();
    if (!text) return;
    const newTab = !!getOptions().newTab;
    const identity = containerFor?.();
    const disposition = newTab ? 'NEW_TAB' : 'CURRENT_TAB';
    if (identity) {
      const current = await browser.tabs.getCurrent();
      const target = await browser.tabs.create({ cookieStoreId: identity.cookieStoreId }).catch(() => null);
      if (target) {
        try {
          await browser.search.query({ text, tabId: target.id });
        } catch (error) {
          await browser.tabs.remove(target.id).catch(() => {});
          throw error;
        }
        if (!newTab && current) await browser.tabs.remove(current.id).catch(() => {});
      } else {
        await browser.search.query({ text, disposition });
      }
    } else {
      await browser.search.query({ text, disposition });
    }
    if (newTab) { close(true); input.blur(); }
  }

  input.addEventListener('focus', open);
  bar.addEventListener('click', () => input.focus());
  input.addEventListener('input', update);
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') {
      ev.preventDefault();
      const app = matches[sel];
      if (app && !ev.shiftKey) go(app.url, containerFor?.(app));
      else void search().catch(() => {
        root.classList.add('has-hint');
        hint.textContent = 'Couldn’t open web search. Try the browser address bar.';
      });
    } else if (ev.key === 'Escape') {
      ev.preventDefault();
      close(true); input.blur();
    } else if ((ev.key === 'ArrowRight' && input.selectionStart === input.value.length && matches.length) || (ev.key === 'Tab' && !ev.shiftKey && matches.length)) {
      ev.preventDefault();
      sel = (sel + 1) % (matches.length + 1); update();
    } else if ((ev.key === 'ArrowLeft' && input.selectionStart === input.value.length && sel > 0) || (ev.key === 'Tab' && ev.shiftKey && matches.length)) {
      ev.preventDefault();
      sel = (sel - 1 + matches.length + 1) % (matches.length + 1); update();
    }
  });
  input.addEventListener('blur', () => setTimeout(() => {
    if (!root.contains(document.activeElement)) close();
  }, 120));
  document.addEventListener('pointerdown', (e) => {
    if (!root.contains(e.target) && root.classList.contains('open')) { input.blur(); close(true); }
  });

  // Start typing anywhere on the page to search.
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    if (document.querySelector('dialog[open], .notes-overlay:not([hidden])') || e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    if (e.key === '/' || (getOptions().anywhere !== false && e.key.length === 1 && /\S/.test(e.key))) {
      if (e.key === '/') e.preventDefault();
      input.focus();
    }
  });

  paintPlaceholder();
  return { refresh: () => { paintPlaceholder(); if (root.classList.contains('open')) update(); } };
}
