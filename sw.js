// Service Worker — Folgas e Dispensas COE/PMERJ
// Faz cache só do "esqueleto" do app (HTML/manifest/ícones), para abrir
// instantâneo e funcionar como app instalado. As chamadas ao Apps Script
// (Google Sheets) NUNCA são cacheadas — sempre buscam dados ao vivo.

const CACHE_NAME = 'folgas-coe-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((chaves) =>
      Promise.all(chaves.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;

  // Nunca intercepta/cacheia chamadas à API do Google Apps Script.
  if (req.url.includes('script.google.com') || req.url.includes('googleusercontent.com')) {
    return;
  }

  event.respondWith(
    caches.match(req).then((respostaCache) => respostaCache || fetch(req))
  );
});
