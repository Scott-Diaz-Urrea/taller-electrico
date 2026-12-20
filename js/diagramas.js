// Diagramas subidos por el taller (PDF o fotos), de cualquier vehículo. Se guardan en
// este equipo con IndexedDB: localStorage no alcanza para archivos. Dos almacenes:
//   diagramas: { id, titulo, sistema, marca, modelo, anios, version, motor, traccion,
//                carroceria, transmision, vin, origen, notas,
//                archivos:[{id, nombre, tipo, tam}], creado, modificado }
//   archivos:  { id, blob }
// No se publican ni se envían a ninguna parte. Cada registro lleva id único y fecha de
// modificación para poder sincronizarlo más adelante con una base de datos en la nube.
export const MAX_ARCHIVO = 60 * 1024 * 1024;
export const ORIGENES = {
  taller: 'Dibujado o medido en el taller',
  propietario: 'Manual del propietario',
  servicio: 'Manual de servicio del fabricante',
  suscripcion: 'Suscripción o acceso comprado',
  otro: 'Otro origen',
  nose: 'No sé',
};
const CAMPOS = { titulo: 80, sistema: 60, marca: 30, modelo: 40, anios: 20, version: 80, motor: 40, traccion: 20,
  carroceria: 40, transmision: 20, vin: 17, origen: 20, notas: 600 };
// Datos de la versión en una línea: "Durango Pursuit · 5.7L (VIN T) · AWD".
export const textoVersion = d => [d.version, d.motor && !String(d.version || '').includes(String(d.motor).split(' ')[0]) ? d.motor : '',
  d.traccion && !String(d.version || '').includes(d.traccion) ? d.traccion : '', d.carroceria, d.transmision].filter(Boolean).join(' · ');

let bd = null;
function abrir() {
  return bd || (bd = new Promise((ok, mal) => {
    const r = indexedDB.open('taller_diagramas', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('diagramas', { keyPath: 'id' }); r.result.createObjectStore('archivos', { keyPath: 'id' }); };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => { bd = null; mal(r.error); };
  }));
}
const pedir = r => new Promise((ok, mal) => { r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); });
const terminar = tx => new Promise((ok, mal) => { tx.oncomplete = () => ok(); tx.onabort = tx.onerror = () => mal(tx.error); });

// Copia en memoria de los datos (sin los archivos) para pintar listas sin esperar.
let LISTA = [];
export let diagramasError = false;
export async function cargarDiagramas() {
  try { LISTA = await pedir((await abrir()).transaction('diagramas').objectStore('diagramas').getAll()); diagramasError = false; }
  catch { LISTA = []; diagramasError = true; }
  return LISTA;
}
// Diagramas que están en la carpeta del equipo (js/carpeta.js): se listan junto a los
// guardados, pero sus archivos se leen de la carpeta al abrirlos. Si uno también se
// importó a Guardados, manda el importado.
let EXTERNOS = [], blobDeCarpeta = null;
export function registrarExternos(xs, lector) { EXTERNOS = xs; if (lector) blobDeCarpeta = lector; }
export const listarDiagramas = () => {
  const ids = new Set(LISTA.map(d => d.id));
  return [...LISTA, ...EXTERNOS.filter(d => !ids.has(d.id))].sort((a, b) => (b.modificado || '').localeCompare(a.modificado || ''));
};
export const obtenerDiagrama = id => LISTA.find(d => d.id === id) || EXTERNOS.find(d => d.id === id) || null;
export async function blobDe(idArchivo) {
  let r = null;
  try { r = await pedir((await abrir()).transaction('archivos').objectStore('archivos').get(idArchivo)); } catch { /* sin IndexedDB */ }
  if (r) return r.blob;
  return blobDeCarpeta ? blobDeCarpeta(idArchivo) : null;
}

const azar = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const nuevoIdArchivo = () => 'a-' + azar();
const conexionesValidas = c => !!c && typeof c === 'object' && Array.isArray(c.componentes) && Array.isArray(c.cables) && c.cables.length < 20000;
const limpiar = d => Object.fromEntries(Object.entries(CAMPOS).map(([k, n]) => [k, String(d[k] ?? '').trim().slice(0, n)]));

// El tipo se decide por el contenido y no por el nombre: solo PDF e imágenes.
export async function tipoReal(blob) {
  const b = new Uint8Array(await blob.slice(0, 1024).arrayBuffer());
  const t = String.fromCharCode(...b);
  if (t.includes('%PDF-')) return 'application/pdf';
  if (b[0] === 0xFF && b[1] === 0xD8) return 'image/jpeg';
  if (t.startsWith('\x89PNG')) return 'image/png';
  if (t.startsWith('RIFF') && t.slice(8, 12) === 'WEBP') return 'image/webp';
  if (t.startsWith('GIF8')) return 'image/gif';
  return null;
}

