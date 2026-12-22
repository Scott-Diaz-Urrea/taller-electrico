// Circuitos levantados en el taller: se guardan en este equipo (localStorage),
// con el mismo formato que los circuitos tipo (conocimiento/circuitos.js) más
// los datos medidos en el auto:
//   componente: { id, tipo, nombre, codigo?, amperes?, ubicacion? }
//   conexion:   { desde, hasta, rol, color?, franja?, seccion?, pinDesde?, pinHasta?, nota? }
//   circuito:   { id, nombre, desc, vehiculo:{marca, modelo, anio, vin}, base?, diagrama? (id del subido),
//                 componentes, conexiones, diagnostico, variantes, creado, modificado }
// Cada registro lleva id único y fecha de modificación para poder sincronizarlo
// más adelante con una base de datos en la nube.
import { COMPONENTES } from '../conocimiento/componentes.js';
import { CIRCUITOS } from '../conocimiento/circuitos.js';

const CLAVE = 'taller_circuitos_v1';
const PINES = Object.fromEntries(COMPONENTES.map(c => [c.id, c.pines]));
export const TIPOS_EDITOR = COMPONENTES.filter(c => !['conector', 'computador', 'terminador', 'nodo_can', 'obd', 'modulo_abs'].includes(c.id));

function leer() {
  try { const d = JSON.parse(localStorage.getItem(CLAVE) || '{}'); return Array.isArray(d.circuitos) ? d.circuitos : []; }
  catch { return []; }
}
function escribir(lista) { localStorage.setItem(CLAVE, JSON.stringify({ version: 1, circuitos: lista })); }
const nuevoId = () => 'l-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const copia = x => JSON.parse(JSON.stringify(x));

export const listar = () => leer().sort((a, b) => (b.modificado || '').localeCompare(a.modificado || ''));
export const obtener = id => leer().find(c => c.id === id) || null;

export function guardar(c) {
  const lista = leer();
  c.modificado = new Date().toISOString();
  const i = lista.findIndex(x => x.id === c.id);
  if (i >= 0) lista[i] = c; else lista.push(c);
  escribir(lista);
  return c;
}
export function duplicar(id) {
  const c = obtener(id);
  if (!c) return null;
  const ahora = new Date().toISOString();
  return guardar({ ...copia(c), id: nuevoId(), nombre: c.nombre + ' (copia)', creado: ahora });
}
export function borrar(id) { escribir(leer().filter(c => c.id !== id)); }

// Circuito nuevo: en blanco (batería y masa ya puestas) o copiado de un circuito tipo.
// `partes`: circuito ya armado por el asistente.
export function crear({ desde, vehiculo, diagrama, partes } = {}) {
  const ahora = new Date().toISOString();
  const base = desde ? CIRCUITOS.find(c => c.id === desde) : null;
  const c = partes ? { nombre: partes.nombre, desc: '', componentes: partes.componentes, conexiones: partes.conexiones, diagnostico: [], variantes: [] } : base ? {
    nombre: base.nombre, desc: base.desc, base: base.id,
    componentes: copia(base.componentes), conexiones: copia(base.conexiones),
    diagnostico: copia(base.diagnostico || []), variantes: copia(base.variantes || []),
  } : {
    nombre: 'Circuito nuevo', desc: '',
    componentes: [{ id: 'bat', tipo: 'bateria', nombre: 'Batería' }, { id: 'masa', tipo: 'masa', nombre: 'Masa' }],
    conexiones: [{ desde: 'masa.masa', hasta: 'bat.-', rol: 'masa' }], diagnostico: [], variantes: [],
  };
  return guardar({ id: nuevoId(), ...c, vehiculo: { marca: '', modelo: '', anio: '', vin: '', ...(vehiculo || {}) }, ...(diagrama ? { diagrama } : {}), creado: ahora });
}

export function idLibre(c, tipo) {
  const pref = { bateria: 'bat', masa: 'masa' }[tipo] || tipo.slice(0, 3);
  for (let i = 1; ; i++) { const id = pref + i; if (!c.componentes.some(x => x.id === id)) return id; }
}
export const pinesDe = tipo => PINES[tipo] || [];

// Revisión: errores (impiden dibujar bien) y avisos (datos que faltan).
export function revisar(c) {
  const errores = [], avisos = [];
  const comps = Object.fromEntries(c.componentes.map(k => [k.id, k]));
  const usados = new Set();
  c.conexiones.forEach((x, i) => {
    for (const ext of [x.desde, x.hasta]) {
      const [cid, pin] = String(ext).split('.');
      const k = comps[cid];
      if (!k) { errores.push(`Cable ${i + 1}: el componente "${cid}" ya no existe.`); continue; }
      usados.add(cid);
      if (!pinesDe(k.tipo).includes(pin)) errores.push(`Cable ${i + 1}: ${k.nombre} no tiene el pin "${pin}".`);
    }
    if (x.desde === x.hasta) errores.push(`Cable ${i + 1}: empieza y termina en el mismo pin.`);
  });
  for (const k of c.componentes) if (!usados.has(k.id)) avisos.push(`${k.nombre} no tiene cables.`);
  if (!c.componentes.some(k => k.tipo === 'bateria')) errores.push('Falta la batería: el esquema parte de ella.');
  if (c.componentes.filter(k => k.tipo === 'bateria').length > 1) errores.push('Hay más de una batería.');
  for (const k of c.componentes) if (k.tipo === 'fusible' && !k.amperes) avisos.push(`${k.nombre}: falta el amperaje.`);
  const fijo = e => ['bateria', 'masa'].includes(comps[String(e).split('.')[0]]?.tipo);
  const sinColor = c.conexiones.filter(x => !x.color && !(fijo(x.desde) && fijo(x.hasta))).length;
  if (sinColor) avisos.push(`${sinColor} ${sinColor === 1 ? 'cable sin color' : 'cables sin color'} anotado.`);
  return { errores, avisos };
}

// Respaldo: archivo JSON para pasar circuitos a otro equipo del taller.
export function exportar(ids) {
  const lista = leer().filter(c => !ids || ids.includes(c.id));
  return JSON.stringify({ app: 'taller-electrico', tipo: 'circuitos', version: 1, exportado: new Date().toISOString(), circuitos: lista }, null, 1);
}
export function importar(texto) {
  const d = JSON.parse(texto);
  if (d.app !== 'taller-electrico' || !Array.isArray(d.circuitos)) throw new Error('El archivo no es un respaldo de circuitos de esta app.');
  const lista = leer();
  let nuevos = 0, actualizados = 0;
  for (const c of d.circuitos) {
    if (!c || typeof c.id !== 'string' || !/^l-[a-z0-9]+$/.test(c.id) || !Array.isArray(c.componentes) || !Array.isArray(c.conexiones)) continue;
    const i = lista.findIndex(x => x.id === c.id);
    if (i < 0) { lista.push(c); nuevos++; }
    else if ((c.modificado || '') > (lista[i].modificado || '')) { lista[i] = c; actualizados++; }
  }
  escribir(lista);
  return { nuevos, actualizados };
}
