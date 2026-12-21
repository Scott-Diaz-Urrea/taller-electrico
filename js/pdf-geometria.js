// Geometría de una hoja de diagrama (estilo LEMON/Mitchell), leída en el navegador desde el
// mismo PDF: cajas de componentes (relleno lila), trazos de cables (líneas de color con grosor
// de cable) agrupados en redes, y textos con su caja. Es el mismo criterio que
// herramientas/conexiones_pdf.py, así no hay que rehacer --conexiones para tener el dibujo
// interactivo: con la geometría se ilumina el cable tocado y se cruza con lo que se leyó
// antes (campo `conexiones`) para validar color y circuito.
// Coordenadas: puntos de la página con origen arriba a la izquierda (viewport a escala 1).

export const RE = {
  color: /^(?:BLK|WHT|RED|GRN|BLU|YEL|BRN|GRY|ORG|ORN|VIO|PPL|PNK|TAN|NATURAL|LT ?GRN|DK ?GRN|LT ?BLU|DK ?BLU|SIL|NAT|CLR)(?:\/(?:BLK|WHT|RED|GRN|BLU|YEL|BRN|GRY|ORG|ORN|VIO|PPL|PNK|TAN|LT ?GRN|DK ?GRN|LT ?BLU|DK ?BLU|NAT))*$/,
  empalme: /^S[P]?\d{2,5}[A-Z]?$/,
  masa: /^G\d{2,5}[A-Z]?$/,
  pin: /^\d{1,3}[A-Z]?$|^[A-H]\d{1,2}$/,
  circuito: /^(?:[A-Z]{1,2}\d{1,4}[A-Z]?|XY\d+[A-Z]?)$/,
};
const OP = { moveTo: 13, lineTo: 14, curveTo: 15, curveTo2: 16, curveTo3: 17, closePath: 18, rectangle: 19 };

const mult = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const aplicar = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
const hex = c => '#' + [0, 1, 2].map(i => Math.round(c?.[i] ?? 0).toString(16).padStart(2, '0')).join('');
// distancia de un punto o un tramo (horizontal/vertical) a una caja
export function distCaja(x0, y0, x1, y1, r) {
  const ax = Math.min(x0, x1), bx = Math.max(x0, x1), ay = Math.min(y0, y1), by = Math.max(y0, y1);
  return Math.hypot(Math.max(r[0] - bx, 0, ax - r[2]), Math.max(r[1] - by, 0, ay - r[3]));
}

