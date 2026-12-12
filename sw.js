// Offline support: network first for fresh updates, cache fallback when offline.
const CACHE = 'mathu-v14';
const CORE = ['./', 'index.html', 'css/style.css', 'js/app.js', 'js/store.js', 'js/game.js', 'js/learn.js', 'js/sound.js', 'js/skills.js', 'js/facts.js', 'js/util.js', 'js/visuals.js', 'js/songs.js', 'js/characters.js', 'js/arcade.js', 'js/cruiser.js', 'js/device.js', 'js/gen/q.js', 'js/gen/y5.js', 'js/gen/y6.js', 'js/gen/y7.js', 'js/gen/y8.js', 'js/gen/y9.js', 'assets/chars/miku-face.webp', 'assets/chars/haru-face.webp', 'assets/chars/yuki-face.webp', 'assets/chars/kenji-face.webp', 'assets/chars/suki-face.webp', 'assets/chars/ryo-face.webp', 'assets/chars/lyra-face.webp', 'assets/chars/jun-face.webp', 'assets/chars/zuzu-face.webp', 'assets/chars/dex-face.webp', 'manifest.webmanifest'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    // Revalidate with the server each time so a new release never mixes fresh and stale files.
    fetch(new URL(e.request.url).origin === location.origin ? e.request.url : e.request, { cache: 'no-cache' })
      .then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return res; })
      .catch(() => caches.match(e.request).then((m) => m || caches.match('index.html')))
  );
});
