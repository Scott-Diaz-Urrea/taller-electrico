// Fotos que el taller toma en un auto real y lo que la app aprende de ellas. Se guardan en este equipo (IndexedDB "taller_fotos").
//   { id:'<auto>|<años>|e|E126', tipo:'enchufe', cod, filas:[[1,2,3],[4,5]] como se ven en la foto, vista:'cables'|'frente',
//     pines:{ 1:{ visto:'rojo', calza:'si'|'no'|'duda' } }, foto:Blob (el enchufe ya enderezado), modificado }
//   { id:'<auto>|<años>|z|motor', tipo:'zona', zona, refs:{ bat:[x,y] }, fijos:{ E138:[x,y] }, foto:Blob, ancho, alto, pintura:'#rrggbb', modificado }
// aplicar() lo suma a los datos del auto: el enchufe pasa a tener forma y sus cables quedan confirmados. Los datos de fábrica no se borran.
import { AUTOS } from '../conocimiento/autos.js';

let bd = null, F = new Map();
const abrir = () => bd || (bd = new Promise((ok, mal) => {
  const r = indexedDB.open('taller_fotos', 1); r.onupgradeneeded = () => r.result.createObjectStore('fotos', { keyPath: 'id' });
  r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); bd = null; }; ok(r.result); }; r.onerror = () => { bd = null; mal(r.error); };
}));
const hacer = async (modo, que) => { const tx = (await abrir()).transaction('fotos', modo), r = que(tx.objectStore('fotos')); return new Promise((ok, mal) => { tx.oncomplete = () => ok(r?.result); tx.onabort = tx.onerror = () => mal(tx.error); }); };

const grupo = a => `${a.slug}|${a.anio?.id || ''}`;
export const idEnchufe = (a, cod) => `${grupo(a)}|e|${cod}`, idZona = (a, z) => `${grupo(a)}|z|${z}`;
export const fotoEnchufe = (a, cod) => a && F.get(idEnchufe(a, cod)), fotoZona = (a, z) => a && F.get(idZona(a, z));
export const fotosDe = a => [...F.values()].filter(x => x.id.startsWith(grupo(a) + '|'));
export const pinturaDe = a => fotosDe(a).find(x => x.pintura)?.pintura;
const urls = new Map(); // una dirección por foto, para no crear otra en cada parada
export function urlFoto(x) { let u = urls.get(x.id); if (!u || u[0] !== x.modificado) { if (u) URL.revokeObjectURL(u[1]); urls.set(x.id, u = [x.modificado, URL.createObjectURL(x.foto)]); } return u[1]; }

export async function cargarFotos() { try { F = new Map((await hacer('readonly', s => s.getAll())).map(x => [x.id, x])); } catch { F = new Map(); } aplicar(); }
export async function guardarFoto(x) { x = { ...x, modificado: new Date().toISOString() }; await hacer('readwrite', s => s.put(x)); F.set(x.id, x); navigator.storage?.persist?.().catch(() => {}); aplicar(); return x; }
export async function borrarFoto(id) { await hacer('readwrite', s => s.delete(id)); F.delete(id); aplicar(); }

