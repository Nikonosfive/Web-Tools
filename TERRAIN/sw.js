/* TERRAIN LAB service worker — app shell only; offline background regions use IndexedDB.
 * Place beside index.html at /Web-Tools/TERRAIN/.
 * Large .terrainlab packages and user files are NEVER copied into CacheStorage.
 */
'use strict';
const CACHE_PREFIX = 'terrain-lab-shell-';
const CACHE_NAME = CACHE_PREFIX + '6.10.0';
const NETWORK_TIMEOUT_MS = 3500;
const SHELL_FILES = [
  './index.html',
  './manifest.webmanifest',
  './icons/favicon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];
const scopeURL = new URL(self.registration.scope);
const shellURLs = SHELL_FILES.map((path) => new URL(path, scopeURL));
const shellPathSet = new Set(shellURLs.map((url) => url.pathname));
const indexURL = new URL('./index.html', scopeURL);

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Fail installation if a required shell file is missing: a partial cache is
    // not a reliable offline application. Upload the complete folder together.
    for (const url of shellURLs) {
      const response = await fetch(url.href, { cache: 'reload' });
      if (!response.ok) throw new Error(`Precache failed (${response.status}): ${url.pathname}`);
      await cache.put(url.href, response);
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function networkFirstNavigation(request) {
  const cache = await caches.open(CACHE_NAME);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), NETWORK_TIMEOUT_MS);
  try {
    const response = await fetch(request, { cache: 'no-store', signal: controller.signal });
    if (response && response.ok) await cache.put(indexURL.href, response.clone());
    return response;
  } catch (_) {
    const cached = await cache.match(indexURL.href);
    if (cached) return cached;
    return new Response('TERRAIN LAB is not cached yet. Connect once and reload this page.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
    });
  } finally {
    clearTimeout(timeout);
  }
}

async function shellAsset(request) {
  const cache = await caches.open(CACHE_NAME);
  const url = new URL(request.url);
  const canonical = new URL(url.pathname, scopeURL);
  const cached = await cache.match(canonical.href);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (response && response.ok) await cache.put(canonical.href, response.clone());
    return response;
  } catch (_) {
    return new Response('', { status: 504, statusText: 'Offline asset unavailable' });
  }
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(scopeURL.pathname)) return;

  // App navigation: update-first when online, cached app shell when offline.
  if (request.mode === 'navigate') {
    event.respondWith(networkFirstNavigation(request));
    return;
  }

  // Only explicitly listed small application assets are cached.
  if (shellPathSet.has(url.pathname)) {
    event.respondWith(shellAsset(request));
    return;
  }

  // All other requests pass through untouched. In particular, never cache
  // .terrainlab, .zip, .gpx, .f32, arbitrary PNG tiles, or user-selected files.
});
