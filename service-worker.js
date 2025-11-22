
const CACHE_NAME = 'planet-math-v3'; // Incremented version
const URLS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json'
];

// Install event
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        return cache.addAll(URLS_TO_CACHE);
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Fetch event
self.addEventListener('fetch', event => {
  const requestUrl = new URL(event.request.url);

  // 1. API/Content JSON requests -> Network First with Cache Fallback
  if (requestUrl.pathname.endsWith('.json')) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          // Check if we received a valid response (OK status)
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }
          // Only cache valid 200 responses
          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseToCache);
          });
          return response;
        })
        .catch(() => {
          // If network fails, try to serve from cache
          return caches.match(event.request);
        })
    );
    return;
  }

  // 2. Navigation requests (HTML) -> Network First, then Cache, then Fallback to index.html (SPA)
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then(response => {
            return response || caches.match('/index.html');
        })
        .catch(() => {
          return caches.match(event.request)
            .then(response => {
                if (response) return response;
                return caches.match('/index.html');
            });
        })
    );
    return;
  }

  // 3. Assets (JS, CSS, Images) -> Cache First, falling back to network
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response;
        }
        return fetch(event.request).catch(err => {
            // Return nothing (undefined) or a placeholder if needed, 
            // essentially suppressing the "Uncaught" error in console for assets
            console.log('Fetch failed for asset:', event.request.url);
        });
      })
  );
});
