import { precacheAndRoute } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { CacheFirst, NetworkFirst, StaleWhileRevalidate } from 'workbox-strategies';
import { ExpirationPlugin } from 'workbox-expiration';

// Precache assets (injected by Webpack via workbox-webpack-plugin)
precacheAndRoute(self.__WB_MANIFEST || [], {
  ignoreURLParametersMatching: [/.*/],
});

// Cache story images (exclude .blob)
registerRoute(
  ({ url }) =>
    url.origin === 'https://story-api.dicoding.dev' &&
    url.pathname.startsWith('/images/stories/') &&
    !url.pathname.includes('.blob'),
  new CacheFirst({
    cacheName: 'images',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 200,
        maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
      }),
    ],
  })
);

// Cache other images (png, jpg, jpeg, svg, gif)
registerRoute(
  /\.(?:png|jpg|jpeg|svg|gif)$/,
  new CacheFirst({
    cacheName: 'images',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 200,
        maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
      }),
    ],
  })
);

// Cache manifest.json
registerRoute(
  ({ url }) => url.pathname === '/manifest.json',
  new CacheFirst({
    cacheName: 'app-assets',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 10,
        maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
      }),
    ],
  })
);

// Cache offline.html
registerRoute(
  ({ url }) => url.pathname === '/offline.html',
  new CacheFirst({
    cacheName: 'app-assets',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 10,
        maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
      }),
    ],
  })
);

// Cache map tiles
registerRoute(
  /^https:\/\/[a-c]\.tile\.openstreetmap\.org\/.*\.png/,
  new CacheFirst({
    cacheName: 'map-tiles',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 300,
        maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
      }),
    ],
  })
);

// Cache stories API (NetworkFirst)
registerRoute(
  /^https:\/\/story-api\.dicoding\.dev\/v1\/stories(?:\?.*)?$/,
  new NetworkFirst({
    cacheName: 'api-stories',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 50,
        maxAgeSeconds: 60 * 60 * 24 * 7, // 7 days
      }),
    ],
    networkTimeoutSeconds: 5,
  })
);

// Cache story details API
registerRoute(
  /^https:\/\/story-api\.dicoding\.dev\/v1\/stories\/.+/,
  new NetworkFirst({
    cacheName: 'api-story-details',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 50,
        maxAgeSeconds: 60 * 60 * 24, // 1 day
      }),
    ],
    networkTimeoutSeconds: 5,
  })
);

// Cache other APIs
registerRoute(
  /^https:\/\/story-api\.dicoding\.dev\/v1\/(?!stories).*/,
  new NetworkFirst({
    cacheName: 'api-other',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 50,
        maxAgeSeconds: 60 * 60 * 24, // 1 day
      }),
    ],
    networkTimeoutSeconds: 5,
  })
);

// Cache scripts and styles
registerRoute(
  ({ request }) => request.destination === 'script' || request.destination === 'style',
  new StaleWhileRevalidate({
    cacheName: 'app-assets',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 50,
        maxAgeSeconds: 60 * 60 * 24 * 7, // 7 days
      }),
    ],
  })
);

// Cache documents (navigateFallback for offline)
registerRoute(
  ({ request }) => request.mode === 'navigate',
  new NetworkFirst({
    cacheName: 'html-pages',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 10,
        maxAgeSeconds: 60 * 60 * 24, // 1 day
      }),
    ],
    networkTimeoutSeconds: 5,
  })
);

// Cache Leaflet assets
registerRoute(
  ({ url }) => url.origin === 'https://unpkg.com' || url.pathname.includes('leaflet'),
  new CacheFirst({
    cacheName: 'external-assets',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 20,
        maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
      }),
    ],
  })
);

// Install event
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing...');
  event.waitUntil(self.skipWaiting());
});

// Activate event
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating...');
  const expectedCaches = [
    'html-pages',
    'app-assets',
    'images',
    'map-tiles',
    'api-stories',
    'api-story-details',
    'api-other',
    'external-assets',
  ];
  event.waitUntil(
    Promise.all([
      self.clients.claim(),
      caches.keys().then((cacheNames) => {
        return Promise.all(
          cacheNames.map((name) => {
            if (!expectedCaches.includes(name)) {
              console.log('Deleting old cache:', name);
              return caches.delete(name);
            }
          })
        );
      }),
    ])
  );
});

// Push event
self.addEventListener('push', (event) => {
  console.log('Service Worker: Push event received');
  let notificationPayload = {
    title: 'Recap',
    options: {
      body: 'Ada cerita baru untukmu!',
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      data: { url: '/#/' },
    },
  };

  try {
    if (event.data) {
      const rawData = event.data.text();
      console.log('Raw push data:', rawData);
      const parsedData = JSON.parse(rawData);
      notificationPayload.title = parsedData.title || notificationPayload.title;
      notificationPayload.options.body = parsedData.options?.body || notificationPayload.options.body;
      notificationPayload.options.icon = parsedData.options?.icon || notificationPayload.options.icon;
      notificationPayload.options.badge = parsedData.options?.badge || notificationPayload.options.badge;
      notificationPayload.options.data = parsedData.options?.data || notificationPayload.options.data;
    }
  } catch (error) {
    console.error('SW: Error processing push data:', error);
    notificationPayload.options.body = 'Pesan push tidak valid';
  }

  event.waitUntil(
    self.registration.showNotification(notificationPayload.title, notificationPayload.options)
  );
});

// Notification click event
self.addEventListener('notificationclick', (event) => {
  console.log('Service Worker: Notification clicked');
  event.notification.close();
  event.waitUntil(clients.openWindow(event.notification.data.url || '/'));
});

// Debug fetch events
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.url.startsWith('https://story-api.dicoding.dev/images/stories/')) {
    if (request.url.includes('.blob')) {
      console.warn(`Workbox: Skipping fetch for invalid .blob URL: ${request.url}`);
      return;
    }
    console.log(`Workbox: Fetching image ${request.url}`);
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        if (cachedResponse) {
          console.log(`Workbox: Serving cached image ${request.url}`);
          return cachedResponse;
        }
        return fetch(request).catch(() => {
          console.error(`Workbox: Failed to fetch image ${request.url}`);
          return caches.match('/icons/icon-192.png');
        });
      })
    );
  } else if (request.url.endsWith('/manifest.json')) {
    console.log(`Workbox: Fetching manifest ${request.url}`);
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        if (cachedResponse) {
          console.log(`Workbox: Serving cached manifest ${request.url}`);
          return cachedResponse;
        }
        return fetch(request).catch(() => {
          console.error(`Workbox: Failed to fetch manifest ${request.url}`);
          return new Response(JSON.stringify({ error: 'Manifest unavailable offline' }), {
            headers: { 'Content-Type': 'application/json' },
          });
        });
      })
    );
  } else if (request.mode === 'navigate' && !request.url.includes('/api/')) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }
        return fetch(request).catch(() => {
          return caches.match('/offline.html');
        });
      })
    );
  }
});