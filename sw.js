// Service worker de Taller Eléctrico: red primero con copia de respaldo, así las
// actualizaciones llegan solas y sin señal (el taller no siempre tiene) se usa lo último guardado.
const VERSION = 'te-v20';
const CORE = [
  './', 'index.html', 'app.css', 'manifest.webmanifest', 'js/app.js',
  'conocimiento/formato.js', 'conocimiento/modelos.js', 'conocimiento/circuitos.js',
  'conocimiento/componentes.js', 'conocimiento/mediciones.js', 'conocimiento/normas.js', 'js/diagrama.js', 'js/escaner.js', 'conocimiento/vin.js', 'js/nhtsa.js', 'conocimiento/vin-confirmados.js', 'js/levantados.js', 'js/editor.js', 'js/electrico.js', 'js/asistente.js', 'js/distribucion.js', 'js/diagramas.js', 'js/subir.js', 'js/hoja.js', 'js/leer-foto.js', 'conocimiento/ficha.js', 'conocimiento/vin-modelos.js',
  'icons/icon-192.png', 'icons/logo.png', 'datos/fusibles.json',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(r => {
      if (r.ok) { const copia = r.clone(); caches.open(VERSION).then(c => c.put(req, copia)); }
      return r;
    }).catch(() => caches.match(req).then(r => r || (req.mode === 'navigate' ? caches.match('index.html') : Response.error())))
  );
});
