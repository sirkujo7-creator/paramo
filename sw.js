/* =====================================================================
   SIN INTERNET — en el páramo no hay señal, y el juego tampoco la necesita.
   Todo pedido al mismo sitio se responde desde la caché si ya está, y se
   actualiza por detrás cuando hay red: lo nuevo aparece la vez siguiente.
   La lista completa (offline.json) la guarda la página al arrancar.
   ===================================================================== */
const CACHE = 'paramo-v1';
const NUCLEO = ['./', 'index.html', 'manifest.webmanifest', 'offline.json'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(NUCLEO)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const guardada = await c.match(r, { ignoreSearch: true });
    const red = fetch(r).then(resp => {
      if (resp && resp.ok && resp.type === 'basic') c.put(r.url.split('?')[0], resp.clone());
      return resp;
    }).catch(() => null);
    if (guardada) { e.waitUntil(red); return guardada; }
    return (await red) || new Response('', { status: 504, statusText: 'Sin conexión' });
  }));
});
