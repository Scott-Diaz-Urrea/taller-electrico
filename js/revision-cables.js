// Validación de lo leído automáticamente de los PDF ("no confiar a ciegas").
// (1) Chequeos de cada cable y componente (sin extremos, pin imposible, color que no se
//     reconoce, componente sin cables…) con un puntaje 0-100. El mismo criterio está en
//     herramientas/validar_conexiones.py para revisar carpetas completas.
// (2) Lo que marca el taller: "confirmado en la hoja" o "corregir" (con nota), guardado en
//     este equipo (localStorage `taller_revision_v1`) con id y fecha, y que viaja en el
//     respaldo junto con las mediciones (js/mediciones-taller.js).
import { traducirColor } from './colores.js';
import { palabraConocida, traducir } from './ingles-taller.js';

export const PIN = /^\d{1,3}[A-Z]?$|^[A-H]\d{1,2}$/;
const CLAVE = 'taller_revision_v1';

// Rótulos de alimentación que el lector toma como si fueran piezas ("HOT AT ALL TIMES", "LOW"…).
export const ROTULO = /^(HOT( AT ALL TIMES| IN [A-Z/ ]+| W\/ [A-Z/ ]+)|LOW|HIGH|LOW & HIGH|HI|LO|MED|UP|DOWN|ON|OFF|TRIP|B\+|IGN|IG[12]|ACC|ACC\/ON INPUT)$/;
export const esRotulo = n => ROTULO.test(String(n || '').trim().toUpperCase());
export const textoRotulo = n => { const t = traducir(n); return 'alimentación' + (t && t.toLowerCase() !== 'bajo' && t.toLowerCase() !== 'alto' ? ` (${t.toLowerCase()})` : ` "${n}"`); };
// "Pin" que en realidad es el amperaje del fusible: 125A en la caja de fusibles.
const AMPERAJES = new Set([5, 7, 10, 15, 20, 25, 30, 40, 50, 60, 70, 80, 100, 120, 125, 140, 150, 175, 200]);
export function amperaje(x) {
  const m = String(x?.i || '').match(/^(\d{1,3})A$/);
  if (!m || !AMPERAJES.has(+m[1])) return 0;
  return +m[1] >= 60 || /FUSE|FUSIBLE|RELAY BOX|JUNCTION|J\/B|R\/B|FUSIBLE LINK|POWER DISTRIBUTION/i.test(x.n || '') ? +m[1] : 0;
}
// Nombre que no se lee como palabras: "EGGM-AG EGGA-KG" donde la hoja dice ECM.
export function nombreIlegible(n) {
  const t = String(n || '').replace(/\([^)]*\)?/g, ' ').toUpperCase();
  const ws = t.split(/[\s,]+/).filter(w => /[A-Z]/.test(w));
  if (!ws.length) return false;
  return !ws.some(w => palabraConocida(w) || w.split(/[-/&]+/).some(p => p.length > 1 && palabraConocida(p)));
}

// ---------- chequeos ----------
// geo: undefined (sin releer la hoja), true (su trazo se encontró al releer) o false (no se encontró).
export function revisarCable(c, geo) {
  const m = [], e = c.e || [];
  if (!e.length) m.push({ g: 2, t: 'No se leyó a dónde llega' });
  else if (e.length === 1) m.push({ g: 1, t: 'Solo se leyó una de sus puntas' });
  for (const x of e) {
    if (x.t === 'c' && !x.n) m.push({ g: 1, t: 'Llega a un componente sin nombre' });
    if (x.t === 'c' && x.n && (x.n.match(/(?:^|\s)\d{1,3}(?=\s|$)/g) || []).length >= 4) m.push({ g: 1, t: `El nombre "${x.n.slice(0, 40)}…" trae texto de la hoja de más` });
    if (x.t === 'c' && x.n && esRotulo(x.n)) m.push({ g: 2, t: `"${x.n}" es un rótulo de alimentación, no una pieza` });
    else if (x.t === 'c' && x.n && nombreIlegible(x.n)) m.push({ g: 2, t: `El nombre "${x.n.slice(0, 40)}" no se lee bien: confirma en la hoja qué pieza es` });
    const amp = x.t === 'c' ? amperaje(x) : 0;
    if (amp) m.push({ g: 2, t: `"${x.i}" no es un pin: es el fusible de ${amp} A de ${x.n || 'la caja'}` });
    else if (x.t === 'c' && !x.i && !esRotulo(x.n)) m.push({ g: 1, t: `Sin número de pin en ${x.n || 'el componente'}` });
    else if (x.t === 'c' && x.i && !PIN.test(x.i)) m.push({ g: 2, t: `Pin "${x.i}" no parece un pin` });
    if (x.t === 's' && !x.a) m.push({ g: 1, t: 'Sigue en otra hoja sin decir cuál' });
  }
  if (!e.some(x => x.t === 'c')) m.push({ g: 1, t: 'Ninguna punta llega a un componente' });
  const cs = String(c.c || '').replace(/\s*\(OR [^)]*\)/g, '').split(' / ').map(x => x.trim()).filter(Boolean);
  if (!cs.length) m.push({ g: 1, t: 'Sin color en el dibujo' });
  else if (cs.some(x => !traducirColor(x))) m.push({ g: 1, t: `Color "${c.c}" no reconocido` });
  if (cs.length > 1) m.push({ g: 1, t: 'Tiene más de un color cerca: revisa cuál es' });
  if (geo === false) m.push({ g: 2, t: 'No se encontró su trazo al releer la hoja' });
  const puntaje = Math.max(0, 100 - m.reduce((t, x) => t + (x.g === 2 ? 35 : 15), 0));
  return { puntaje, motivos: m, geo };
}
// Componentes de la página que no aparecen en ningún cable.
export function componentesSinCables(cx, pagina) {
  const usados = new Set(cx.cables.filter(c => c.p === pagina).flatMap(c => (c.e || []).map(x => x.n)).filter(Boolean));
  return cx.componentes.filter(c => c.p === pagina && !usados.has(c.n) && !esRotulo(c.n));
}
export function resumenHoja(cx, pagina, encontrados) {
  const cs = cx.cables.map((c, i) => [c, i]).filter(([c]) => c.p === pagina);
  const rev = cs.map(([c, i]) => revisarCable(c, encontrados ? encontrados.has(i) : undefined));
  const dudosos = rev.filter(r => r.puntaje < 70).length;
  const puntaje = rev.length ? Math.round(rev.reduce((t, r) => t + r.puntaje, 0) / rev.length) : 0;
  return { cables: rev.length, dudosos, puntaje, sinCables: componentesSinCables(cx, pagina) };
}

