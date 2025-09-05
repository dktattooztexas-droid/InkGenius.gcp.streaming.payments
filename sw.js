/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

const CACHE_NAME = 'inkgenius-cache-v2';

// Pre-cache the main app shell and critical fonts.
// Other assets will be cached dynamically on first request.
const URLS_TO_CACHE = [
  '/',
  '/index.html',
  'https://fonts.googleapis.com/css2?family=Cinzel:wght@700&family=Inter:wght@400;500;600;700;800&display=swap',
];

// On install, pre-cache the app shell.
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache and caching app shell');
        return cache.addAll(URLS_TO_CACHE);
      })
  );
});

// On activation, clean up old caches.
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// On fetch, use a cache-first strategy.
self.addEventListener('fetch', event => {
  // Let the browser handle non-GET requests.
  if (event.request.method !== 'GET') {
    return;
  }
  
  const url = new URL(event.request.url);
  
  // Don't cache Google authentication scripts or our own API calls.
  if (url.hostname === 'accounts.google.com' || url.pathname.startsWith('/api')) {
    event.respondWith(fetch(event.request));
    return;
  }

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      // Try to get the resource from the cache.
      const cachedResponse = await cache.match(event.request);
      
      // Return the cached response if found.
      if (cachedResponse) {
        return cachedResponse;
      }
      
      // If not in cache, fetch it from the network.
      try {
        const networkResponse = await fetch(event.request);
        
        // Cache the new response if it's a valid one.
        // We clone it because a response can be consumed only once.
        if (networkResponse && networkResponse.status === 200) {
            cache.put(event.request, networkResponse.clone());
        }

        // And return the network response to the browser.
        return networkResponse;
      } catch (error) {
        console.error('Service Worker fetch failed:', error);
        // This is where you could return a fallback offline page if you had one.
        throw error;
      }
    })
  );
});
