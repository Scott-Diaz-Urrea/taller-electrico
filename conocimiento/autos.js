// Autos con circuitos propios: pin, color de cable y conector reales (conocimiento/autos/<modelo>.js).
import GRAND_I10 from './autos/grand-i10.js';
import GRAND_I10_10 from './autos/grand-i10-10.js';
import ACCENT_RB from './autos/accent-rb.js';
import { de2013, de2018 } from './autos/grand-i10-2013.js';
import { CIRCUITOS } from './circuitos.js';

// Un auto con varios motores tiene una entrada por motor y por grupo de años, con el mismo slug. La primera es la que se muestra si no se ha elegido.
export const AUTOS = [...[GRAND_I10, GRAND_I10_10].flatMap(a => [de2018(a), de2013(a)]), ...ACCENT_RB];
const guarda = {}; // lo elegido en este equipo, por auto
const leer = (k, s) => { const n = k + s; if (!(n in guarda)) { try { guarda[n] = localStorage.getItem(n); } catch { guarda[n] = null; } } return guarda[n]; };
const poner = (k, s, v) => { if (leer(k, s) === v) return; guarda[k + s] = v; try { localStorage.setItem(k + s, v); } catch { /* sin almacenamiento: vale mientras la app esté abierta */ } };
const MOTOR = 'taller_motor_', ANIO = 'taller_anio_', MODULO = 'taller_modulo_', deSlug = s => AUTOS.filter(a => a.slug === s);
// Grupos de años de un auto, del más antiguo al más nuevo.
export const aniosDe = s => [...new Map(deSlug(s).filter(a => a.anio).map(a => [a.anio.id, a.anio])).values()].sort((a, b) => a.desde - b.desde);
export const anioElegido = s => aniosDe(s).find(x => x.id === leer(ANIO, s));
const delAnio = s => { const l = deSlug(s), x = anioElegido(s)?.id || l[0]?.anio?.id; return l.filter(a => a.anio?.id === x); };
export const motoresDe = s => delAnio(s);
export const elegirMotor = (s, id) => poner(MOTOR, s, id);
// Con o sin módulo de carrocería, en los años en que el auto viene de las dos formas (circuitos con `pareja`).
export const conModulo = s => leer(MODULO, s) === '1';
export const elegirModulo = (s, si) => poner(MODULO, s, si ? '1' : '0');
export const tieneParejas = a => a.circuitos.some(c => c.pareja);
export const seVe = (a, c) => !c.pareja && !c.modulo || !tieneParejas(a) || !!c.modulo === conModulo(a.slug); // las listas muestran solo los dibujos del auto elegido
// Recibe un año cualquiera (2016) y deja puesto el grupo que lo contiene. Devuelve false si ese año no está cubierto.
export function elegirAnio(s, anio) { const x = aniosDe(s).find(y => +anio >= y.desde && +anio <= y.hasta); if (x) poner(ANIO, s, x.id); return !!x; }
// Un VIN o un padrón ya dice el año: se deja puesto en los autos de esa marca.
export const anioDeMarca = (marca, anio) => { if (marca && anio) new Set(AUTOS.map(a => a.slug)).forEach(s => { if (s.startsWith(marca.toLowerCase() + '-')) elegirAnio(s, anio); }); };
export const autoReal = s => { const l = motoresDe(s); return l.find(a => l.length > 1 && a.id === leer(MOTOR, s)) || l[0]; };
export const autoDeCircuito = id => AUTOS.find(a => a.circuitos.some(c => c.id === id) && motoresDe(a.slug).includes(a));
// Un circuito que existe en el auto, pero no en los años elegidos: devuelve el general que le corresponde.
export const generalDe = id => AUTOS.flatMap(a => a.circuitos).find(c => c.id === id)?.base;
export const circuitoPorId = id => autoDeCircuito(id)?.circuitos.find(c => c.id === id) || CIRCUITOS.find(c => c.id === id);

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
