// Marca, modelo y año de un vehículo por su patente, con la API gratuita de patenteschile.cl
// (publicación de transparencia del Registro Civil). Nunca entrega el dueño ni su RUT.
//   Límites: 1.000 patentes al día y 60 llamadas por minuto. ZZZZ00 es una ficha de ejemplo.
// La clave es del taller y NO va en el código: se guarda en Firebase (ajustes/patentes), que solo leen
// las cuentas activas del equipo, y se tiene en memoria mientras la app está abierta (js/nube.js).
import { canonico } from '../conocimiento/alias-modelos.js';

const API = 'https://patenteschile.cl/api/v1/vehiculo/';
let clave = '';
const memoria = new Map(); // solo respuestas definitivas: encontrada o no encontrada
export const ponerClave = c => { const n = String(c || '').trim(); if (n !== clave) memoria.clear(); clave = n; };
export const hayClave = () => !!clave;
export const claveValida = c => /^pch_[A-Za-z0-9_-]{8,200}$/.test(String(c || '').trim());

const ERRORES = {
  401: 'La clave de patentes no es válida. Revísala en Clientes, Cuenta y equipo.',
  422: 'La patente no tiene un formato válido.',
  503: 'El servicio de patentes está en pausa. Prueba más tarde.',
};
export async function consultarPatente(patente, conClave = clave) {
  if (!conClave) return { ok: false, error: 'Falta la clave de patentes.' };
  const propia = conClave === clave;
  if (propia && memoria.has(patente)) return memoria.get(patente);
  const ctrl = new AbortController(), plazo = setTimeout(() => ctrl.abort(), 12000);
  try {
    const r = await fetch(API + encodeURIComponent(patente), { headers: { Authorization: 'Bearer ' + conClave }, signal: ctrl.signal, cache: 'no-store', referrerPolicy: 'no-referrer' });
    const d = await r.json().catch(() => ({}));
    if (r.status === 404 && d.encontrada === false) { const x = { ok: true, encontrada: false, corte: d.corte || '' }; if (propia) memoria.set(patente, x); return x; }
    if (r.status === 429) return { ok: false, error: d.codigo === 'limite_diario' ? 'Se usaron las 1.000 consultas de hoy. Vuelve a funcionar mañana.' : 'Demasiadas consultas seguidas. Espera un minuto.' };
    if (!r.ok || d.encontrada !== true) return { ok: false, error: ERRORES[r.status] || 'El servicio de patentes no respondió bien. Prueba de nuevo.' };
    const x = { ok: true, encontrada: true, ejemplo: !!d.es_ejemplo, tipo: d.tipo || '', marca: d.marca || '', modelo: d.modelo || '',
      anio: d.anio_fabricacion || d.anio_primera_inscripcion || '', corte: d.fuente?.corte || '' };
    if (propia) memoria.set(patente, x);
    return x;
  } catch (e) {
    return { ok: false, error: e.name === 'AbortError' ? 'El servicio de patentes no respondió a tiempo.' : navigator.onLine === false ? 'Sin conexión a internet.' : 'No se pudo consultar la patente.' };
  } finally { clearTimeout(plazo); }
}

// El registro escribe el modelo con su versión ("NEW SPORTAGE EX 2.0"). Se prueban los grupos de palabras
// seguidas, del más largo al más corto, y vale el primero que sea un modelo de la lista en esa marca.
// Los más largos primero: "MONTERO SPORT 3.0" es Montero Sport y no Montero. Si no calza ninguno, no se adivina.
const MARCAS = { 'great wall': 'GWM', 'great wall motors': 'GWM', haval: 'GWM', 'mercedes benz': 'Mercedes-Benz', 'ssang yong': 'SsangYong' };
const marcaDe = m => { const k = String(m || '').trim().toLowerCase().replace(/\s+/g, ' '); return MARCAS[k] || k.replace(/ motors?$/, ''); };
const MAZDA = { 2: 'Mazda2', 3: 'Mazda3', 5: 'Mazda5', 6: 'Mazda6' };
export function modeloDePatente({ marca, modelo }, lista) {
  const ps = String(modelo || '').toUpperCase().split(/[\s,/()]+/).filter(Boolean), igual = (a, b) => a.toLowerCase() === b.toLowerCase();
  for (let n = Math.min(4, ps.length); n > 0; n--) for (let i = 0; i + n <= ps.length; i++) {
    const g = ps.slice(i, i + n);
    if (n === 1 && (/^\d[.]\d/.test(g[0]) || (/^\d$/.test(g[0]) && i > 0 && ps[0] !== 'NEW'))) continue; // cilindrada o puertas
    const c = canonico({ marca: marcaDe(marca), modelo: g.join(' ') }, lista);
    const nombre = c.marca === 'Mazda' && n === 1 && MAZDA[g[0]] || c.modelo;
    const m = lista.find(x => igual(x.marca, c.marca) && igual(x.modelo, nombre));
    if (m) return m;
  }
  return null;
}
