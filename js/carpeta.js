// Carpeta de diagramas en el computador del mecánico (pedido del usuario, 2026-12-19):
// los diagramas de LEMON NO se copian al navegador (son decenas de GB). La app guarda un
// permiso de lectura a una carpeta del equipo (normalmente "lemon-ordenado", hecha por
// herramientas/ordenar-lemon.py --juntar) y lee de ahí:
//   indice.json                      lista liviana de todos los diagramas (sin PDF)
//   <Marca>/<Modelo>/<año>.json      el archivo de cada año, con PDF y conexiones
// Solo abre el archivo del año cuando se mira uno de sus diagramas. Usa la API de acceso a
// archivos del navegador: funciona en Chrome y Edge de computador; en otros navegadores
// queda la opción de importar a Guardados.
import { registrarExternos } from './diagramas.js';

// En teléfonos y tablets se abre un auto a la vez con el selector de archivos (que muestra OneDrive),
// aunque el navegador traiga showDirectoryPicker (Chrome de Android lo trae, pero no ve OneDrive como carpeta).
const esMovil = () => typeof navigator !== 'undefined' && (navigator.userAgentData?.mobile || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') || (/Macintosh/.test(navigator.userAgent || '') && navigator.maxTouchPoints > 1)
  // "Sitio de escritorio" en Chrome de Android: dice ser computador, pero la pantalla es táctil y sin mouse
  || (navigator.maxTouchPoints > 0 && typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches));
export const carpetaPosible = () => typeof window !== 'undefined' && 'showDirectoryPicker' in window && !esMovil();
let bd = null;
const abrir = () => bd || (bd = new Promise((ok, mal) => {
  const r = indexedDB.open('taller_carpeta', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('ajustes');
  r.onsuccess = () => ok(r.result); r.onerror = () => { bd = null; mal(r.error); };
}));
const pedir = r => new Promise((ok, mal) => { r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); });
async function leerAjuste(k) { try { return await pedir((await abrir()).transaction('ajustes').objectStore('ajustes').get(k)); } catch { return null; } }
async function guardarAjuste(k, v) { const tx = (await abrir()).transaction('ajustes', 'readwrite'); tx.objectStore('ajustes').put(v, k); await new Promise((ok, mal) => { tx.oncomplete = ok; tx.onerror = () => mal(tx.error); }); }

// estado: 'no-soportado' | 'sin' (no se ha elegido) | 'permiso' (hay que tocar "Permitir") | 'sin-indice' | 'ok'
export const carpeta = { estado: 'sin', nombre: '', n: 0, autos: 0, error: '' };
let raiz = null, porArchivo = new Map();

async function cargarIndice(h) {
  raiz = h; carpeta.nombre = h.name;
  let idx;
  try { idx = JSON.parse(await (await (await h.getFileHandle('indice.json')).getFile()).text()); }
  catch { carpeta.estado = 'sin-indice'; registrarExternos([]); return carpeta; }
  const ds = []; porArchivo = new Map();
  for (const e of idx.archivos || []) {
    for (const x of e.d || []) {
      const d = { ...x, externo: e.f, archivos: (x.a || []).map(([id, nombre]) => ({ id, nombre, tipo: 'application/pdf', tam: 0 })), modificado: idx.creado || '' };
      delete d.a;
      d.archivos.forEach(a => porArchivo.set(a.id, { f: e.f, did: d.id }));
      ds.push(d);
    }
  }
  registrarExternos(ds, blobExterno);
  Object.assign(carpeta, { estado: 'ok', n: ds.length, autos: (idx.archivos || []).length, error: '' });
  return carpeta;
}