// ---------- marcas del taller ----------
function hash(s) { let h = 2166136261; for (const ch of s) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
// Id estable de un cable: diagrama + página + lo leído (si se vuelve a leer igual, se mantiene).
export const idCable = (diagId, c) => 'r-' + hash([diagId, c.p, c.c, c.k, ...(c.e || []).map(x => [x.t, x.n, x.x, x.i, x.id, x.a].join('·'))].join('|'));
function leer() { try { const v = JSON.parse(localStorage.getItem(CLAVE) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } }
function escribir(xs) { try { localStorage.setItem(CLAVE, JSON.stringify(xs)); } catch { /* sin espacio */ } }
export const marcaDe = id => leer().find(x => x.id === id && !x.borrado) || null;
export const hayRevisiones = () => leer().length > 0;
export function marcar(id, { diag = '', estado, nota = '', resumen = '' }) {
  const xs = leer(), ahora = new Date().toISOString(), i = xs.findIndex(x => x.id === id);
  const x = { id, diag: String(diag).slice(0, 60), estado: estado === 'corregir' ? 'corregir' : 'confirmado', nota: String(nota).trim().slice(0, 300), resumen: String(resumen).slice(0, 160), creado: i >= 0 ? xs[i].creado : ahora, modificado: ahora };
  if (i >= 0) xs[i] = x; else xs.push(x);
  escribir(xs); return x;
}
export function quitarMarca(id) {
  const xs = leer(), x = xs.find(y => y.id === id);
  if (x) { x.borrado = true; x.modificado = new Date().toISOString(); escribir(xs); }
}
// Nivel que ve el mecánico: lo del taller manda sobre lo automático.
export function nivel(rev, marca) {
  if (marca?.estado === 'confirmado') return { clase: 'ok', texto: 'Confirmado por el taller' };
  if (marca?.estado === 'corregir') return { clase: 'mal', texto: 'El taller lo marcó para corregir' };
  if (rev.puntaje >= 70 && rev.geo !== false) return { clase: 'auto', texto: rev.geo ? 'Leído automáticamente · calza al releer la hoja' : 'Leído automáticamente' };
  return { clase: 'duda', texto: 'Dudoso: revisa en la hoja' };
}

// ---------- respaldo (va dentro del archivo de mediciones) ----------
export const exportarRevisiones = () => leer();
export function importarRevisiones(lista) {
  const iso = v => /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(v), xs = leer(), r = { nuevas: 0, actualizadas: 0, malas: 0 };
  for (const m of Array.isArray(lista) ? lista : []) {
    if (!m || !/^r-[a-z0-9]+$/.test(m.id) || !iso(m.creado) || !iso(m.modificado) || !['confirmado', 'corregir'].includes(m.estado)) { r.malas++; continue; }
    const x = { id: m.id, diag: String(m.diag || '').slice(0, 60), estado: m.estado, nota: String(m.nota || '').slice(0, 300), resumen: String(m.resumen || '').slice(0, 160), creado: m.creado, modificado: m.modificado, ...(m.borrado ? { borrado: true } : {}) };
    const i = xs.findIndex(y => y.id === x.id);
    if (i >= 0 && xs[i].modificado >= x.modificado) continue;
    if (i >= 0) { xs[i] = x; r.actualizadas++; } else { xs.push(x); r.nuevas++; }
  }
  escribir(xs); return r;
}
