const CACHE_NAME = 'coffee-planner-v1';
const urlsToCache = [
  '/Coffee_planer/',
  '/Coffee_planer/index.html',
  '/Coffee_planer/style.css',
  '/Coffee_planer/script.js',
  '/Coffee_planer/manifest.json',
  '/Coffee_planer/icon_1.png',
  '/Coffee_planer/icon_2.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Кэширование файлов');
        return cache.addAll(urlsToCache);
      })
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response;
        }
        return fetch(event.request);
      })
  );
});

self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(keyList => {
      return Promise.all(keyList.map(key => {
        if (cacheWhitelist.indexOf(key) === -1) {
          console.log('Удаление старого кэша:', key);
          return caches.delete(key);
        }
      }));
    })
  );
});