// Service worker de Taller Eléctrico: red primero con copia de respaldo, así las
// actualizaciones llegan solas y sin señal (el taller no siempre tiene) se usa lo último guardado.
const VERSION = 'te-v60';
const LETRAS = 'te-letras'; // aparte, para no perderlas en cada versión
const CORE = [
  './', 'index.html', 'app.css', 'manifest.webmanifest', 'js/app.js',
  'conocimiento/formato.js', 'conocimiento/modelos.js', 'conocimiento/circuitos.js', 'conocimiento/circuitos-armados.js',
  'conocimiento/componentes.js', 'conocimiento/mediciones.js', 'conocimiento/normas.js', 'js/diagrama.js', 'js/escaner.js', 'conocimiento/vin.js', 'js/nhtsa.js', 'conocimiento/vin-confirmados.js', 'js/levantados.js', 'js/editor.js', 'js/electrico.js', 'js/asistente.js', 'js/distribucion.js', 'js/diagramas.js', 'js/subir.js', 'js/hoja.js', 'js/leer-foto.js', 'conocimiento/ficha.js', 'conocimiento/vin-modelos.js',
  'icons/icon-192.png', 'icons/logo.png', 'datos/fusibles.json', 'datos/obd2.json', 'datos/catalogo.json', 'datos/modelos-chile.json', 'conocimiento/codigos.js', 'conocimiento/fichas.js', 'js/clientes.js', 'js/clientes-vista.js', 'js/nube.js', 'js/foto-codigos.js', 'js/nube-config.js', 'js/cuenta-vista.js', 'js/patentes.js', 'vendor/firebase/firebase.js', 'conocimiento/alias-modelos.js', 'js/colores.js', 'js/visor-pdf.js', 'js/pdf-geometria.js', 'js/pdf-interactivo.js', 'js/revision-cables.js', 'js/mediciones-taller.js', 'js/conexiones-vista.js', 'js/ingles-taller.js', 'js/carpeta.js',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== LETRAS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const origen = new URL(req.url).origin;
  if (/^https:\/\/fonts\.(googleapis|gstatic)\.com$/.test(origen)) { // letras: no cambian, se usa la copia si existe
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(n => { if (n.ok || n.type === 'opaque') { const c2 = n.clone(); caches.open(LETRAS).then(c => c.put(req, c2)); } return n; })));
    return;
  }
  if (origen !== location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then(r => { // se pregunta siempre si cambió: no mezclar archivos de dos versiones
      if (r.ok) { const copia = r.clone(); caches.open(VERSION).then(c => c.put(req, copia)); }
      return r;
    }).catch(() => caches.match(req).then(r => r || (req.mode === 'navigate' ? caches.match('index.html') : Response.error())))
  );
});