export async function geometria(lib, page) {
  const vp = page.getViewport({ scale: 1 });
  const [ol, tc] = await Promise.all([page.getOperatorList(), page.getTextContent()]);
  // textos (cada trozo con su caja en la página, alta como la línea de pymupdf)
  const textos = [];
  for (const it of tc.items) {
    const t = (it.str || '').trim(); if (!t) continue;
    const m = mult(vp.transform, it.transform), alto = Math.hypot(it.transform[2], it.transform[3]) || it.height || 1;
    const vert = Math.abs(it.transform[1]) > Math.abs(it.transform[0]);
    const esc = Math.hypot(vp.transform[0], vp.transform[1]);
    const pts = [[0, -0.3], [it.width / (Math.hypot(it.transform[0], it.transform[1]) || 1), -0.3], [0, 1.05], [it.width / (Math.hypot(it.transform[0], it.transform[1]) || 1), 1.05]]
      .map(([x, y]) => aplicar(m, x, y));
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    textos.push({ t: t.replace(/\s+/g, ' '), r: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], alto: alto * esc, vert });
  }
  const alturas = textos.map(x => x.alto).sort((a, b) => a - b);
  const k = alturas.length ? alturas[alturas.length >> 1] * 1.35 / 9.2 : 1; // como pymupdf: alto de la línea (ascendente + descendente) ≈ 1,35 × letra

  // dibujo: recorre las operaciones con su estado gráfico
  let st = { ctm: vp.transform.slice(), trazo: [0, 0, 0], relleno: [0, 0, 0], ancho: 1 };
  const pila = [], segs = [], cajas = [];
  let camino = [];
  const { fnArray: fns, argsArray: args } = ol, O = lib.OPS;
  for (let i = 0; i < fns.length; i++) {
    const f = fns[i], a = args[i];
    if (f === O.save) pila.push({ ...st, ctm: st.ctm.slice() });
    else if (f === O.restore) st = pila.pop() || st;
    else if (f === O.transform) st.ctm = mult(st.ctm, a);
    else if (f === O.setStrokeRGBColor) st.trazo = [a[0], a[1], a[2]];
    else if (f === O.setFillRGBColor) st.relleno = [a[0], a[1], a[2]];
    else if (f === O.setLineWidth) st.ancho = a[0];
    else if (f === O.constructPath) {
      const [ops, nums] = a; let j = 0, cur = null, ini = null;
      for (const o of ops) {
        if (o === OP.moveTo) { cur = aplicar(st.ctm, nums[j], nums[j + 1]); ini = cur; j += 2; }
        else if (o === OP.lineTo) { const p = aplicar(st.ctm, nums[j], nums[j + 1]); j += 2; if (cur) camino.push(['l', cur, p]); cur = p; }
        else if (o === OP.curveTo) { const p = aplicar(st.ctm, nums[j + 4], nums[j + 5]); j += 6; cur = p; }
        else if (o === OP.curveTo2 || o === OP.curveTo3) { const p = aplicar(st.ctm, nums[j + 2], nums[j + 3]); j += 4; cur = p; }
        else if (o === OP.closePath) { cur = ini; }
        else if (o === OP.rectangle) {
          const [x, y, w, h] = nums.slice(j, j + 4); j += 4;
          const p = [aplicar(st.ctm, x, y), aplicar(st.ctm, x + w, y + h)];
          camino.push(['r', [Math.min(p[0][0], p[1][0]), Math.min(p[0][1], p[1][1]), Math.max(p[0][0], p[1][0]), Math.max(p[0][1], p[1][1])]]);
        }
      }
    } else if (f === O.stroke || f === O.closeStroke) {
      const c = st.trazo, negro = c[0] < 2 && c[1] < 2 && c[2] < 2;
      const ancho = st.ancho * Math.sqrt(Math.abs(st.ctm[0] * st.ctm[3] - st.ctm[1] * st.ctm[2]));
      if (!negro && ancho >= 1.0 * k) for (const s of camino) if (s[0] === 'l') segs.push({ a: s[1], b: s[2], c: hex(c) });
      camino = [];
    } else if (f === O.fill || f === O.eoFill) {
      const c = st.relleno;
      if (Math.abs(c[0] - 204) < 2 && Math.abs(c[1] - 204) < 2 && c[2] > 252) for (const s of camino) if (s[0] === 'r') cajas.push(s[1]);
      camino = [];
    } else if (f === O.endPath || f === O.fillStroke || f === O.eoFillStroke || f === O.closeFillStroke || f === O.closeEOFillStroke) camino = [];
  }

  // redes: tramos que se tocan
  const padre = segs.map((_, i) => i);
  const raiz = i => { while (padre[i] !== i) { padre[i] = padre[padre[i]]; i = padre[i]; } return i; };
  const TOL = 1.6 * k, celda = new Map(), clave = (x, y) => `${Math.floor(x / TOL)},${Math.floor(y / TOL)}`;
  segs.forEach((s, i) => { for (const p of [s.a, s.b]) { const c = clave(...p); if (!celda.has(c)) celda.set(c, []); celda.get(c).push([p, i]); } });
  segs.forEach((s, i) => {
    for (const p of [s.a, s.b]) {
      const cx = Math.floor(p[0] / TOL), cy = Math.floor(p[1] / TOL);
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (const [q, j] of celda.get(`${cx + dx},${cy + dy}`) || [])
        if (j !== i && Math.abs(p[0] - q[0]) < TOL && Math.abs(p[1] - q[1]) < TOL) padre[raiz(i)] = raiz(j);
    }
  });
  const grupos = new Map();
  segs.forEach((s, i) => { const r = raiz(i); if (!grupos.has(r)) grupos.set(r, []); grupos.get(r).push(s); });
  // todas las redes cuentan para decidir de quién es un rótulo (también las muy cortas, como en el .py)
  const todas = [...grupos.values()].map(ss => {
    const xs = ss.flatMap(s => [s.a[0], s.b[0]]), ys = ss.flatMap(s => [s.a[1], s.b[1]]);
    return { ss, segs: ss.map(s => [s.a[0], s.a[1], s.b[0], s.b[1]]), caja: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], colores: [], circuitos: [], rotulos: [] };
  });
  const dRed = (red, r) => Math.min(...red.segs.map(s => distCaja(s[0], s[1], s[2], s[3], r)));
  // un rótulo es de la red más cercana, y también de las que estén a medio punto de esa (como el .py)
  const centroCerca = r => cajas.some(c => distCaja((r[0] + r[2]) / 2, (r[1] + r[3]) / 2, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2, c) < 8 * k);
  for (const t of textos) {
    const esColor = RE.color.test(t.t), esCirc = !esColor && RE.circuito.test(t.t) && !RE.pin.test(t.t) && !RE.empalme.test(t.t) && !RE.masa.test(t.t);
    if (!esColor && (!esCirc || centroCerca(t.r))) continue;
    const lim = (esColor ? 8 : 11) * k, ds = [];
    for (const red of todas) if (distCaja(...red.caja, t.r) < lim) ds.push([dRed(red, t.r), red]);
    if (!ds.length) continue;
    const min = Math.min(...ds.map(x => x[0]));
    for (const [d, red] of ds) if (d < lim && d <= min + 0.5) { (esColor ? red.colores : red.circuitos).push({ t: t.t, d }); red.rotulos.push(t.r); }
  }
  const redes = [];
  for (const red of todas) {
    const ss = red.ss, largo = ss.reduce((t, s) => t + Math.hypot(s.a[0] - s.b[0], s.a[1] - s.b[1]), 0);
    if (largo < 8 * k) continue;
    const grado = new Map();
    for (const s of ss) for (const p of [s.a, s.b]) { const c = `${Math.round(p[0])},${Math.round(p[1])}`; grado.set(c, (grado.get(c) || 0) + 1); }
    const extremos = [...grado].filter(([, v]) => v === 1).map(([c]) => c.split(',').map(Number));
    redes.push({ id: redes.length, segs: red.segs, trazo: ss[0].c, largo, extremos, caja: red.caja, colores: red.colores, circuitos: red.circuitos, rotulos: red.rotulos });
  }
  // números de pin junto a las puntas (para marcar en la hoja dónde se leyeron)
  const pines = textos.filter(t => RE.pin.test(t.t));
  for (const red of redes) for (const [x, y] of red.extremos) {
    let mejor = null, dm = 14 * k;
    for (const t of pines) { const d = distCaja(x, y, x, y, t.r); if (d < dm) { dm = d; mejor = t; } }
    if (mejor) red.rotulos.push(mejor.r);
  }
  for (const red of redes) {
    red.colores = [...new Set(red.colores.sort((a, b) => a.d - b.d).map(x => x.t))];
    red.circuitos = [...new Set(red.circuitos.sort((a, b) => a.d - b.d).map(x => x.t))];
  }
  return { ancho: vp.width, alto: vp.height, k, cajas, redes, textos };
}

