const CACHE = 'aegis-app-v1'
const SHELL = ['/', '/home.css', '/favicon.svg', '/manifest.webmanifest', '/app-icon.svg']

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)))
  self.skipWaiting()
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names.filter(name => name.startsWith('aegis-app-') && name !== CACHE).map(name => caches.delete(name)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return

  event.respondWith((async () => {
    const cache = await caches.open(CACHE)
    try {
      const response = await fetch(request)
      if (response.ok) event.waitUntil(cache.put(request, response.clone()))
      return response
    } catch (error) {
      const cached = await cache.match(request) || (request.mode === 'navigate' && await cache.match('/play'))
      if (cached) return cached
      throw error
    }
  })())
})
