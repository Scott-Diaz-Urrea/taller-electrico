// Lee un enchufe en una foto, dentro del equipo. No busca números: compara la foto con lo que ya se sabe (qué color de cable
// lleva cada pin) y elige las filas, la numeración y el lugar que mejor calzan con esos colores. Solo cálculo, sin pantalla.
// Foto pedida: lado de los cables, con el seguro arriba. Ahí se ven los colores, y Hyundai numera de izquierda a derecha.

// ---- colores: qué tan parecido es un punto de la foto a cada color de cable ----
export const COLORES = ['negro', 'gris', 'blanco', 'rojo', 'naranjo', 'amarillo', 'verde claro', 'verde', 'celeste', 'azul', 'violeta', 'rosado', 'café'];
const N = COLORES.length, ID = Object.fromEntries(COLORES.map((c, i) => [c, i]));
const lin = Float32Array.from({ length: 256 }, (_, i) => { const v = i / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
const f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
export function lab(r, g, b) {
  const R = lin[r], G = lin[g], B = lin[b], x = f((.4124 * R + .3576 * G + .1805 * B) / .9505), y = f(.2126 * R + .7152 * G + .0722 * B), z = f((.0193 * R + .1192 * G + .9505 * B) / 1.089);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
export function claseDe(r, g, b) {
  const [L, a, bb] = lab(r, g, b), C = Math.hypot(a, bb), h = (Math.atan2(bb, a) * 180 / Math.PI + 360) % 360;
  if (C < 11 || (L < 16 && C < 20)) return L < 34 ? ID.negro : L < 71 ? ID.gris : ID.blanco;
  if (h < 14 || h >= 338) return L > 56 && C < 58 ? ID.rosado : ID.rojo;
  if (h < 46) return L > 66 && C < 45 ? ID.rosado : C < 34 && L < 50 ? ID['café'] : ID.rojo;
  if (h < 76) return L < 47 || C < 32 ? L > 74 ? ID.blanco : ID['café'] : ID.naranjo;
  if (h < 104) return L < 38 ? ID['café'] : C < 24 ? L > 66 ? ID.blanco : ID.gris : ID.amarillo;
  if (h < 132) return L > 62 ? ID['verde claro'] : ID.verde;
  if (h < 196) return ID.verde;
  if (h < 262) return L > 58 ? ID.celeste : ID.azul;
  if (h < 304) return L > 66 ? ID.celeste : ID.azul;
  return L > 66 ? ID.rosado : ID.violeta;
}
// colores que con mala luz se confunden: cuánto vale ver uno cuando se espera el otro
const PARES = [['negro', 'gris', .35], ['gris', 'blanco', .45], ['rojo', 'naranjo', .35], ['rojo', 'rosado', .4], ['rojo', 'café', .35], ['naranjo', 'café', .4], ['naranjo', 'amarillo', .3], ['amarillo', 'blanco', .15], ['amarillo', 'verde claro', .3], ['verde claro', 'verde', .7], ['verde', 'celeste', .15], ['celeste', 'azul', .7], ['azul', 'violeta', .45], ['violeta', 'rosado', .3], ['café', 'negro', .3], ['café', 'gris', .2]];
const PARECE = Array.from({ length: N }, (_, i) => Float32Array.from({ length: N }, (_, j) => +(i === j))); PARES.forEach(([a, b, v]) => { PARECE[ID[a]][ID[b]] = PARECE[ID[b]][ID[a]] = v; });

// ---- la foto, reducida a clases de color, con sumas acumuladas para contar rápido dentro de cualquier caja ----
export function preparar({ data, width: w, height: h }) {
  const W = w + 1, S = Array.from({ length: N }, () => new Uint32Array(W * (h + 1)));
  for (let y = 0; y < h; y++) { const fila = new Uint32Array(N); for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; fila[claseDe(data[i], data[i + 1], data[i + 2])]++; for (let c = 0; c < N; c++) S[c][(y + 1) * W + x + 1] = S[c][y * W + x + 1] + fila[c]; } }
  const cuenta = (c, x0, y0, x1, y1) => S[c][y1 * W + x1] - S[c][y0 * W + x1] - S[c][y1 * W + x0] + S[c][y0 * W + x0];
  return { w, h, cuenta };
}
// colores de cable que hay en la foto, aunque sea en poca cantidad
export const presentes = p => new Set(COLORES.filter((_, c) => p.cuenta(c, 0, 0, p.w, p.h) > p.w * p.h * .002));
const corta = (v, a, b) => Math.max(a, Math.min(b, v));
function reparto(p, x0, y0, x1, y1) { // qué parte de la caja tiene cada color
  x0 = corta(Math.round(x0), 0, p.w - 1); y0 = corta(Math.round(y0), 0, p.h - 1); x1 = corta(Math.round(x1), x0 + 1, p.w); y1 = corta(Math.round(y1), y0 + 1, p.h);
  const a = (x1 - x0) * (y1 - y0), r = new Float32Array(N); for (let c = 0; c < N; c++) r[c] = p.cuenta(c, x0, y0, x1, y1) / a; return r;
}
const parecido = (r, c) => { let s = 0; for (let i = 0; i < N; i++) s += r[i] * PARECE[c][i]; return s; };

// ---- formas posibles: cuántas cavidades tiene cada fila ----
export function formas(max) {
  const l = [], tope = max + Math.max(2, Math.round(max * .34));
  for (let n = max; n <= tope; n++) for (let f = 1; f <= (max < 3 ? 2 : 4); f++) {
    if (f > 2 && n / f < 3) continue; if (f === 1 && n > 12) continue;
    if (n % f === 0) l.push(Array(f).fill(n / f)); else if (f === 2) l.push([Math.ceil(n / 2), Math.floor(n / 2)], [Math.floor(n / 2), Math.ceil(n / 2)]);
  }
  return l;
}
// Número de cada casilla. giro 0: desde arriba a la izquierda, por filas (lo usual en Hyundai visto por los cables).
// 1: desde arriba a la derecha. 2: desde abajo a la derecha (foto al revés). 3: desde abajo a la izquierda.
export function numerar(filas, giro) {
  let n = 0; const orden = giro > 1 ? filas.map((_, i) => filas.length - 1 - i) : filas.map((_, i) => i), r = [];
  for (const i of orden) { const l = Array.from({ length: filas[i] }, () => ++n); r[i] = giro === 1 || giro === 2 ? l.reverse() : l; }
  return r;
}
// Lugar de cada casilla dentro de una caja: [x, y, ancho, alto], todo de 0 a 1. Una fila más corta queda centrada.
export const casillas = filas => { const m = Math.max(...filas); return filas.map((c, r) => { const a = Math.min(1 / c, 1.5 / m), x0 = (1 - a * c) / 2; return Array.from({ length: c }, (_, i) => [x0 + a * i, r / filas.length, a, 1 / filas.length]); }); };

const COSTO_GIRO = [0, .3, .14, .4];
// color de la carcasa: el gris, negro o blanco que más ocupa la caja. Un cable de ese color casi no se distingue y prueba poco
const carcasa = (p, [x, y, w, h]) => { const r = reparto(p, x, y, x + w, y + h); return r[0] >= r[1] && r[0] >= r[2] ? 0 : r[1] >= r[2] ? 1 : 2; };
// colores vivos (sin el café, que se confunde con el suelo) justo afuera de la caja: si los hay, la caja quedó corta
function afuera(p, [x, y, w, h], filas) {
  const an = w / Math.max(...filas) * .8, al = h / filas.length * .8; let m = 0;
  for (const [a, b, c, d] of [[x - an, y, an, h], [x + w, y, an, h], [x, y - al, w, al], [x, y + h, w, al]]) { if (a + c < 2 || b + d < 2 || a > p.w - 2 || b > p.h - 2) continue; const z = reparto(p, a, b, a + c, b + d); let v = 0; for (let k = 3; k < N - 1; k++) v += z[k]; m = Math.max(m, v); }
  return m;
}
const pesoPin = (e, base) => e[0] !== base ? 1 : e[1] > 2 ? .7 : .2;
function puntaje(p, caja, filas, giro, pines, fondo, celdas, base, orillas) {
  const nums = numerar(filas, giro); let s = 0, k = 0;
  for (let i = 0; i < nums.length; i++) for (let j = 0; j < nums[i].length; j++) {
    const e = pines[nums[i][j]]; if (!e) continue; const r = celdas[i][j], w = pesoPin(e, base), linea = e[0] === base && e[1] > 2, c = linea ? e[1] : e[0]; k += w;
    const v = parecido(r, c) * (linea ? 2.2 : 1) + (e[1] >= 0 && !linea ? .35 * parecido(r, e[1]) : 0);
    s += w * (Math.log((v + .05) / (fondo[c] + .05)) + 1.6 * (parecido(r, c) - parecido(orillas[i][j], c)));
  }
  return k ? s / k : 0;
}
// lo que hay en el borde de cada casilla: ahí se debe ver carcasa y no el cable
const orillar = (p, [x, y, w, h], filas) => casillas(filas).map(l => l.map(([a, b, c, d]) => { const X = x + a * w, Y = y + b * h, W = c * w, H = d * h, g = .13, q = [[X - g * W, Y, 2 * g * W, H], [X + W - g * W, Y, 2 * g * W, H], [X, Y - g * H, W, 2 * g * H], [X, Y + H - g * H, W, 2 * g * H]].map(z => reparto(p, z[0], z[1], z[0] + z[2], z[1] + z[3])); return q[0].map((_, k) => (q[0][k] + q[1][k] + q[2][k] + q[3][k]) / 4); }));
const medir = (p, [x, y, w, h], filas) => casillas(filas).map(l => l.map(([a, b, c, d]) => reparto(p, x + (a + c * .2) * w, y + (b + d * .18) * h, x + (a + c * .8) * w, y + (b + d * .82) * h)));

// pines: { 1: ['rojo', 'negro'], … } lo que dice la lámina. op.caja: [x, y, ancho, alto] si ya se sabe dónde está (en puntos de p).
// op.filas y op.giro: fijados por la persona. op.rapido: menos intentos, para comparar entre muchos enchufes. Devuelve la mejor lectura: { caja, filas, giro, puntos, seguro (0 a 1) }.
export function leerEnchufe(p, pines, op = {}) {
  const P = {}; for (const [n, [c, g]] of Object.entries(pines)) if (c in ID) P[n] = [ID[c], g in ID ? ID[g] : -1];
  const nums = Object.keys(pines).map(Number), max = Math.max(1, ...nums), utiles = Object.keys(P).length, FS = op.filas ? [op.filas] : formas(max), giros = op.giro !== undefined ? [op.giro] : [0, 1, 2, 3];
  const fondo0 = reparto(p, 0, 0, p.w, p.h), fondo = Float32Array.from({ length: N }, (_, c) => parecido(fondo0, c));
  const prueba = (caja, solo) => { let mejor = null; for (const filas of solo || FS) {
    const m = Math.max(...filas), prop = (caja[2] / m) / (caja[3] / filas.length), forma = -.55 * Math.max(0, Math.abs(Math.log(prop / .85)) - .35) - .1 * (filas.reduce((a, b) => a + b, 0) - max) - (filas.length > 1 && filas[0] !== filas[filas.length - 1] ? .05 : 0);
    const celdas = medir(p, caja, filas), orillas = orillar(p, caja, filas), base = carcasa(p, caja), corto = 3.2 * afuera(p, caja, filas); for (const giro of giros) { const s = puntaje(p, caja, filas, giro, P, fondo, celdas, base, orillas) - corto + forma + .45 * Math.log(caja[2] / p.w) - (op.giro === undefined ? COSTO_GIRO[giro] : 0); const llave = filas + '|' + giro, antes = lista.get(llave); if (!antes || s > antes.s) lista.set(llave, { s, filas, giro, caja }); if (!mejor || s > mejor.s) mejor = { s, caja, filas, giro }; } }
    return mejor; };
  const lista = new Map(); let M = null; const mira = (caja, solo) => { const r = prueba(caja, solo); if (!M || r.s > M.s) M = r; return r; };
  if (op.caja) { const [x, y, w, h] = op.caja; mira(op.caja); if (op.ajusta) for (const e of [.88, 1, 1.1]) for (const g of [.88, 1, 1.1]) for (const dx of [-.06, 0, .06]) for (const dy of [-.06, 0, .06]) mira([x + w * (dx + (1 - e) / 2), y + h * (dy + (1 - g) / 2), w * e, h * g]); }
  else {
    // sin caja: se recorre la foto con cajas de varios tamaños y luego se afina la mejor
    const semillas = []; for (const w of op.rapido ? [.36, .52, .74, .92] : [.3, .38, .48, .6, .75, .92]) for (const fi of FS.slice(0, op.rapido ? 4 : 8)) { const an = w * p.w, al = an / Math.max(...fi) * fi.length / .85; if (al > p.h || al < 6) continue;
      const px = Math.max(3, an / Math.max(...fi) * .4), py = Math.max(3, al / fi.length * .4); for (let x = 0; x + an <= p.w; x += px) for (let y = 0; y + al <= p.h; y += py) semillas.push(mira([x, y, an, al], [fi])); }
    if (!M) semillas.push(mira([p.w * .1, p.h * .1, p.w * .8, p.h * .8]));
    // las mejores que estén en lugares distintos
    const elegidas = []; for (const z of semillas.sort((a, b) => b.s - a.s)) { if (elegidas.length > (op.rapido ? 1 : 9)) break; if (!elegidas.some(q => q.filas === z.filas && Math.abs(q.caja[0] - z.caja[0]) + Math.abs(q.caja[1] - z.caja[1]) + Math.abs(q.caja[2] - z.caja[2]) < z.caja[2] * .2)) elegidas.push(z); }
    let U = null; for (const z of elegidas) { M = z; for (const paso of op.rapido ? [.14, .06] : [.14, .07, .035]) for (let v = 0; v < 2; v++) { const [x, y, w, h] = M.caja, fi = [M.filas]; for (const [a, b, c, d] of [[1, 0, 0, 0], [-1, 0, 0, 0], [0, 1, 0, 0], [0, -1, 0, 0], [0, 0, 1, 0], [0, 0, -1, 0], [0, 0, 0, 1], [0, 0, 0, -1], [-.5, 0, 1, 0], [.5, 0, -1, 0], [0, -.5, 0, 1], [0, .5, 0, -1]]) { const n = [x + a * paso * w, y + b * paso * h, w * (1 + c * paso), h * (1 + d * paso)]; if (n[0] >= -2 && n[1] >= -2 && n[0] + n[2] <= p.w + 2 && n[1] + n[3] <= p.h + 2) mira(n, fi); } } if (!U || M.s > U.s) U = M; }
    M = U; if (!op.rapido) mira(M.caja, FS);
  }
  // seguridad: cuánto calzan los colores y cuánto le gana a la mejor lectura que pone algún pin conocido en otro lugar
  const donde = ({ caja: [x, y, w, h], filas, giro }) => { const C = casillas(filas), o = {}; numerar(filas, giro).forEach((l, i) => l.forEach((n, j) => { if (P[n]) o[n] = [x + (C[i][j][0] + C[i][j][2] / 2) * w, y + (C[i][j][1] + C[i][j][3] / 2) * h]; })); return o; }, A = donde(M), paso = Math.min(M.caja[2] / Math.max(...M.filas), M.caja[3] / M.filas.length) * .6;
  const otra = [...lista.values()].filter(z => { const B = donde(z); return Object.keys(A).some(n => !B[n] || Math.hypot(A[n][0] - B[n][0], A[n][1] - B[n][1]) > paso); }).reduce((m, z) => Math.max(m, z.s), -9), pinesLeidos = leerPines(p, M.caja, M.filas, M.giro, pines), base = carcasa(p, M.caja), pesos = n => pesoPin(P[n], base), bien = pinesLeidos.filter(q => q.calza === 'si' && P[q.n]).reduce((t, q) => t + pesos(q.n), 0), vale = Object.keys(P).reduce((t, n) => t + pesos(n), 0);
  const seguro = utiles ? corta(corta(bien / vale, 0, 1) ** 1.5 * corta(1.15 - 2.5 * afuera(p, M.caja, M.filas), 0, 1) * corta(.35 + (M.s - otra) * 1.8, .1, 1) * corta(.15 + vale * .17, 0, 1), 0, 1) : 0;
  return { caja: M.caja, filas: M.filas, giro: M.giro, puntos: M.s, seguro, pines: pinesLeidos };
}
// Qué color se ve en cada pin conocido. calza: 'si', 'no' (se ve otro color con claridad) o 'duda' (no se distingue).
export function leerPines(p, caja, filas, giro, pines) {
  const celdas = medir(p, caja, filas), nums = numerar(filas, giro), funda = carcasa(p, caja), todas = celdas.flat(), base = Float32Array.from({ length: N }, (_, c) => { const v = todas.map(r => r[c]).sort((a, b) => a - b); return v[v.length * .25 | 0]; }), r = [];
  nums.forEach((l, i) => l.forEach((n, j) => { const e = pines[n]; if (!e) return; const z = celdas[i][j], sobre = Array.from(z, (v, c) => v - base[c] * .9), orden = sobre.map((v, c) => [v, c]).sort((a, b) => b[0] - a[0]), visto = orden[0][0] > .12 ? COLORES[orden[0][1]] : COLORES[z.indexOf(Math.max(...z))];
    const c = ID[e[0]], v = c === undefined ? 0 : parecido(z, c), cumple = c !== undefined && (z[c] > .3 || (v > .3 && sobre[c] > .1) || (PARECE[c][ID[visto]] >= .35 && v > .25)), suyo = PARECE[c ?? 0][ID[visto]] >= .35;
    r.push({ n, esperado: e, visto, calza: c === funda ? ID[e[1]] > 2 && z[ID[e[1]]] > .05 ? 'si' : 'duda' : cumple && (suyo || z[c] > .4) ? 'si' : c !== undefined && !suyo && ID[visto] > 2 && orden[0][0] > (c > 2 ? .4 : .55) ? 'no' : 'duda' }); }));
  return r.sort((a, b) => a.n - b.n);
}

// Qué tan bien explica este enchufe la foto, para comparar entre enchufes distintos: suma lo que calza y resta lo que sobra,
// tanto los colores que se ven y el enchufe no tiene como los pines que no calzan.
export function explica(p, r, pines) {
  const suyos = new Set(Object.values(pines).flat().filter(c => c in ID).map(c => ID[c])), nums = numerar(r.filas, r.giro), celdas = medir(p, r.caja, r.filas); let ajenas = 0;
  celdas.forEach((l, i) => l.forEach((z, j) => { if (pines[nums[i][j]]) return; let v = 0; for (let c = 3; c < N - 1; c++) v += z[c]; if (v > .4) ajenas++; }));
  const [x, y, w, h] = r.caja, alto = h / r.filas.length, an = w / Math.max(...r.filas), cerca = [[x - an, y, an, h], [x + w, y, an, h], [x, y - alto, w, alto], [x, y + h, w, alto]].reduce((t, [a, b, c, d]) => { if (a < 0 || b < 0 || a + c > p.w || b + d > p.h) return t; const z = reparto(p, a, b, a + c, b + d); let v = 0; for (let k = 3; k < N - 1; k++) v += z[k]; return t + v; }, 0);
  const si = r.pines.filter(q => q.calza === 'si').length, vivos = r.pines.filter(q => ID[q.esperado[0]] > 2 && q.calza === 'si').length;
  return si + vivos - 1.6 * (r.pines.length - si) - 1.5 * ajenas - 3 * cerca + r.puntos * .5;
}

// ---- geometría ----
function resolver(A, b) { const n = b.length; for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]]; if (Math.abs(A[i][i]) < 1e-12) return null; for (let r = 0; r < n; r++) if (r !== i) { const k = A[r][i] / A[i][i]; for (let c = i; c < n; c++) A[r][c] -= k * A[i][c]; b[r] -= k * b[i]; } } return b.map((v, i) => v / A[i][i]); }
// Lleva puntos de un plano a otro (cuatro o más pares; con más, el mejor promedio). Devuelve la función, o nulo si no alcanza.
export function homografia(de, a) {
  if (de.length < 4) return null; const nor = l => { const cx = l.reduce((s, p) => s + p[0], 0) / l.length, cy = l.reduce((s, p) => s + p[1], 0) / l.length, k = l.reduce((s, p) => s + Math.hypot(p[0] - cx, p[1] - cy), 0) / l.length || 1; return { cx, cy, k, l: l.map(p => [(p[0] - cx) / k, (p[1] - cy) / k]) }; };
  const D = nor(de), E = nor(a), M = Array.from({ length: 8 }, () => Array(8).fill(0)), v = Array(8).fill(0);
  D.l.forEach(([x, y], i) => { const [u, w] = E.l[i]; for (const [f, t] of [[[x, y, 1, 0, 0, 0, -u * x, -u * y], u], [[0, 0, 0, x, y, 1, -w * x, -w * y], w]]) for (let r = 0; r < 8; r++) { v[r] += f[r] * t; for (let c = 0; c < 8; c++) M[r][c] += f[r] * f[c]; } });
  const h = resolver(M, v); if (!h || h.some(x => !isFinite(x))) return null;
  return ([x, y]) => { const X = (x - D.cx) / D.k, Y = (y - D.cy) / D.k, d = h[6] * X + h[7] * Y + 1; return [(h[0] * X + h[1] * Y + h[2]) / d * E.k + E.cx, (h[3] * X + h[4] * Y + h[5]) / d * E.k + E.cy]; };
}
// Dónde estaba la cámara: con cuatro o más piezas marcadas busca posición, giro y acercamiento que las hacen calzar.
// xyz: lugares en el auto; uv: en la foto, de 0 a 1; forma: ancho / alto; inicio: { de, a } desde dónde y hacia dónde se pide la foto.
export function camara(xyz, uv, forma, inicio) {
  if (xyz.length < 4) return null; const { de, a } = inicio, dx = a.map((v, i) => v - de[i]), ini = [...de, Math.atan2(dx[2], dx[0]), Math.atan2(dx[1], Math.hypot(dx[0], dx[2])), 0, Math.log(1.25)], peso = [.02, .02, .02, .04, .04, .06, .09]; // cuánto cuesta alejarse de lo esperado
  const ver = (q, [x, y, z]) => { const X = x - q[0], Y = y - q[1], Z = z - q[2], c = Math.cos(q[3]), s = Math.sin(q[3]), p = Math.cos(q[4]), t = Math.sin(q[4]), h = X * c + Z * s, der = -X * s + Z * c, fondo = h * p + Y * t, arr = Y * p - h * t, r = Math.cos(q[5]), w = Math.sin(q[5]), k = Math.exp(q[6]) / Math.max(.05, fondo); return [.5 + k * (der * r + arr * w) / forma, .5 - k * (arr * r - der * w), fondo]; };
  const res = q => { const r = []; xyz.forEach((p, i) => { const v = ver(q, p); r.push(v[0] - uv[i][0], v[1] - uv[i][1]); }); q.forEach((v, i) => r.push((v - ini[i]) * peso[i] * .35)); return r; }, suma = r => r.reduce((t, v) => t + v * v, 0);
  let q = [...ini], r = res(q), e = suma(r), mu = 1e-3;
  for (let n = 0; n < 120 && mu < 1e8; n++) {
    const J = q.map((v, i) => { const g = [...q], d = 1e-5; g[i] += d; return res(g).map((x, k) => (x - r[k]) / d); }), A = q.map((_, i) => q.map((_, j) => J[i].reduce((t, v, k) => t + v * J[j][k], 0) * (i === j ? 1 + mu : 1))), b = q.map((_, i) => -J[i].reduce((t, v, k) => t + v * r[k], 0)), d = resolver(A, b); if (!d) break;
    const g = q.map((v, i) => v + d[i]), rg = res(g), eg = suma(rg); if (eg < e) { const poco = e - eg < 1e-12; q = g; r = rg; e = eg; mu = Math.max(1e-9, mu / 4); if (poco) break; } else mu *= 5;
  }
  return p => { const v = ver(q, p); return v[2] > .05 ? [v[0], v[1]] : [-9, -9]; };
}
// Endereza las cuatro esquinas marcadas en la foto: [arriba izq, arriba der, abajo der, abajo izq].
export function enderezar({ data, width: w, height: h }, esq, W, H) {
  const g = homografia([[0, 0], [W, 0], [W, H], [0, H]], esq), o = new Uint8ClampedArray(W * H * 4); if (!g) return null;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const [u, v] = g([x + .5, y + .5]), i = (corta(v | 0, 0, h - 1) * w + corta(u | 0, 0, w - 1)) * 4, j = (y * W + x) * 4; o[j] = data[i]; o[j + 1] = data[i + 1]; o[j + 2] = data[i + 2]; o[j + 3] = 255; }
  return { data: o, width: W, height: H };
}
