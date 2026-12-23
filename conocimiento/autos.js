// Autos con circuitos propios: pin, color de cable y conector reales (conocimiento/autos/<modelo>.js).
import GRAND_I10 from './autos/grand-i10.js';
import GRAND_I10_10 from './autos/grand-i10-10.js';
import { CIRCUITOS } from './circuitos.js';

// Un auto con varios motores tiene una entrada por motor, con el mismo slug. La primera es la que se muestra si no se ha elegido.
export const AUTOS = [GRAND_I10, GRAND_I10_10];
export const motoresDe = s => AUTOS.filter(a => a.slug === s);
const CLAVE = 'taller_motor_', elegidos = {};
const motorElegido = s => { if (!(s in elegidos)) { try { elegidos[s] = localStorage.getItem(CLAVE + s); } catch { elegidos[s] = null; } } return elegidos[s]; };
export function elegirMotor(s, id) { if (motorElegido(s) === id) return; elegidos[s] = id; try { localStorage.setItem(CLAVE + s, id); } catch { /* sin almacenamiento: vale mientras la app esté abierta */ } }
export const autoReal = s => { const l = motoresDe(s); return l.find(a => l.length > 1 && a.id === motorElegido(s)) || l[0]; };
const PROPIOS = new Map(AUTOS.flatMap(a => a.circuitos.map(c => [c.id, c])));
export const circuitoPorId = id => PROPIOS.get(id) || CIRCUITOS.find(c => c.id === id);
export const autoDeCircuito = id => AUTOS.find(a => a.circuitos.some(c => c.id === id));

// Los cables que se conocen de un circuito general en este auto, puestos sobre él.
export function conCables(auto, c) {
  const x = auto?.cables[c.id]; if (!x) return c;
  return { ...c, conexiones: c.conexiones.map(w => { const d = x[w.desde + '>' + w.hasta]; if (!d) return w; const [color, franja] = colorDe(d[0]); return { ...w, ...(d[0] ? { cod: d[0], color, franja } : {}), nota: d[1] }; }) };
}
const N = { B: 'negro', W: 'blanco', R: 'rojo', G: 'verde', L: 'azul', Y: 'amarillo', Br: 'café', Gr: 'gris', O: 'naranjo', P: 'rosado' };
export const colorDe = cod => (cod || '').split('/').map(c => N[c]);

// La falla que se dibuja para un código: el mismo formato que usa conocimiento/simular.js.
export function fallaDeCodigo(c, q) {
  if (!q?.falla) return null;
  const k = c.componentes.find(x => x.id === q.comp), i = c.conexiones.findIndex(w => (w.desde === q.ref || w.hasta === q.ref) && !/^bat\./.test(w.desde)), base = { id: 'cod', peso: 5 };
  if (q.falla === 'q' || q.falla === 'h') return { ...base, comp: q.comp, tipo: q.falla === 'h' ? 'calefactor' : 'abierta', txt: k.nombre + ': dañado' };
  return i < 0 ? null : { ...base, cable: i, tipo: q.falla === 'x' ? 'corto' : 'abierta', txt: `${q.falla === 'x' ? 'Cable a masa' : 'Cable cortado'}: ${k.nombre}` };
}
