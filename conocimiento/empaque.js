// datos/fusibles.json va empacado: miles de fusibles, cajas y textos se repiten entre años y autos, y así
// el archivo pesa mucho menos y abre antes en el teléfono. `empacar` lo usa herramientas/armar-datos.mjs;
// `desempacar`, la app y las pruebas. Las cajas y los fusibles iguales son el mismo objeto: no se modifican.
//   s: textos · f: fusibles [pos, circuito, amp, otros] · r: relés [pos, circuito] · c: cajas [nombre, fusibles, relés] · t: tablas
const clavesF = new Set(['pos', 'circ', 'amp']);
export function empacar(tablas) {
  const s = [], f = [], r = [], c = [], vistos = new Map();
  const uno = (lista, k, hacer) => { let i = vistos.get(k); if (i === undefined) { i = lista.push(hacer()) - 1; vistos.set(k, i); } return i; };
  const t = v => v === undefined ? -1 : uno(s, 's' + v, () => v);
  const fus = x => {
    const otros = Object.fromEntries(Object.entries(x).filter(([k, v]) => !clavesF.has(k) && v !== undefined)), hay = Object.keys(otros).length;
    const e = [x.pos, t(x.circ)]; if (x.amp !== undefined || hay) e.push(x.amp ?? null); if (hay) e.push(otros);
    return uno(f, 'f' + JSON.stringify(e), () => e);
  };
  const caja = x => {
    const e = [t(x.nombre), x.fusibles.map(fus)]; if (x.reles.length) e.push(x.reles.map(y => { const q = [y.pos, t(y.circ)]; return uno(r, 'r' + JSON.stringify(q), () => q); }));
    return uno(c, 'c' + JSON.stringify(e), () => e);
  };
  const ts = tablas.map(x => ({ ...x, nota: x.nota === undefined ? undefined : t(x.nota), cajas: x.cajas.map(caja) }));
  return { s, f, r, c, t: ts };
}
export function desempacar(d) {
  if (d.tablas) return d.tablas;
  const { s } = d, par = (pos, i) => i < 0 ? { pos } : { pos, circ: s[i] };
  const f = d.f.map(([pos, i, amp, otros]) => { const o = par(pos, i); if (amp !== undefined && amp !== null) o.amp = amp; return otros ? Object.assign(o, otros) : o; });
  const r = d.r.map(([pos, i]) => par(pos, i));
  const c = d.c.map(([n, fs, rs]) => ({ nombre: s[n], fusibles: fs.map(i => f[i]), reles: rs ? rs.map(i => r[i]) : [] }));
  return d.t.map(x => ({ ...x, nota: x.nota === undefined ? undefined : s[x.nota], cajas: x.cajas.map(i => c[i]) }));
}
