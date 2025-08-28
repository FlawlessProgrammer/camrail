// Service Worker for Offline Capability
const CACHE_NAME = 'camrail-v1';
const STATIC_CACHE = 'camrail-static-v1';
const DYNAMIC_CACHE = 'camrail-dynamic-v1';

// Files to cache for offline use
const STATIC_FILES = [
    '/',
    '/static/css/style.css',
    '/static/js/app.js',
    '/search',
    '/login',
    '/register',
    'https://cdn.tailwindcss.com',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'
];

// API endpoints to cache
const API_ENDPOINTS = [
    '/api/stations'
];

// Install event - cache static files
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(STATIC_CACHE)
            .then(cache => {
                console.log('Caching static files');
                return cache.addAll(STATIC_FILES);
            })
            .catch(error => {
                console.error('Error caching static files:', error);
            })
    );
    self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
                        console.log('Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    self.clients.claim();
});

// Fetch event - serve from cache when offline
self.addEventListener('fetch', event => {
    const { request } = event;
    
    // Skip non-GET requests
    if (request.method !== 'GET') {
        return;
    }
    
    // Handle API requests
    if (request.url.includes('/api/')) {
        event.respondWith(
            fetch(request)
                .then(response => {
                    // Cache successful API responses
                    if (response.status === 200) {
                        const responseClone = response.clone();
                        caches.open(DYNAMIC_CACHE)
                            .then(cache => {
                                cache.put(request, responseClone);
                            });
                    }
                    return response;
                })
                .catch(() => {
                    // Return cached version when offline
                    return caches.match(request)
                        .then(cachedResponse => {
                            if (cachedResponse) {
                                // Add offline indicator to response
                                const offlineResponse = cachedResponse.clone();
                                return offlineResponse.json().then(data => {
                                    data._offline = true;
                                    return new Response(JSON.stringify(data), {
                                        status: 200,
                                        statusText: 'OK (Cached)',
                                        headers: {
                                            'Content-Type': 'application/json'
                                        }
                                    });
                                });
                            }
                            
                            // Return offline message for uncached API requests
                            return new Response(JSON.stringify({
                                success: false,
                                message: 'This feature requires an internet connection',
                                offline: true
                            }), {
                                status: 503,
                                statusText: 'Service Unavailable',
                                headers: {
                                    'Content-Type': 'application/json'
                                }
                            });
                        });
                })
        );
        return;
    }
    
    // Handle static files and pages
    event.respondWith(
        caches.match(request)
            .then(cachedResponse => {
                if (cachedResponse) {
                    return cachedResponse;
                }
                
                return fetch(request)
                    .then(response => {
                        // Don't cache non-successful responses
                        if (!response || response.status !== 200 || response.type !== 'basic') {
                            return response;
                        }
                        
                        // Cache the response
                        const responseToCache = response.clone();
                        caches.open(DYNAMIC_CACHE)
                            .then(cache => {
                                cache.put(request, responseToCache);
                            });
                        
                        return response;
                    })
                    .catch(() => {
                        // Return offline page for navigation requests
                        if (request.mode === 'navigate') {
                            return caches.match('/').then(cachedHome => {
                                return cachedHome || new Response(
                                    createOfflinePage(),
                                    {
                                        headers: { 'Content-Type': 'text/html' }
                                    }
                                );
                            });
                        }
                        
                        // Return empty response for other requests
                        return new Response('', { status: 408, statusText: 'Request Timeout' });
                    });
            })
    );
});

// Handle background sync for offline bookings
self.addEventListener('sync', event => {
    if (event.tag === 'background-sync') {
        event.waitUntil(syncOfflineBookings());
    }
});

async function syncOfflineBookings() {
    try {
        // Get offline bookings from IndexedDB or localStorage
        const offlineBookings = await getOfflineBookings();
        
        for (const booking of offlineBookings) {
            try {
                const response = await fetch('/api/book/ticket', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(booking.data)
                });
                
                if (response.ok) {
                    // Remove synced booking
                    await removeOfflineBooking(booking.id);
                    
                    // Notify user
                    self.registration.showNotification('Booking Synced', {
                        body: 'Your offline booking has been processed successfully',
                        icon: '/static/images/icon-192.png',
                        badge: '/static/images/badge-72.png',
                        tag: 'booking-sync'
                    });
                }
            } catch (error) {
                console.error('Error syncing booking:', error);
            }
        }
    } catch (error) {
        console.error('Error in background sync:', error);
    }
}

// Handle push notifications
self.addEventListener('push', event => {
    const options = {
        body: event.data ? event.data.text() : 'New notification from CamRail',
        icon: '/static/images/icon-192.png',
        badge: '/static/images/badge-72.png',
        vibrate: [100, 50, 100],
        data: {
            dateOfArrival: Date.now(),
            primaryKey: '1'
        },
        actions: [
            {
                action: 'explore',
                title: 'View Details',
                icon: '/static/images/checkmark.png'
            },
            {
                action: 'close',
                title: 'Close',
                icon: '/static/images/xmark.png'
            }
        ]
    };
    
    event.waitUntil(
        self.registration.showNotification('CamRail', options)
    );
});

// Handle notification clicks
self.addEventListener('notificationclick', event => {
    event.notification.close();
    
    if (event.action === 'explore') {
        event.waitUntil(
            clients.openWindow('/dashboard')
        );
    }
});

// Utility functions
function createOfflinePage() {
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Offline - CamRail</title>
            <style>
                body { 
                    font-family: system-ui, -apple-system, sans-serif; 
                    text-align: center; 
                    padding: 2rem; 
                    background: #f3f4f6;
                }
                .offline-container {
                    max-width: 400px;
                    margin: 0 auto;
                    padding: 2rem;
                    background: white;
                    border-radius: 8px;
                    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                }
                .icon { font-size: 4rem; margin-bottom: 1rem; color: #6B7280; }
                h1 { color: #1F2937; margin-bottom: 1rem; }
                p { color: #6B7280; margin-bottom: 2rem; }
                .btn {
                    background: #1E40AF;
                    color: white;
                    padding: 0.75rem 1.5rem;
                    border: none;
                    border-radius: 0.5rem;
                    cursor: pointer;
                    text-decoration: none;
                    display: inline-block;
                }
            </style>
        </head>
        <body>
            <div class="offline-container">
                <div class="icon">📡</div>
                <h1>You're Offline</h1>
                <p>Check your internet connection and try again.</p>
                <button class="btn" onclick="window.location.reload()">Try Again</button>
            </div>
        </body>
        </html>
    `;
}

async function getOfflineBookings() {
    // Simplified - in production would use IndexedDB
    return [];
}

async function removeOfflineBooking(id) {
    // Simplified - in production would remove from IndexedDB
    return Promise.resolve();
}

// Cache management
setInterval(() => {
    // Clean old cache entries periodically
    caches.open(DYNAMIC_CACHE).then(cache => {
        cache.keys().then(requests => {
            requests.forEach(request => {
                // Remove cache entries older than 24 hours
                cache.match(request).then(response => {
                    const cacheDate = new Date(response.headers.get('date'));
                    const now = new Date();
                    const oneDay = 24 * 60 * 60 * 1000;
                    
                    if (now - cacheDate > oneDay) {
                        cache.delete(request);
                    }
                });
            });
        });
    });
}, 60 * 60 * 1000); // Run every hour