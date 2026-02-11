
const CACHE_NAME = 'eqtl-campo-v1.9';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  'https://cdn.tailwindcss.com',
  'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap'
];

self.addEventListener('install', (event) => {
  console.log('[SW] Installing service worker...');
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Caching app shell');
      return cache.addAll(ASSETS_TO_CACHE).catch(err => {
        console.error('[SW] Failed to cache:', err);
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Estratégia OFFLINE FIRST - Serve do cache primeiro para funcionar offline
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  // Não cachear chamadas para APIs externas
  if (event.request.url.includes('supabase.co') || 
      event.request.url.includes('wa.me') ||
      event.request.url.includes('api.whatsapp')) {
    event.respondWith(
      fetch(event.request).catch(() => {
        // Retorna uma resposta vazia se offline e API falhar
        return new Response('{"offline": true}', {
          headers: { 'Content-Type': 'application/json' }
        });
      })
    );
    return;
  }

  // Para navegação (HTML) - Cache First com Network Fallback
  if (event.request.mode === 'navigate' || event.request.destination === 'document') {
    event.respondWith(
      caches.match('./index.html')
        .then((cachedResponse) => {
          if (cachedResponse) {
            // Tenta atualizar em background
            fetch(event.request)
              .then((networkResponse) => {
                if (networkResponse && networkResponse.status === 200) {
                  caches.open(CACHE_NAME).then((cache) => {
                    cache.put('./index.html', networkResponse.clone());
                  });
                }
              })
              .catch(() => {});
            
            return cachedResponse;
          }
          
          // Se não tem no cache, busca da rede
          return fetch(event.request)
            .then((networkResponse) => {
              if (networkResponse && networkResponse.status === 200) {
                const copy = networkResponse.clone();
                caches.open(CACHE_NAME).then((cache) => {
                  cache.put('./index.html', copy);
                });
              }
              return networkResponse;
            });
        })
        .catch(() => {
          // Fallback final
          return caches.match('./index.html');
        })
    );
    return;
  }

  // Para todos os outros recursos - Cache First
  event.respondWith(
    caches.match(event.request)
      .then((cachedResponse) => {
        if (cachedResponse) {
          // Retorna do cache e atualiza em background
          fetch(event.request)
            .then((networkResponse) => {
              if (networkResponse && networkResponse.status === 200) {
                caches.open(CACHE_NAME).then((cache) => {
                  cache.put(event.request, networkResponse.clone());
                });
              }
            })
            .catch(() => {});
          
          return cachedResponse;
        }

        // Se não tem no cache, busca da rede
        return fetch(event.request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              const copy = networkResponse.clone();
              caches.open(CACHE_NAME).then((cache) => {
                cache.put(event.request, copy);
              });
            }
            return networkResponse;
          });
      })
      .catch(() => {
        // Fallback offline para recursos
        return caches.match(event.request);
      })
  );
});
