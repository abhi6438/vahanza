// Clean-up worker. The old VahanAdda app installed an offline copy (service worker) at /sw.js.
// Browsers keep checking this file; this version deletes the old caches, removes itself and
// reloads open tabs, so returning visitors see the new website instead of the old app.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.map((k) => caches.delete(k)))
    await self.registration.unregister()
    const tabs = await self.clients.matchAll({ type: 'window' })
    tabs.forEach((tab) => tab.navigate(tab.url))
  })())
})
