// Service worker de Taller Eléctrico: la app abre siempre desde la copia guardada en el equipo, completa y
// de una sola versión, sin esperar a la red. Una versión nueva se baja entera aparte y espera a que
// js/app.js la active (al abrir, o cuando el mecánico toca "Actualizar"): nunca se mezclan dos versiones.
const VERSION = 'te-v127';
const LETRAS = 'te-letras'; // aparte, para no perderlas en cada versión
const CORE = [
  './', 'index.html', 'app.css', 'manifest.webmanifest', 'js/app.js',
  'conocimiento/formato.js', 'conocimiento/empaque.js', 'conocimiento/modelos.js', 'conocimiento/modelos-mas.js', 'conocimiento/circuitos.js', 'conocimiento/circuitos-armados.js', 'conocimiento/circuitos-mas.js', 'conocimiento/simular.js', 'js/vivo.js', 'js/conector.js', 'conocimiento/autos.js', 'conocimiento/autos/accent-rb.js', 'conocimiento/autos/accent-rb-carroceria.js', 'conocimiento/autos/accent-rb-luces.js', 'conocimiento/autos/accent-rb-confort.js', 'conocimiento/autos/accent-rb-interior.js', 'conocimiento/autos/sail.js', 'conocimiento/autos/sail-carroceria.js', 'conocimiento/autos/grand-i10.js', 'conocimiento/autos/grand-i10-10.js', 'conocimiento/autos/grand-i10-fusibles.js', 'conocimiento/autos/grand-i10-cajas.js', 'conocimiento/autos/sail-cajas.js', 'conocimiento/autos/cajas.js', 'js/caja.js', 'conocimiento/autos/grand-i10-carroceria.js', 'conocimiento/autos/grand-i10-luces.js', 'conocimiento/autos/grand-i10-mas.js', 'conocimiento/autos/grand-i10-puertas.js', 'conocimiento/autos/grand-i10-opcional.js', 'conocimiento/autos/grand-i10-2013.js', 'conocimiento/autos/grand-i10-2013-modulo.js', 'conocimiento/autos/grand-i10-resto.js', 'conocimiento/autos/grand-i10-enchufes.js', 'conocimiento/autos/grand-i10-masas.js', 'js/piezas.js', 'js/avisos.js', 'js/viaje.js', 'js/fotos-auto.js', 'js/fotos-vista.js', 'js/foto-lugar.js', 'js/ver-enchufe.js', 'js/auto3d.js', 'js/auto3d-dibujos.js', 'js/auto3d-sail.js', 'js/auto3d-sail-cabina.js', 'js/auto3d-accent.js', 'js/auto3d-accent-cabina.js', 'js/onda.js', 'conocimiento/autos/sail-ondas.js', 'conocimiento/autos/accent-rb-ondas.js', 'js/auto3d-piezas.js', 'conocimiento/autos/grand-i10-3d.js', 'conocimiento/autos/accent-rb-3d.js', 'conocimiento/autos/sail-3d.js', 'conocimiento/autos-3d.js', 'conocimiento/molde-3d.js', 'vendor/three/three.js',
  'conocimiento/componentes.js', 'conocimiento/entre-anios.js', 'icons/grand-i10-2013.webp', 'icons/grand-i10-2018.webp', 'conocimiento/mediciones.js', 'conocimiento/normas.js', 'js/diagrama.js', 'js/escaner.js', 'conocimiento/vin.js', 'js/nhtsa.js', 'conocimiento/vin-confirmados.js', 'js/levantados.js', 'js/editor.js', 'js/electrico.js', 'js/asistente.js', 'js/distribucion.js', 'js/diagramas.js', 'js/subir.js', 'js/hoja.js', 'js/imprimir.js', 'js/leer-foto.js', 'conocimiento/ficha.js', 'conocimiento/vin-modelos.js',
  'icons/icon-192.png', 'icons/logo.png', 'datos/fusibles.json', 'datos/obd2.json', 'datos/catalogo.json', 'datos/modelos-chile.json', 'conocimiento/codigos.js', 'conocimiento/fichas.js', 'js/clientes.js', 'js/clientes-vista.js', 'js/nube.js', 'js/foto-codigos.js', 'js/nube-config.js', 'js/cuenta-vista.js', 'js/patentes.js', 'vendor/firebase/firebase.js', 'conocimiento/alias-modelos.js', 'js/colores.js', 'js/visor-pdf.js', 'js/pdf-geometria.js', 'js/pdf-interactivo.js', 'js/revision-cables.js', 'js/mediciones-taller.js', 'js/conexiones-vista.js', 'js/ingles-taller.js', 'js/carpeta.js',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))));
});
self.addEventListener('message', e => { if (e.data === 'activar') self.skipWaiting(); });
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
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    const guardado = req.mode === 'navigate' ? await c.match('index.html') : await c.match(req, { ignoreSearch: true });
    if (guardado) return guardado;
    try { // lo que no viene en la lista (logos, lector de PDF…) se guarda la primera vez que se usa
      const r = await fetch(req);
      if (r.ok && r.status === 200) c.put(req, r.clone());
      return r;
    } catch { return Response.error(); }
  })());
});
