// 스도쿠 대전 service worker: keeps the app on the phone so it opens (and solo play works) offline.
const VERSION = 'sudoku-v1';
const SDK = '10.12.2';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-180.png', './icon-maskable.png',
  `https://www.gstatic.com/firebasejs/${SDK}/firebase-app.js`, `https://www.gstatic.com/firebasejs/${SDK}/firebase-auth.js`,
  `https://www.gstatic.com/firebasejs/${SDK}/firebase-database.js`,
  './avatars/base/cat-1.svg',
  './avatars/base/cat-2.svg',
  './avatars/base/cat-3.svg',
  './avatars/base/cat-4.svg',
  './avatars/base/cat-5.svg',
  './avatars/base/cat-6.svg',
  './avatars/base/cat-7.svg',
  './avatars/base/dog-1.svg',
  './avatars/base/dog-2.svg',
  './avatars/base/dog-3.svg',
  './avatars/base/dog-4.svg',
  './avatars/base/dog-5.svg',
  './avatars/base/dog-6.svg',
  './avatars/base/dog-7.svg',
  './avatars/base/dragon-1.svg',
  './avatars/base/dragon-2.svg',
  './avatars/base/dragon-3.svg',
  './avatars/base/dragon-4.svg',
  './avatars/base/dragon-5.svg',
  './avatars/base/dragon-6.svg',
  './avatars/base/dragon-7.svg',
  './avatars/base/horse-1.svg',
  './avatars/base/horse-2.svg',
  './avatars/base/horse-3.svg',
  './avatars/base/horse-4.svg',
  './avatars/base/horse-5.svg',
  './avatars/base/horse-6.svg',
  './avatars/base/horse-7.svg',
  './avatars/base/monkey-1.svg',
  './avatars/base/monkey-2.svg',
  './avatars/base/monkey-3.svg',
  './avatars/base/monkey-4.svg',
  './avatars/base/monkey-5.svg',
  './avatars/base/monkey-6.svg',
  './avatars/base/monkey-7.svg',
  './avatars/base/ox-1.svg',
  './avatars/base/ox-2.svg',
  './avatars/base/ox-3.svg',
  './avatars/base/ox-4.svg',
  './avatars/base/ox-5.svg',
  './avatars/base/ox-6.svg',
  './avatars/base/ox-7.svg',
  './avatars/base/pig-1.svg',
  './avatars/base/pig-2.svg',
  './avatars/base/pig-3.svg',
  './avatars/base/pig-4.svg',
  './avatars/base/pig-5.svg',
  './avatars/base/pig-6.svg',
  './avatars/base/pig-7.svg',
  './avatars/base/rabbit-1.svg',
  './avatars/base/rabbit-2.svg',
  './avatars/base/rabbit-3.svg',
  './avatars/base/rabbit-4.svg',
  './avatars/base/rabbit-5.svg',
  './avatars/base/rabbit-6.svg',
  './avatars/base/rabbit-7.svg',
  './avatars/base/rat-1.svg',
  './avatars/base/rat-2.svg',
  './avatars/base/rat-3.svg',
  './avatars/base/rat-4.svg',
  './avatars/base/rat-5.svg',
  './avatars/base/rat-6.svg',
  './avatars/base/rat-7.svg',
  './avatars/base/rooster-1.svg',
  './avatars/base/rooster-2.svg',
  './avatars/base/rooster-3.svg',
  './avatars/base/rooster-4.svg',
  './avatars/base/rooster-5.svg',
  './avatars/base/rooster-6.svg',
  './avatars/base/rooster-7.svg',
  './avatars/base/sheep-1.svg',
  './avatars/base/sheep-2.svg',
  './avatars/base/sheep-3.svg',
  './avatars/base/sheep-4.svg',
  './avatars/base/sheep-5.svg',
  './avatars/base/sheep-6.svg',
  './avatars/base/sheep-7.svg',
  './avatars/base/snake-1.svg',
  './avatars/base/snake-2.svg',
  './avatars/base/snake-3.svg',
  './avatars/base/snake-4.svg',
  './avatars/base/snake-5.svg',
  './avatars/base/snake-6.svg',
  './avatars/base/snake-7.svg',
  './avatars/base/tiger-1.svg',
  './avatars/base/tiger-2.svg',
  './avatars/base/tiger-3.svg',
  './avatars/base/tiger-4.svg',
  './avatars/base/tiger-5.svg',
  './avatars/base/tiger-6.svg',
  './avatars/base/tiger-7.svg'];
// hosts whose files can be kept offline; everything else (Firebase database and sign-in) always goes to the network
const STATIC_HOSTS = ['www.gstatic.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // the page itself: newest from the network when online, the saved copy when offline
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put('./index.html', copy)); }
      return res;
    }).catch(() => caches.match('./index.html').then(r => r || caches.match('./'))));
    return;
  }
  const same = url.origin === self.location.origin;
  if (!same && !STATIC_HOSTS.includes(url.hostname)) return;
  // pictures, scripts and the like: answer from the saved copy at once, refresh it in the background
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(req, { ignoreSearch: same });
    const net = fetch(req).then(res => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }).catch(() => null);
    return hit || (await net) || Response.error();
  }));
});
