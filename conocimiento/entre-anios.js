// Qué cambia en un circuito entre un grupo de años y el otro: pin, color de cable o pieza que solo lleva uno de los dos.
// Compara terminal por terminal (pieza y pin), así sirve también cuando el circuito se arma distinto.
const corto = id => id.slice(5), sinCm = id => corto(id).replace(/_cm$/, ''), partir = r => { const i = r.indexOf('.'); return [r.slice(0, i), r.slice(i + 1)]; };

function terminales(c) {
  const comp = new Map(c.componentes.map(k => [k.id, k])), t = new Map();
  for (const x of c.conexiones) for (const r of [x.desde, x.hasta]) {
    const [id, p] = partir(r), k = comp.get(id); if (!k?.conector) continue;
    const pin = k.pin?.[p] || (r === x.desde ? x.pinDesde : x.pinHasta) || (k.tipo !== 'conmutador' && /^(?:[A-Z]|[A-Z]\d+-)?\d+$/.test(p) ? p : ''); if (!pin) continue;
    if (!t.has(r)) t.set(r, { ref: r, nombre: k.nombre, conector: k.conector, pin: String(pin), cables: new Map(), duda: false });
    const q = t.get(r); if (x.cod) q.cables.set(x.cod, [x.color, x.franja]); if (x.resp === 'no') q.duda = true;
  }
  return t;
}
const lee = q => ({ conector: q.conector, pin: q.pin, cables: [...q.cables.values()] });

// El mismo circuito en el otro grupo de años. null si ese auto no tiene años o si no se pueden comparar.
export function enOtroAnio(autos, auto, c) {
  const o = autos.find(a => a.slug === auto.slug && a.id === auto.id && a.anio && a.anio.id !== auto.anio?.id); if (!auto.anio || !o) return null;
  const d = o.circuitos.find(x => corto(x.id) === sinCm(c.id)) || o.circuitos.find(x => corto(x.id) === corto(c.id) + '_cm'); // «_cm»: el de 2013 a 2017 con módulo de carrocería, que se compara con el de 2018
  return { auto: o, c: d, similar: d ? null : o.circuitos.find(x => corto(x.id) === corto(c.id) + '_sb') }; // «_sb»: el mismo sistema en el auto sin módulo de carrocería
}
// { filas: [{ ref, nombre, aqui, alla }], soloAqui: [nombres], soloAlla: [nombres], dudas: cables por comprobar }
export function cambios(c, d) {
  const A = terminales(c), B = terminales(d), filas = [], clave = q => [...q.cables.keys()].sort().join();
  for (const [r, a] of A) { const b = B.get(r); if (!b) continue; const otroPin = a.pin !== b.pin || a.conector !== b.conector, otroColor = a.cables.size && b.cables.size && clave(a) !== clave(b); if (otroPin || otroColor) filas.push({ ref: r, nombre: a.nombre, aqui: lee(a), alla: lee(b), otroPin }); }
  // terminal que en una de las dos láminas no se usa, en una pieza que está en ambas
  const comun = (X, Y) => [...X.values()].filter(q => !Y.has(q.ref) && [...Y.values()].some(z => partir(z.ref)[0] === partir(q.ref)[0]));
  for (const q of comun(A, B)) filas.push({ ref: q.ref, nombre: q.nombre, aqui: lee(q), alla: null }); for (const q of comun(B, A)) filas.push({ ref: null, nombre: q.nombre, aqui: null, alla: lee(q) });
  const nom = x => new Set(x.componentes.filter(k => k.tipo !== 'masa').map(k => k.nombre)), ids = x => new Set(x.componentes.map(k => k.id)), solo = (x, y) => { const n = nom(y), i = ids(y); return x.componentes.filter(k => k.tipo !== 'masa' && !n.has(k.nombre) && !i.has(k.id)).map(k => k.nombre); };
  return { filas, soloAqui: solo(c, d), soloAlla: solo(d, c), dudas: [c, d].reduce((n, x) => n + (x.respaldo?.no || 0), 0) };
}
// el sistema ya se cuenta con su dibujo sin módulo
const o18 = (autos, auto, k) => auto.circuitos.some(x => corto(x.id) === k);
// Resumen del auto completo: circuitos que cambian y los que existen en un solo grupo de años.
export function resumenAnios(autos, auto) {
  const r = { cambian: [], soloAqui: [], soloAlla: [], iguales: 0, sinLamina: 0, otro: null };
  for (const c of auto.circuitos) { if (c.modulo && c.pareja && o18(autos, auto, sinCm(c.id))) continue; const o = enOtroAnio(autos, auto, c); if (!o) return null; r.otro = o.auto; if (!o.c) { if (!o.similar) r.soloAqui.push(c); continue; } if (sinComparar(c, o.c)) { r.sinLamina++; continue; } const x = cambios(c, o.c), n = x.filas.length + x.soloAqui.length + x.soloAlla.length; if (n) r.cambian.push({ c, n, solo18: n === 1 && x.filas[0]?.ref === 'ecu.18' }); else r.iguales++; }
  if (r.otro) r.soloAlla = r.otro.circuitos.filter(c => !auto.circuitos.some(x => [corto(c.id), corto(c.id) + '_sb', corto(c.id) + '_cm', sinCm(c.id)].includes(corto(x.id))));
  return r;
}
// Sin lámina propia en uno de los dos grupos, decir que son iguales sería inventar.
export const sinComparar = (c, d) => c.estado?.nivel === 'no' || d.estado?.nivel === 'no';