// el enchufe visto de frente: la foto por el lado de los cables es su espejo
export const deFrente = x => x.vista === 'frente' ? x.filas : x.filas.map(f => [...f].reverse());
const fabrica = new Map(); // datos como venían, para poder deshacer
export function aplicar() {
  for (const a of AUTOS) {
    let O = fabrica.get(a); if (!O) fabrica.set(a, O = { enchufes: a.enchufes || {}, resp: a.circuitos.map(c => ({ estado: c.estado, cx: c.conexiones.map(x => [x.resp, x.respTxt]) })) });
    const mias = fotosDe(a).filter(x => x.tipo === 'enchufe');
    a.enchufes = { ...O.enchufes, ...Object.fromEntries(mias.filter(x => !O.enchufes[x.cod]).map(x => [x.cod, { filas: deFrente(x).map(f => f.map(String)), foto: true }])) };
    const bien = new Set(), otro = new Map(); for (const x of mias) for (const [n, p] of Object.entries(x.pines)) if (p.calza === 'si') bien.add(`${x.cod}:${n}`); else if (p.calza === 'no') otro.set(`${x.cod}:${n}`, `${x.cod} pin ${n}`);
    a.circuitos.forEach((c, i) => {
      const o = O.resp[i], faltan = new Set(), malos = new Set(); let cambio = false; c.estado = o.estado;
      c.conexiones.forEach((x, j) => {
        [x.resp, x.respTxt] = o.cx[j]; if (x.resp === undefined && !mias.length) return;
        for (const [p, t] of x.puntas || []) if (otro.has(p)) malos.add(otro.get(p));
        if (x.resp !== 'no') return;
        if (x.dudas?.length && x.dudas.every(([p]) => bien.has(p))) { x.resp = 'si'; x.respTxt = 'Confirmado con una foto de tu auto.'; cambio = true; } else (x.dudas || []).forEach(([p, t]) => { if (!bien.has(p) && !otro.has(p)) faltan.add(t); });
      });
      if (o.estado && (cambio || malos.size)) c.estado = malos.size ? { nivel: 'parte', txt: `En tu foto el cable se ve de otro color en: ${[...malos].join(', ')}. Mídelo antes de cortar.${faltan.size ? ` Comprueba también: ${[...faltan].join(', ')}.` : ''}` } : faltan.size ? { nivel: 'parte', txt: `Comprueba el color antes de cortar en: ${[...faltan].join(', ')}. En el dibujo llevan la etiqueta punteada. Lo demás quedó confirmado con fotos de tu auto.` } : { nivel: 'si', txt: 'Confirmado con las láminas de Hyundai y con fotos de tu auto.' };
    });
  }
}

// ---- pasar las fotos a otro equipo ----
const aTexto = b => new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => mal(r.error); r.readAsDataURL(b); });
// La foto del frente no se incluye: puede mostrar la patente. Va solo el color del auto.
export async function exportarFotos(a) { const l = await Promise.all(fotosDe(a).map(async x => ({ ...x, foto: x.zona === 'frente' ? null : await aTexto(x.foto) }))); return JSON.stringify({ app: 'taller-electrico', tipo: 'fotos', version: 1, exportado: new Date().toISOString(), fotos: l }); }
export async function importarFotos(d) {
  if (d?.app !== 'taller-electrico' || d.tipo !== 'fotos' || !Array.isArray(d.fotos)) throw new Error('No es un archivo de fotos de esta app.');
  const grupos = new Set(AUTOS.map(grupo)), par = p => Array.isArray(p) && p.length === 2 && p.every(v => typeof v === 'number' && isFinite(v)), puntos = o => Object.fromEntries(Object.entries(o || {}).filter(([k, p]) => /^[\w-]{1,12}$/.test(k) && par(p))); let n = 0, malas = 0;
  for (const x of d.fotos) {
    const m = /^([\w-]+\|\d*)\|(e|z)\|([\w-]{1,12})$/.exec(x?.id || ''); if (!m || !grupos.has(m[1])) { malas++; continue; } if ((F.get(x.id)?.modificado || '') >= String(x.modificado)) continue;
    let foto = null; if (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(x.foto || '')) foto = new Blob([Uint8Array.from(atob(x.foto.slice(23)), c => c.charCodeAt(0))], { type: 'image/jpeg' });
    const pintura = /^#[0-9a-f]{6}$/.test(x.pintura || '') ? x.pintura : undefined; let r = null;
    if (m[2] === 'e' && foto && Array.isArray(x.filas) && x.filas.length < 7 && x.filas.every(f => Array.isArray(f) && f.length && f.length < 41 && f.every(v => Number.isInteger(v) && v > 0 && v < 200))) r = { tipo: 'enchufe', cod: m[3], filas: x.filas, vista: x.vista === 'frente' ? 'frente' : 'cables', pines: Object.fromEntries(Object.entries(x.pines || {}).filter(([k, p]) => /^\d{1,3}$/.test(k) && ['si', 'no', 'duda'].includes(p?.calza)).map(([k, p]) => [k, { visto: String(p.visto || '').slice(0, 20), calza: p.calza }])), foto };
    else if (m[2] === 'z' && foto && x.ancho > 0 && x.alto > 0) r = { tipo: 'zona', zona: m[3], refs: puntos(x.refs), fijos: puntos(x.fijos), ancho: +x.ancho, alto: +x.alto, foto, pintura };
    else if (m[2] === 'z' && pintura) r = { tipo: 'zona', zona: m[3], refs: {}, fijos: {}, pintura };
    if (!r) { malas++; continue; } r.id = x.id; await guardarFoto(r); n++;
  }
  return { n, malas };
}
