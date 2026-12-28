// Offline support: keeps the app itself on the phone. Shop data and the offline sales
// queue live in the page (localStorage); this worker never caches Supabase API calls.
const VERSION = 'duka-v49';
const SHELL = [
  './', 'index.html', 'i18n.js', 'manifest.webmanifest',
  'js/core.js', 'js/errors.js', 'js/screens.js', 'js/shop.js', 'js/export.js', 'js/admin.js', 'js/stock-tools.js', 'js/reports.js', 'js/wow.js', 'js/more.js', 'js/deposits.js',
  'js/suppliers.js', 'js/loyalty.js', 'js/photos.js', 'js/onboarding.js', 'js/demo.js', 'js/simple.js', 'js/back.js', 'js/settings.js', 'home.html', 'home-sw.html',
  'vendor/supabase-js-2.45.4.js', 'vendor/591.supabase.js',
  'icons/icon-192.png', 'icons/icon-512.png',
  'privacy.html', 'terms.html', 'legal.css',
];

self.addEventListener('install', (e) => {
  // cache:'reload' skips the browser's own HTTP cache, so a new version never saves old files
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;

  // Pages: try the network first so updates arrive, fall back to the saved copy.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req)
      .then((res) => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); } return res; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('./'))));
    return;
  }
  // Files: serve the saved copy at once and refresh it in the background.
  e.respondWith(caches.match(req).then((cached) => {
    const fresh = fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => cached);
    return cached || fresh;
  }));
});
