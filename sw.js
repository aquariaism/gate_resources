/* Offline support: network first (so updates arrive), cache fallback. Bump VERSION when you change files. */
const VERSION = 'gate-planner-v7';
const SHELL = ['./README.md', './assets/css/base.css', './assets/css/buttons.css', './assets/css/cards.css', './assets/css/layout.css', './assets/css/modal.css', './assets/css/responsive.css', './assets/css/sheet.css', './assets/css/tokens.css', './assets/icons/apple-touch-icon.png', './assets/icons/icon-192.png', './assets/icons/icon-512.png', './assets/icons/maskable-512.png', './assets/js/app.js', './assets/js/core/state.js', './assets/js/core/nav.js', './assets/js/core/utils.js', './assets/js/data/icons.js', './assets/js/data/resources.js', './assets/js/ui/modal.js', './assets/js/ui/render.js', './assets/js/ui/sheet.js', './assets/js/ui/toast.js', './index.html', './manifest.webmanifest'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const sameOrigin = new URL(req.url).origin === location.origin;
  const isFont = /fonts\.(googleapis|gstatic)\.com/.test(req.url);
  if (!sameOrigin && !isFont) return; // outside links are never intercepted
  e.respondWith(
    fetch(req).then((res) => {
      if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then((m) => m || (req.mode === 'navigate' ? caches.match('./index.html') : undefined)))
  );
});
