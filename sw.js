/* SIM PKL - service worker minimal.
   Tujuan: aplikasi dapat dipasang dan menampilkan halaman offline yang rapi.
   Sengaja TIDAK menyimpan index.html, CSS, JS, atau data: semuanya selalu diambil dari jaringan,
   sehingga pembaruan aplikasi langsung terlihat dan data tidak pernah usang.
   Naikkan CACHE bila daftar PRECACHE berubah. */
const CACHE = 'simpkl-shell-v2';
const PRECACHE = ['offline.html', 'icon-192.png', 'icon-512.png', 'Logo_Stemsago.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => Promise.allSettled(PRECACHE.map((u) => c.add(u))))   // satu berkas hilang tidak menggagalkan pemasangan
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.cache === 'only-if-cached' && req.mode !== 'same-origin') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   // Supabase, Apps Script, dan CDN: langsung ke jaringan

  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match('offline.html')));
    return;
  }
  // berkas lain satu asal: jaringan dulu, cadangan dari cache hanya saat offline
  e.respondWith(fetch(req).catch(() => caches.match(req).then((hit) => hit || Response.error())));
});