export async function iniciarCarpeta() {
  if (!carpetaPosible()) { carpeta.estado = 'no-soportado'; return carpeta; }
  const h = await leerAjuste('carpeta');
  if (!h) { carpeta.estado = 'sin'; return carpeta; }
  carpeta.nombre = h.name;
  let p = 'prompt'; try { p = await h.queryPermission({ mode: 'read' }); } catch { /* navegador viejo */ }
  if (p !== 'granted') { raiz = h; carpeta.estado = 'permiso'; return carpeta; }
  try { return await cargarIndice(h); } catch (e) { carpeta.estado = 'permiso'; carpeta.error = e.message; return carpeta; }
}
// Las dos siguientes necesitan un toque del usuario (el navegador lo exige).
export async function elegirCarpeta() {
  const h = await window.showDirectoryPicker({ id: 'diagramas-taller', mode: 'read' });
  await guardarAjuste('carpeta', h);
  return cargarIndice(h);
}
export async function permitirCarpeta() {
  if (!raiz) return iniciarCarpeta();
  if ((await raiz.requestPermission({ mode: 'read' })) !== 'granted') return carpeta;
  return cargarIndice(raiz);
}

// Archivo de un año, guardado en memoria mientras se usa (pesan decenas de MB).
const docs = new Map();
async function abrirDoc(f) {
  if (docs.has(f)) return docs.get(f);
  const promesa = (async () => {
    const partes = f.split('/'); let dir = raiz;
    for (const p of partes.slice(0, -1)) dir = await dir.getDirectoryHandle(p);
    return JSON.parse(await (await (await dir.getFileHandle(partes.at(-1))).getFile()).text());
  })();
  docs.set(f, promesa);
  if (docs.size > 2) docs.delete(docs.keys().next().value);
  try { return await promesa; } catch (e) { docs.delete(f); throw e; }
}
function deBase64(s, tipo) { const t = atob(s), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return new Blob([b], { type: tipo }); }
async function blobExterno(idArchivo) {
  const ref = porArchivo.get(idArchivo); if (!ref || !raiz) return null;
  const doc = await abrirDoc(ref.f);
  const a = doc.diagramas.find(x => x.id === ref.did)?.archivos.find(x => x.id === idArchivo);
  if (!a) return null;
  const datos = a.datos || '';
  const tipo = datos.startsWith('JVBER') ? 'application/pdf' : datos.startsWith('/9j/') ? 'image/jpeg' : datos.startsWith('iVBOR') ? 'image/png' : 'application/octet-stream';
  return deBase64(datos, tipo);
}
// Trae los componentes y cables de un diagrama de la carpeta (vienen en el archivo del año).
export async function completarDiagrama(d) {
  if (!d?.externo || d.conexiones || !raiz) return d;
  try {
    const x = (await abrirDoc(d.externo)).diagramas.find(y => y.id === d.id);
    if (x?.conexiones) d.conexiones = x.conexiones;
  } catch { /* sin permiso o archivo movido */ }
  return d;
}

// ---------- Teléfono: un auto abierto desde OneDrive, solo en memoria ----------
// Pedido del usuario 2026-12-20: en el teléfono se ve e interactúa igual que en el PC, sin guardarlo;
// "Guardar en este teléfono" lo importa a Guardados si el mecánico quiere. Se mantienen los 2 últimos autos.
const enMemoria = new Map(); let autosMem = [];
const tipoDe = s => s.startsWith('JVBER') ? 'application/pdf' : s.startsWith('/9j/') ? 'image/jpeg' : s.startsWith('iVBOR') ? 'image/png' : 'application/octet-stream';
export function abrirEnMemoria(doc) {
  const ds = doc.diagramas.map(d => ({ ...d, enMemoria: true, archivos: (d.archivos || []).map(a => { enMemoria.set(a.id, a.datos || ''); const { datos, ...resto } = a; return { ...resto, tipo: tipoDe(a.datos || ''), tam: Math.round((a.datos || '').length * 3 / 4) }; }) }));
  autosMem = [...autosMem.filter(x => !x.ds.some(z => ds.some(y => y.id === z.id))), { ds, ids: ds.flatMap(d => d.archivos.map(a => a.id)) }];
  while (autosMem.length > 2) autosMem.shift().ids.forEach(id => enMemoria.delete(id));
  registrarExternos(autosMem.flatMap(x => x.ds), async id => { const s = enMemoria.get(id); return s ? deBase64(s, tipoDe(s)) : null; });
  return ds;
}
