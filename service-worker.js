/* Bump this version for EVERY deployment that changes game assets.
 * A complete shell is installed atomically; a failed fetch keeps the old version.
 * Paths are relative, so installation in a subdirectory works too. */
'use strict';
const CACHE_PREFIX = 'hans-networx-';
const CACHE_VERSION = 'mobile-v1';
const CACHE_NAME = CACHE_PREFIX + CACHE_VERSION;
const SHELL = [
  './', './index.html', './manifest.webmanifest', './css/style.css',
  './assets/manifest.js', './js/palette.js', './js/sprites.js', './js/input.js',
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
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Bypass the HTTP cache, so a version always contains the actual new files.
    await cache.addAll(SHELL.map(url => new Request(new URL(url, self.location.href), {cache:'reload'})));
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
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Serve an internally consistent game version until a new worker is installed.
    const cached = await cache.match(request, {ignoreSearch:true});
    if (cached) return cached;
    if (request.mode === 'navigate') return cache.match(INDEX_URL);
    const response = await fetch(request);
    if (response.ok && response.type === 'basic') await cache.put(request, response.clone());
    return response;
  })());
});