// Une cada cable leído antes (conexiones.cables de esta página) con una red del dibujo.
// El .py recorre las redes en el mismo orden (por el primer tramo dibujado) y descarta
// algunas, así que los cables de la página son una subsecuencia de `geo.redes`: se alinean
// las dos listas en orden exigiendo el mismo color (y circuito). Lo que no calce queda sin
// pareja y se marca dudoso.
// Devuelve { porCable: Map(índice en cables → id de red), porRed: Map(id de red → índice) }.
export const clavesColor = c => String(c || '').replace(/\s*\(OR [^)]*\)/g, '').split(' / ').map(x => x.trim()).filter(Boolean).sort().join('|');
export function compatible(c, red) {
  const kk = String(c.k || '').split(', ').filter(Boolean);
  return clavesColor(c.c) === red.colores.slice().sort().join('|') && kk.every(x => red.circuitos.includes(x));
}
export function emparejar(geo, cables, pagina) {
  // alineación de las dos secuencias (como un diff): 2 puntos si calzan color y circuito, 1 si solo el color
  const cs = cables.map((c, i) => [c, i]).filter(([c]) => c.p === pagina), rs = geo.redes, n = cs.length, m = rs.length;
  const peso = (c, r) => compatible(c, r) ? 2 : clavesColor(c.c) === r.colores.slice().sort().join('|') && clavesColor(c.c) ? 1 : 0;
  const T = Array.from({ length: n + 1 }, () => new Float32Array(m + 1));
  for (let a = n - 1; a >= 0; a--) for (let b = m - 1; b >= 0; b--) {
    const w = peso(cs[a][0], rs[b]);
    T[a][b] = Math.max(T[a + 1][b], T[a][b + 1], w ? w + T[a + 1][b + 1] : 0);
  }
  const porCable = new Map(), porRed = new Map();
  for (let a = 0, b = 0; a < n && b < m;) {
    const w = peso(cs[a][0], rs[b]);
    if (w && T[a][b] === w + T[a + 1][b + 1]) { porCable.set(cs[a][1], rs[b].id); porRed.set(rs[b].id, cs[a][1]); a++; b++; }
    else if (T[a + 1][b] >= T[a][b + 1]) a++; else b++;
  }
  // segunda pasada: un cable que quedó fuera del orden (la lista y el dibujo no siempre van en la misma
  // secuencia) se une a una red libre solo si es la ÚNICA compatible; si hay dos o más, queda sin trazo.
  for (const peso0 of [2, 1]) for (const [c, i] of cs) {
    if (porCable.has(i)) continue;
    const libres = rs.filter(r => !porRed.has(r.id) && peso(c, r) === peso0);
    if (libres.length === 1) { porCable.set(i, libres[0].id); porRed.set(libres[0].id, i); }
  }
  return { porCable, porRed };
}
