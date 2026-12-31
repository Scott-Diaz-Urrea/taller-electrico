// Reúne los planos de las cajas de fusibles de cada auto: js/caja.js y js/viaje.js los piden aquí.
import * as I from './grand-i10-cajas.js';
import { PLANOS_SAIL, VERSION_SAIL, RAMAS_SAIL, puestoSail } from './sail-cajas.js';

const sail = a => a?.slug === 'chevrolet-sail';
export const CON_CAJAS = new Set(['hyundai-grand-i10', 'chevrolet-sail']);
export const PLANOS = { ...I.PLANOS, ...PLANOS_SAIL }, VERSION = { ...I.VERSION, ...VERSION_SAIL };
export const versionDe = (a, c, modulo) => sail(a) ? 'sail' : I.versionDe(a, c, modulo);
export const puestoDe = (a, c, k, modulo) => sail(a) ? puestoSail(k) : I.puestoDe(a, c, k, modulo);
export const alimenta = (p, v) => p.usa && v === 'sail' ? p.usa : I.alimenta(p, v);
const puesto = (caja, num) => ({ ...PLANOS.sail[caja].puestos.find(p => p.num === num), caja });
export function vieneDe(p, v) {
  if (v !== 'sail') return I.vieneDe(p, v); const r = p && !p.rele && RAMAS_SAIL.find(x => x.cajaH === p.caja && x.hijos.includes(p.num));
  return r ? { padre: puesto(r.caja, r.num), por: r.por, color: '', juntos: r.hijos.filter(n => n !== p.num).map(n => puesto(r.cajaH, n)) } : null;
}
export const cuelganDe = (p, v) => v !== 'sail' ? I.cuelganDe(p, v) : RAMAS_SAIL.filter(x => p && x.caja === p.caja && x.num === p.num).flatMap(x => x.hijos.map(n => puesto(x.cajaH, n)));
