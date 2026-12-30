// Qué tan completo está cada auto con pines y colores propios, y qué le falta. Es la vara para replicar el Grand i10.
// Uso: node taller-electrico/conocimiento/medir-auto.mjs [slug]        (sin slug: todos)   --detalle: nombra lo que falta
import { AUTOS } from './autos.js';
import { MODELOS_3D } from './autos-3d.js';
import { estadoInicial, fallasDe, resolver, nivel, noMedir } from './simular.js';

const args = process.argv.slice(2), detalle = args.includes('--detalle'), pedido = args.find(a => !a.startsWith('--'));
const autos = AUTOS.filter(a => !pedido || a.slug === pedido), partir = r => { const i = r.indexOf('.'); return [r.slice(0, i), r.slice(i + 1)]; };
if (!autos.length) { console.error('No hay un auto con pines propios con ese nombre. Hay: ' + [...new Set(AUTOS.map(a => a.slug))].join(', ')); process.exit(1); }
const enchufeDe = (k, n) => { let r = /^([A-D])(\d+)$/.exec(n); if (r) return `${k.conector}-${r[1]}`; r = /^([A-Z]\d+)-(\d+)$/.exec(n); return r ? r[1] : k.conector; };
const PASIVA = /^(bateria|fusible|rele|masa)$/;

for (const a of autos) {
  const M = MODELOS_3D[a.slug] ? (await MODELOS_3D[a.slug]()).default : null, falta = {}, cuenta = {};
  const mide = (que, bien, nombre) => { const c = cuenta[que] ||= [0, 0]; c[1]++; if (bien) c[0]++; else (falta[que] ||= new Map()).set(nombre, (falta[que].get(nombre) || 0) + 1); };
  for (const c of a.circuitos) {
    const comp = Object.fromEntries(c.componentes.map(k => [k.id, k]));
    for (const x of c.conexiones) {
      if (!x.color && !x.pinDesde && !x.pinHasta) continue; // unión interna de una caja: no es un cable a la vista
      mide('Cables con su color', !!x.color, `${c.id}: ${x.desde} a ${x.hasta}`);
      if (a.anio) mide('Cables confirmados en láminas de esos años', x.resp === undefined || x.resp !== 'no', `${c.id}: ${x.desde} a ${x.hasta}`);
    }
    for (const k of c.componentes) if (!PASIVA.test(k.tipo) && !/caja del panel/i.test(k.nombre)) {
      mide('Piezas con código de enchufe', !!k.conector, `${k.nombre} (${c.id})`);
      if (M) mide('Piezas con su lugar en el auto 3D', (M.para?.(c) || M).sitioDe(c, k).exacto, `${k.nombre} (${c.id})`);
      if (k.conector) for (const e of new Set(c.conexiones.flatMap(x => [x.desde, x.hasta]).filter(r => partir(r)[0] === k.id).map(r => k.pin?.[partir(r)[1]] || partir(r)[1]).filter(n => /\d$/.test(n)).map(n => enchufeDe(k, n)))) mide('Enchufes con su forma', k.tipo === 'computador' || !!a.enchufes?.[e], e);
    }
    mide('Sistemas con pruebas paso a paso', c.diagnostico.length >= 3, c.id);
    c.diagnostico.forEach((d, i) => mide('Pruebas que apuntan a un pin', !!d.ver || /^(mira|escucha|prueba|prende|acciona|pon |pasa |mueve|pliega|cierra|siéntate|aprieta|mide las|escáner|dato|testigo|nivel|depósito|a la vista|la pila|sobre )/i.test(d.medir?.punto || ''), `${c.id} paso ${i + 1}: ${d.paso}`));
    const e = estadoInicial(c), V = resolver(c, e).V, F = fallasDe(c);
    mide('Sistemas con falla para practicar', F.some(f => { const W = resolver(c, e, f).V; return Object.keys(V).some(r => !noMedir(c, r) && comp[partir(r)[0]]?.tipo !== 'masa' && nivel(c, V[r]) !== nivel(c, W[r] ?? 0)); }), c.id);
  }
  for (const [cod, q] of Object.entries(a.codigos)) mide('Códigos que muestran el lugar de la falla', !!(q.circ && q.ver) || !!(q.circ && q.comp), cod);
  console.log(`\n${a.slug}, motor ${a.id}${a.anio ? ', ' + a.anio.etiqueta : ''}: ${a.circuitos.length} sistemas, ${Object.keys(a.codigos).length} códigos${M ? '' : ', sin auto en 3D'}`);
  for (const [que, [b, t]] of Object.entries(cuenta)) { console.log(`  ${String(Math.floor(b / t * 100)).padStart(3)} %  ${que} (${b} de ${t})`); if (detalle && falta[que]) console.log('         falta: ' + [...falta[que]].sort((x, y) => y[1] - x[1]).slice(0, 60).map(([n, v]) => n + (v > 1 ? ` x${v}` : '')).join('; ')); }
}