// archivos: [{id, nombre, blob}] en el orden de las páginas.
export async function guardarDiagrama(datos, archivos) {
  const antes = datos.id ? obtenerDiagrama(datos.id) : null;
  const ahora = new Date().toISOString();
  const d = {
    id: datos.id || 'd-' + azar(), ...limpiar(datos),
    // Componentes y cables leídos del PDF (herramientas/conexiones_pdf.py); se conservan al editar los datos.
    ...(conexionesValidas(datos.conexiones) ? { conexiones: datos.conexiones } : conexionesValidas(antes?.conexiones) ? { conexiones: antes.conexiones } : {}),
    archivos: archivos.map(a => ({ id: a.id, nombre: String(a.nombre || 'archivo').slice(0, 120), tipo: a.blob.type, tam: a.blob.size })),
    creado: datos.creado || antes?.creado || ahora, modificado: datos.modificado || ahora,
  };
  const tx = (await abrir()).transaction(['diagramas', 'archivos'], 'readwrite');
  const fin = terminar(tx);
  for (const v of antes?.archivos || []) if (!archivos.some(a => a.id === v.id)) tx.objectStore('archivos').delete(v.id);
  for (const a of archivos) tx.objectStore('archivos').put({ id: a.id, blob: a.blob });
  tx.objectStore('diagramas').put(d);
  await fin;
  navigator.storage?.persist?.().catch(() => {}); // pide al navegador no borrar los archivos por falta de espacio
  await cargarDiagramas();
  return d;
}
export async function borrarDiagrama(id) {
  const d = obtenerDiagrama(id); if (!d) return;
  const tx = (await abrir()).transaction(['diagramas', 'archivos'], 'readwrite');
  const fin = terminar(tx);
  d.archivos.forEach(a => tx.objectStore('archivos').delete(a.id));
  tx.objectStore('diagramas').delete(id);
  await fin;
  await cargarDiagramas();
}

// ---------- pasar a otro equipo: un archivo .json con los datos y los archivos ----------
const aBase64 = blob => new Promise((ok, mal) => {
  const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => mal(r.error); r.readAsDataURL(blob);
});
function deBase64(s) {
  const t = atob(s), b = new Uint8Array(t.length);
  for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i);
  return new Blob([b]);
}
export async function exportarDiagramas(ids) {
  const partes = [`{"app":"taller-electrico","tipo":"diagramas","version":1,"exportado":"${new Date().toISOString()}","diagramas":[`];
  let n = 0;
  for (const d of LISTA.filter(x => !ids || ids.includes(x.id))) { // solo lo guardado aquí, no la carpeta del equipo
    const archivos = [];
    for (const a of d.archivos) {
      const b = await blobDe(a.id);
      if (!b) throw new Error(`falta el archivo "${a.nombre}" en este equipo.`);
      archivos.push({ id: a.id, nombre: a.nombre, datos: await aBase64(b) });
    }
    partes.push((n++ ? ',' : '') + JSON.stringify({ ...d, archivos }));
  }
  partes.push(']}');
  return new Blob(partes, { type: 'application/json' });
}
export async function importarDiagramas(d) {
  if (d?.app !== 'taller-electrico' || !Array.isArray(d.diagramas)) throw new Error('El archivo no es un respaldo de diagramas de esta app.');
  const r = { nuevos: 0, actualizados: 0, omitidos: 0, malos: 0 };
  for (const x of d.diagramas) {
    if (!x || !/^d-[a-z0-9]+$/.test(x.id) || !Array.isArray(x.archivos) || !x.archivos.length || !String(x.marca || '').trim() || !String(x.modelo || '').trim()) { r.malos++; continue; }
    const antes = LISTA.find(d => d.id === x.id); // solo lo guardado: uno abierto en memoria o en la carpeta igual se puede guardar
    if (antes && !((x.modificado || '') > (antes.modificado || ''))) { r.omitidos++; continue; }
    try {
      const archivos = [];
      for (const a of x.archivos) {
        const crudo = deBase64(a.datos), tipo = await tipoReal(crudo);
        if (!tipo || !/^a-[a-z0-9]+$/.test(a.id)) throw new Error('archivo no válido');
        archivos.push({ id: a.id, nombre: a.nombre, blob: crudo.slice(0, crudo.size, tipo) });
      }
      const iso = v => (/^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(v) ? v : undefined);
      await guardarDiagrama({ ...x, creado: iso(x.creado), modificado: iso(x.modificado) }, archivos);
      r[antes ? 'actualizados' : 'nuevos']++;
    } catch (e) { if (e?.name === 'QuotaExceededError') throw new Error('no queda espacio en este equipo.'); r.malos++; }
  }
  return r;
}
