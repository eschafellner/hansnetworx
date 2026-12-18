/* Bump this version for EVERY deployment that changes game assets.
 * A complete shell is installed atomically; a failed fetch keeps the old version.
 * Paths are relative, so installation in a subdirectory works too. */
'use strict';
const CACHE_PREFIX = 'hans-networx-';
const CACHE_VERSION = 'features-v5';
const CACHE_NAME = CACHE_PREFIX + CACHE_VERSION;
const SHELL = [
  './', './index.html', './manifest.webmanifest', './css/style.css',
  './assets/manifest.js', './js/palette.js', './js/progress.js', './js/sprites.js', './js/input.js',
  './js/mobile.js', './js/audio.js', './js/physics.js', './js/main.js', './js/pwa.js',
  './js/entities/hans.js', './js/entities/enemies.js', './js/entities/boss.js',
  './js/entities/cashier.js', './js/entities/carts.js', './js/entities/items.js',
  './js/entities/bubbles.js', './js/levels/level1.js', './js/levels/level2.js',
  './js/levels/level3.js',
  './assets/icons/icon-72.png', './assets/icons/icon-96.png', './assets/icons/icon-128.png',
  './assets/icons/icon-144.png', './assets/icons/icon-152.png', './assets/icons/icon-180.png',
  './assets/icons/icon-192.png', './assets/icons/icon-384.png', './assets/icons/icon-512.png'
];
const INDEX_URL = new URL('./index.html', self.location.href).href;
// Servers may redirect index.html to ./ (or the reverse). Browsers refuse a
// redirected response for a page load, so only a clean copy may be cached.
async function fetchShellFile(url) {
  // Bypass the HTTP cache, so a version always contains the actual new files.
  const response = await fetch(new Request(url, {cache:'reload'}));
  if (!response.ok) throw new TypeError('Shell file failed: ' + response.status + ' ' + url);
  return new Response(await response.blob(), {status:response.status, statusText:response.statusText, headers:response.headers});
}
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    // Fetch everything first: one failed file leaves the old version untouched.
    const files = await Promise.all(SHELL.map(async path => {
      const url = new URL(path, self.location.href).href;
      return [url, await fetchShellFile(url)];
    }));
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(files.map(([url, response]) => cache.put(url, response)));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});
// Only the game's own folder is handled; anything else on a shared club website
// (other pages, uploads) is neither intercepted nor stored in this cache.
const SCOPE_URL = new URL('./', self.location.href).href;
const SHELL_URLS = new Set(SHELL.map(url => new URL(url, self.location.href).href));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(SCOPE_URL)) return;
  const url = new URL(request.url); url.search = ''; url.hash = '';
  if (request.mode !== 'navigate' && !SHELL_URLS.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Serve an internally consistent game version until a new worker is installed.
    const cached = await cache.match(request, {ignoreSearch:true});
    if (cached) return cached;
    if (request.mode === 'navigate') return cache.match(INDEX_URL);
    return fetch(request);
  })());
});
