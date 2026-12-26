// Network-only: never cache authenticated responses or stale application bundles.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || event.request.mode !== 'navigate' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(event.request).catch(() => new Response('<!doctype html><meta name="viewport" content="width=device-width"><title>MarketHub offline</title><h1>You are offline</h1><p>Reconnect to the internet and reopen MarketHub.</p>', {headers:{'Content-Type':'text/html; charset=utf-8'}})));
});
