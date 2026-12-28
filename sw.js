// Service worker : l'appli s'ouvre et fonctionne entièrement sans réseau.
// À chaque mise à jour des fichiers, changer VERSION.
const VERSION = 'v1.0.0';
const CACHE = `roseau-${VERSION}`;
const FICHIERS = [
  './', './index.html', './style.css', './manifest.webmanifest',
  './js/app.js', './js/seance.js', './js/etat.js', './js/donnees.js', './js/postures.js', './js/figure.js', './js/ennemis.js', './js/son.js', './js/outils.js',
  './fonts/dela.woff2', './fonts/rounded-500.woff2', './fonts/rounded-800.woff2',
  './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png',
];

self.addEventListener('install', (ev) => {
  // cache: 'reload' évite de ranger une vieille version gardée par le navigateur.
  ev.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (ev) => {
  ev.waitUntil(caches.keys()
    .then((l) => Promise.all(l.filter((k) => k.startsWith('roseau-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Les fichiers d'une même version restent ensemble : cache d'abord, réseau sinon.
self.addEventListener('fetch', (ev) => {
  const req = ev.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  ev.respondWith(caches.open(CACHE).then(async (c) => {
    const ok = await c.match(req.mode === 'navigate' ? './index.html' : req, { ignoreSearch: true });
    return ok || fetch(req).catch(() => new Response('Hors ligne', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }));
  }));
});
