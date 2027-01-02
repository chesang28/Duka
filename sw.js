// Offline support: keeps the app itself on the phone. Shop data and the offline sales
// queue live in the page (localStorage); this worker never caches Supabase API calls.
const VERSION = 'duka-v56';
const SHELL = [
  './', 'index.html', 'i18n.js', 'manifest.webmanifest',
  'js/core.js', 'js/errors.js', 'js/screens.js', 'js/shop.js', 'js/export.js', 'js/admin.js', 'js/stock-tools.js', 'js/reports.js', 'js/wow.js', 'js/more.js', 'js/deposits.js',
  'js/suppliers.js', 'js/loyalty.js', 'js/photos.js', 'js/workers.js', 'js/shoppage.js', 'js/alerts.js', 'js/onboarding.js', 'js/demo.js', 'js/simple.js', 'js/back.js', 'js/settings.js', 'home.html', 'home-sw.html',
  'vendor/supabase-js-2.45.4.js', 'vendor/591.supabase.js',
  'icons/icon-192.png', 'icons/icon-512.png',
  'privacy.html', 'terms.html', 'legal.css',
];

self.addEventListener('install', (e) => {
  // cache:'no-cache' asks the server "changed?" for each file: unchanged files come back as a tiny 304 from the
  // browser's own cache, changed ones in full, so a new version never saves old files and nothing is fetched twice.
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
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
    // On a slow or flaky network, open the saved copy after 3 seconds instead of waiting; the fresh page still
    // saves itself in the background for next time.
    const net = fetch(req).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); } return res; });
    const saved = () => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('./'));
    e.respondWith(new Promise((resolve) => {
      let done = false; const finish = (r) => { if (!done && r) { done = true; resolve(r); } };
      const t = setTimeout(() => saved().then(finish), 3000);
      net.then((r) => { clearTimeout(t); finish(r); }, () => { clearTimeout(t); saved().then((r) => finish(r || Response.error())); });
    }));
    e.waitUntil(net.catch(() => {}));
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

// Cancelled-sale alerts (push-void): show the notification, and open Duka when it is tapped.
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (err) { d = { title: 'Duka', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Duka', { body: d.body || '', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: d.tag || 'duka', data: { url: d.url || './' } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((all) => {
    const open = all.find((c) => c.url.startsWith(self.location.origin));
    return open ? open.focus().then((c) => c.navigate(url)) : self.clients.openWindow(url);
  }));
});
