// Service Worker for SokarManagement
// Enables offline functionality and improves performance

const CACHE_NAME = 'sokar-v1';
const urlsToCache = [
    '/',
    '/index.html',
    '/css/style.css',
    '/css/responsive.css',
    '/css/animations.css',
    '/css/variables.css',
    '/js/app.js',
    '/js/language.js',
    '/js/products.js',
    '/js/cart.js',
    '/js/animations.js',
    '/js/complete-system.js',
    '/assets/programs/ccboot.png',
    '/assets/programs/ccdisk.png',
    '/assets/programs/smartlaunch.png',
    '/assets/programs/gizmo.png',
    '/assets/programs/pc-games.png'
];

// Install Service Worker
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Opened cache');
                return cache.addAll(urlsToCache);
            })
            .catch(error => console.log('Cache opening failed:', error))
    );
    self.skipWaiting();
});

// Fetch event - serve from cache when offline
self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET') {
        return;
    }

    event.respondWith(
        caches.match(event.request)
            .then(response => {
                // Cache hit - return response
                if (response) {
                    return response;
                }

                return fetch(event.request).then(response => {
                    // Check if valid response
                    if (!response || response.status !== 200 || response.type === 'error') {
                        return response;
                    }

                    // Clone the response
                    const responseToCache = response.clone();

                    caches.open(CACHE_NAME)
                        .then(cache => {
                            cache.put(event.request, responseToCache);
                        });

                    return response;
                });
            })
            .catch(error => {
                console.log('Fetch failed; returning offline page:', error);
                // Return a custom offline page if needed
                return new Response('You are offline', {
                    status: 503,
                    statusText: 'Service Unavailable',
                    headers: new Headers({
                        'Content-Type': 'text/plain'
                    })
                });
            })
    );
});

// Activate Service Worker
self.addEventListener('activate', event => {
    const cacheWhitelist = [CACHE_NAME];

    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheWhitelist.indexOf(cacheName) === -1) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );

    self.clients.claim();
});

// Handle background sync (optional - for offline form submissions)
self.addEventListener('sync', event => {
    if (event.tag === 'sync-orders') {
        event.waitUntil(
            // Sync pending orders when back online
            self.clients.matchAll().then(clients => {
                clients.forEach(client => {
                    client.postMessage({
                        type: 'SYNC_ORDERS',
                        message: 'Back online - syncing orders'
                    });
                });
            })
        );
    }
});