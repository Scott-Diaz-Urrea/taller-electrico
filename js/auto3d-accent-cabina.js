// Interior del Accent RB, dibujado por código a partir de fotos del auto y de los dibujos del manual de taller: consola central en
// escudo con borde plateado, dos relojes redondos con la pantalla al medio, aire con una perilla a cada lado y su pantalla, panel del
// encendedor, palanca con fuelle y vidrios en la puerta del conductor. El color de los plásticos y los botones de la radio son aproximados.
// Trabaja sobre el molde sin estirar y recibe de auto3d.js los materiales y ayudas (c).
import * as T from '../vendor/three/three.js';

const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineCap = x.lineJoin = 'round'; f(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const V = (...p) => new T.Vector3(...p), TAU = Math.PI * 2, LETRA = 'Saira, sans-serif', BL = '#eef1f3';
const linea = (x, color, ancho, ...ps) => { x.beginPath(); ps.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p)); x.strokeStyle = color; x.lineWidth = ancho; x.stroke(); };
const caja2 = (x, a, b, w, h, r, relleno, borde, ancho = 3) => { x.beginPath(); x.roundRect(a, b, w, h, r); if (relleno) { x.fillStyle = relleno; x.fill(); } if (borde) { x.strokeStyle = borde; x.lineWidth = ancho; x.stroke(); } };
const aro = (x, a, b, r, relleno, borde, ancho = 4) => { x.beginPath(); x.arc(a, b, r, 0, TAU); if (relleno) { x.fillStyle = relleno; x.fill(); } if (borde) { x.strokeStyle = borde; x.lineWidth = ancho; x.stroke(); } };
const texto = (x, t, a, b, px, color = BL, peso = 600) => { x.font = `${peso} ${px}px ${LETRA}`; x.fillStyle = color; x.fillText(t, a, b); };

// Cuadro: revoluciones de 0 a 8 a la izquierda, velocidad de 0 a 220 a la derecha, pantalla al medio y testigos abajo
const cuadro = () => lienzo(1280, 512, (x, w, h) => {
  x.fillStyle = '#0b0c0e'; x.fillRect(0, 0, w, h); const P = Math.PI;
  for (const [cx, n, sub, paso, rojo] of [[300, 8, 5, 1, 6.5], [980, 11, 2, 20, 99]]) { const cy = 262, R = 226; aro(x, cx, cy, R, '#131518', '#aab1b7', 10); aro(x, cx, cy, R * .52, '#1a1c20', '#43484d', 4);
    for (let i = 0; i <= n * sub; i++) { const t = P * (.78 + 1.44 * i / (n * sub)), c = Math.cos(t), s = Math.sin(t), g = i % sub === 0, r = R - 12, k = i / sub >= rojo ? '#e5322b' : BL; linea(x, k, g ? 7 : 3, [cx + c * r, cy + s * r], [cx + c * (r - (g ? 30 : 17)), cy + s * (r - (g ? 30 : 17))]); if (g) texto(x, i / sub * paso, cx + c * (r - 58), cy + s * (r - 56), n > 8 ? 32 : 42, k); }
    texto(x, n > 8 ? 'km/h' : 'x1000 rpm', cx, cy + 74, 25, '#c3cacf'); const t = P * .78; linea(x, '#e5322b', 11, [cx, cy], [cx + Math.cos(t) * 172, cy + Math.sin(t) * 172]); aro(x, cx, cy, 34, '#2a2d31', '#50555b'); }
  caja2(x, 548, 62, 184, 190, 14, '#27455c', '#0a0b0c', 6); const N = '#cfe6f2'; for (const [a, l] of [[590, 'H C'], [690, 'F E']]) { for (let i = 0; i < 8; i++) { x.globalAlpha = a < 600 && i < 4 ? .25 : 1; x.fillStyle = N; x.fillRect(a - 11, 92 + i * 12, 22, 8); } x.globalAlpha = 1; texto(x, l[0], a - 26, 96, 19, N); texto(x, l[2], a - 26, 182, 19, N); } texto(x, '– – – – – km', 640, 224, 25, N);
  const ro = '#b5473f', am = '#b98a33', ve = '#4f9a5f', t = (a, b, f) => { x.save(); x.translate(a, b); f(); x.restore(); };
  t(590, 300, () => { aro(x, 0, 0, 17, 0, am); texto(x, 'ABS', 0, 1, 15, am); }); t(640, 300, () => { aro(x, 0, 0, 17, 0, ro); texto(x, '!', 0, 1, 25, ro); }); t(690, 300, () => { caja2(x, -18, -9, 34, 22, 4, 0, am, 5); linea(x, am, 5, [-8, -16], [8, -16]); linea(x, am, 5, [22, -5], [22, 9]); });
  t(590, 356, () => { caja2(x, -19, -9, 38, 24, 3, 0, ro, 4); linea(x, ro, 5, [-11, -14], [-5, -14]); linea(x, ro, 5, [5, -14], [11, -14]); }); t(640, 356, () => linea(x, ro, 5, [-24, -4], [-12, -4], [-8, 10], [14, 10], [26, -6], [6, -2], [-12, -4])); t(690, 356, () => { aro(x, -6, -13, 7, ro); linea(x, ro, 8, [-8, 0], [-4, 14], [14, 16]); aro(x, 13, -2, 9, 0, ro); });
  t(600, 410, () => { aro(x, 0, -12, 7, ro); linea(x, ro, 5, [-13, 18], [-10, 2], [10, 2], [13, 18]); linea(x, ro, 4, [-9, 3], [11, 17]); }); t(680, 410, () => { x.beginPath(); x.arc(-2, 0, 13, -P / 2, P / 2); x.closePath(); x.strokeStyle = '#4a74c9'; x.lineWidth = 4; x.stroke(); for (const k of [-9, 0, 9]) linea(x, '#4a74c9', 4, [-30, k], [-12, k]); });
  for (const s of [-1, 1]) { const a = 640 + s * 84; linea(x, ve, 7, [a - s * 20, 36], [a + s * 20, 36]); linea(x, ve, 7, [a + s * 4, 20], [a + s * 22, 36], [a + s * 4, 52]); }
});
// Radio dentro del escudo: ranura del disco, pantalla azul, botones a los lados, dos perillas y la fila de memorias
const radio = () => lienzo(896, 512, (x, w, h) => {
  x.fillStyle = '#141518'; x.fillRect(0, 0, w, h); caja2(x, 20, 14, w - 40, 54, 12, '#55595e', '#7d8388', 3); caja2(x, 150, 34, 596, 13, 6, '#060607');
  caja2(x, 268, 92, 360, 196, 10, '#1d4fc4', '#0b0c0d', 8); texto(x, 'FM1', 330, 126, 27, '#dce9ff'); texto(x, 'RADIO', 448, 196, 62, '#f0f6ff', 500);
  for (const s of [-1, 1]) for (const [i, t] of (s < 0 ? ['FM/AM', 'CD', 'AUX', 'SEEK'] : ['SETUP', 'TEL', 'FOLDER', 'TRACK']).entries()) { const a = 448 + s * 292 - 82, b = 92 + i * 51; caja2(x, a, b, 164, 42, 7, '#2a2d31', '#484d52'); texto(x, t, a + 82, b + 22, 23, '#d4dade'); }
  for (let i = 0; i < 6; i++) { caja2(x, 268 + i * 61, 306, 55, 44, 7, '#2a2d31', '#484d52'); texto(x, i + 1, 295 + i * 61, 329, 26, '#d4dade'); } texto(x, 'AUDIO', 448, 404, 27, '#8c9399', 500);
});
// Aire: temperatura a la izquierda, ventilador a la derecha, pantalla al medio y los botones en fila abajo
const clima = () => lienzo(896, 384, (x, w, h) => {
  x.fillStyle = '#222428'; x.fillRect(0, 0, w, h); const P = Math.PI; for (const a of [142, 754]) { aro(x, a, 158, 132, '#141518', '#858c92', 6); } const g = [[58, 110, 214], [150, 150, 158], [220, 58, 46]], col = t => g.reduce((r, c, i) => r.map((v, j) => v + c[j] * Math.max(0, 1 - Math.abs(t * 2 - i))), [0, 0, 0]).map(Math.round);
  for (let i = 0; i < 14; i++) { x.beginPath(); x.arc(142, 158, 112, P * (.8 + 1.4 * i / 14), P * (.8 + 1.4 * (i + 1) / 14)); x.strokeStyle = `rgb(${col(i / 13)})`; x.lineWidth = 12; x.stroke(); } for (let i = 0; i < 5; i++) { const t = P * (1.05 + .9 * i / 4); texto(x, i, 754 + Math.cos(t) * 110, 158 + Math.sin(t) * 110, 30); }
  caja2(x, 318, 66, 260, 116, 12, '#3c4a3a', '#0c0d0e', 7); const N = '#dfe9c9'; aro(x, 400, 102, 9, N); linea(x, N, 6, [400, 114], [400, 142], [424, 142], [430, 162]); linea(x, N, 5, [500, 104], [446, 104]); linea(x, N, 5, [462, 92], [446, 104], [462, 116]); linea(x, N, 5, [500, 152], [454, 152]); linea(x, N, 5, [470, 140], [454, 152], [470, 164]);
  for (const [i, t] of ['A/C', '', '', 'MODE'].entries()) { const a = 172 + i * 142, m = a + 64; caja2(x, a, 308, 128, 58, 12, '#33363b', '#5b6066', 4); if (t) texto(x, t, m, 338, 30); else if (i === 1) linea(x, BL, 4, [m - 26, 346], [m - 20, 334], [m - 8, 326], [m + 10, 326], [m + 24, 336], [m + 26, 346], [m - 26, 346]); else { caja2(x, m - 24, 322, 48, 30, 4, 0, BL, 4); for (const k of [-10, 0, 10]) linea(x, BL, 3, [m + k, 345], [m + k, 329]); } }
});
const emergencia = () => lienzo(256, 128, x => { caja2(x, 2, 2, 252, 124, 30, '#1b1c1f', '#565b60', 5); for (const [r, a] of [[42, 8], [21, 6]]) linea(x, '#e23a31', a, [128, 66 - r], [128 + r * 1.05, 66 + r * .72], [128 - r * 1.05, 66 + r * .72], [128, 66 - r]); });

export function cabinaAccent({ m, dib, luzde, malla, lerp, auto, pieza, caja, cil, insignia, nuevoMat, pon, puerta }) {
  const H = Math.PI / 2, corta = v => Math.max(0, Math.min(1, v)), suave = (a, b, v) => { const t = corta((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  m.tablero.color.set('#3e4146'); m.tela2.color.set('#34373b'); m.cuadro = luzde(cuadro()); m.radio = luzde(radio()); m.clima = luzde(clima()); m.franja = dib(emergencia(), .1, .5); m.tablero2 = nuevoMat('#303338', 0, .86, { transparent: true });
  const plata = m.consola = nuevoMat('#888e93', .35, .50, { transparent: true }), placa = (f, mat, n = 1, k = 1) => { const o = malla(f, n, k, mat); auto.add(o); return o; };

  // ---- cuerpo del tablero ----
  const perfil = ps => new T.CatmullRomCurve3(ps.map(([x, y]) => V(x, y, 0)), false, 'centripetal').getPoints(60);
  const conR = perfil([[.86, .575], [.700, .562], [.662, .582], [.650, .640], [.652, .700], [.662, .750], [.670, .790], [.672, .830], [.676, .880], [.702, .922], [.780, .946], [.955, .915]]);
  const acoR = perfil([[.86, .560], [.690, .545], [.655, .566], [.640, .620], [.646, .690], [.664, .742], [.672, .770], [.668, .806], [.664, .840], [.674, .886], [.706, .924], [.780, .946], [.955, .915]]);
  const sobre = (z, v, o = 0) => { const i = Math.min(59.999, v * 60), a = i | 0, f = i - a, k = suave(-.05, .10, z), e = Math.max(0, (Math.abs(z) - .48) / .22), q = j => [lerp(conR[j].x, acoR[j].x, k), lerp(conR[j].y, acoR[j].y, k)], p0 = q(a), p1 = q(a + 1), x = lerp(p0[0], p1[0], f), y = lerp(p0[1], p1[1], f);
    const hx = p1[0] - p0[0], hy = p1[1] - p0[1], h = Math.hypot(hx, hy) || 1; return [x + .040 * e * e * (x < .8 ? 1 : 0) - hy / h * o, y - .022 * e * e * corta((y - .84) / .08) + hx / h * o, z]; };
  placa((u, v) => sobre(lerp(-.70, .70, u), lerp(.50, 1, v)), m.tablero2, 56, 40); placa((u, v) => sobre(lerp(-.70, .70, u), lerp(0, .50, v)), m.tablero, 56, 40);
  for (const s of [-1, 1]) placa((u, v) => { const p = sobre(s * .70, v); return [lerp(p[0], .86, u), lerp(p[1], .76, u), s * .70]; }, m.tablero, 4, 50);
  const enY = (z, y, o) => { let a = .05, b = .84; for (let i = 0; i < 14; i++) { const c = (a + b) / 2; sobre(z, c)[1] < y ? a = c : b = c; } return sobre(z, a, o); }; // busca la altura en el perfil para apoyar tapas encima
  const orilla = (f, mat, r = .0024) => { const c = new T.CatmullRomCurve3(Array.from({ length: 48 }, (_, i) => V(...f(i / 48))), true); auto.add(new T.Mesh(new T.TubeGeometry(c, 120, r, 6, true), mat)); };
  const marco = (z0, z1, a, b, o) => u => { const t = u * TAU, c = Math.cos(t), n = Math.sin(t), e = v => Math.sign(v) * Math.abs(v) ** .28, k = (e(c) + 1) / 2, j = (e(n) + 1) / 2; return enY(lerp(z0, z1, k), lerp(a(k), b(k), j), o); };
  orilla(marco(.215, .520, k => lerp(.806, .822, k), k => lerp(.910, .895, k), .002), m.negro, .0020); // tapa del airbag del acompañante
  orilla(marco(.182, .668, k => lerp(.566, .580, k), k => lerp(.738, .724, k), .003), m.negro); { const p = enY(.232, .712, .010); caja(.014, .020, .074, m.tapa, p[0], p[1], p[2], .006); } // guantera, con la manilla arriba y hacia el conductor
  orilla(marco(-.668, -.440, () => .588, () => .700, .003), m.negro); { const p = enY(-.55, .688, .010); caja(.012, .012, .070, m.tapa, p[0], p[1], p[2], .004); } // tapa de los fusibles
  { const p = enY(-.610, .742, .006); caja(.012, .032, .104, m.frontal, p[0], p[1], p[2], .006); for (const k of [-1, 0, 1]) caja(.008, .022, .028, m.tapa, p[0] - .007, p[1], p[2] + k * .032, .003); } // botonera baja

  // ---- salidas de aire altas de las puntas ----
  for (const s of [-1, 1]) { const z = s * .632, y = .840, x = enY(z, y, .008)[0]; pieza(new T.TorusGeometry(.044, .006, 12, 44), plata, x, y, z, 0, H).scale.set(.80, 1.32, 1); pieza(new T.CylinderGeometry(.043, .043, .024, 32), m.dentro, x + .010, y, z, 0, 0, H).scale.set(1.32, 1, .80);
    for (let i = -3; i < 4; i++) caja(.008, .0045, 2 * .033 * Math.sqrt(1 - (i * .0155 / .056) ** 2), m.rejilla, x - .003, y + i * .0155, z, .002); caja(.010, .014, .014, m.tapa, x - .008, y, z, .004); }

  // ---- cuadro con su visera ----
  const Z = -.38; caja(.05, .135, .345, m.frontal, .648, .905, Z, .012, 0, 0, .12);
  { const g = .12, w = .332, h = .133, x = .6315, y = .9035; placa((u, v) => [x - Math.cos(g) * .0112 - Math.sin(g) * (v - .5) * h, y - Math.sin(g) * .0112 + Math.cos(g) * (v - .5) * h, Z + (u - .5) * w], m.cuadro); }
  const sn = u => Math.sin(lerp(-1, 1, u) * H), vis = (w, v, o = 0) => [lerp(.580 + .050 * Math.abs(w) ** 4, .735, v), 1.000 + o - .030 * w * w - .165 * Math.abs(w) ** 14 - .020 * v, Z + w * lerp(.196, .182, v)]; placa((u, v) => vis(sn(u), v), m.tablero2, 60, 8); placa((u, v) => vis(sn(u), v * .9, -.012), m.frontal, 60, 8); placa((u, v) => vis(sn(u), 0, -.012 * v), m.tablero2, 60, 1);

  // ---- consola central: escudo con borde plateado y, debajo, el aire y el panel del encendedor ----
  const TOPE = .962, PIE = .664, cx = y => .600 + .17 * (y - PIE), hs = y => y > .775 ? lerp(.131, .156, (y - .775) / (TOPE - .775)) : .131 * Math.max(0, 1 - ((.775 - y) / (.775 - PIE)) ** 2.3) ** .5, en = (z, y, o = 0) => [cx(y) - o, y, z];
  placa((u, v) => { const y = lerp(PIE, TOPE, v ** 1.3); return en(lerp(-1, 1, u) * hs(y), y); }, m.frontal, 16, 60);
  const filo = new T.CatmullRomCurve3([...Array.from({ length: 26 }, (_, i) => { const y = lerp(TOPE, PIE, 1 - (1 - i / 26) ** 1.6); return V(-hs(y), y, 0); }), V(0, PIE, 0), ...Array.from({ length: 26 }, (_, i) => { const y = lerp(TOPE, PIE, 1 - ((i + 1) / 26) ** 1.6); return V(hs(y), y, 0); })], false, 'centripetal').getSpacedPoints(120);
  const borde = (u, d) => { const i = Math.round(u * 120), a = filo[Math.max(0, i - 1)], b = filo[Math.min(120, i + 1)], h = Math.hypot(b.x - a.x, b.y - a.y) || 1, p = filo[i]; return [p.x + (b.y - a.y) / h * d, p.y - (b.x - a.x) / h * d]; }; // d: cuánto hacia afuera
  placa((u, v) => { const [z, y] = borde(u, lerp(-.001, .017, v)); return en(z, Math.min(y, TOPE), .003 + .005 * Math.sin(Math.PI * v)); }, plata, 120, 6); placa((u, v) => { const [z, y] = borde(u, .017); return [lerp(cx(y), .80, v), Math.min(y, TOPE), z]; }, m.tablero, 120, 6);
  placa((u, v) => [lerp(cx(TOPE), .86, v), lerp(TOPE, .932, v ** .8), lerp(-1, 1, u) * (hs(TOPE) + .017)], m.tablero2, 10, 6); // remate de arriba
  for (const s of [-1, 1]) { const z = s * .072, lad = (k, y) => z + k * .063 + s * (y - .91) * .10; placa((u, v) => { const y = lerp(.874, .946, v); return en(lad(lerp(-1, 1, u), y), y, .002); }, m.dentro, 2, 4); for (let i = 0; i < 4; i++) { const y = .884 + i * .0175; caja(.010, .005, .122, m.rejilla, cx(y) - .005, y, lad(0, y), .002); } for (const k of [-.5, 0, .5]) caja(.006, .068, .003, m.negro, cx(.91) - .002, .910, lad(k, .91), .001, 0, 0, -.17); caja(.014, .014, .020, m.tapa, cx(.91) - .012, .910, z, .004); } // dos salidas al centro
  placa((u, v) => { const y = lerp(.722, .862, v); return en(lerp(-1, 1, u) * (hs(Math.max(y, .760)) - .008) * lerp(.93, 1, corta((y - .722) / .03)), y, .004); }, m.radio, 1, 12); for (const s of [-1, 1]) { cil(.0135, .018, m.tapa, cx(.747) - .011, .747, s * .083, 0, 0, H); pieza(new T.TorusGeometry(.0140, .0014, 6, 28), m.cromo, cx(.747) - .020, .747, s * .083, 0, H); }
  placa((u, v) => en(lerp(-.021, .021, u), lerp(.682, .703, v), .006), m.franja, 1, 2); for (const s of [-1, 1]) caja(.008, .015, .030, m.tapa, cx(.697) - .004, .697, s * .046, .003); // emergencia al pie del escudo
  const bx = y => .628 + .030 * corta((.60 - y) / .12) ** 1.3, bw = y => lerp(.128, .118, corta((y - .44) / .22)); // cuerpo de abajo
  placa((u, v) => { const y = lerp(.440, .765, v); return [bx(y), y, lerp(-1, 1, u) * bw(y)]; }, m.frontal, 8, 30); for (const s of [-1, 1]) placa((u, v) => { const y = lerp(.440, .765, v); return [lerp(bx(y), .84, u), y, s * bw(y)]; }, m.tablero, 4, 30);
  placa((u, v) => { const y = lerp(.546, .640, v); return [bx(y) - .004, y, lerp(-.110, .110, u)]; }, m.clima, 1, 8); for (const s of [-1, 1]) { const y = .6005, z = s * .0752; cil(.0235, .024, m.tapa, bx(y) - .015, y, z, 0, 0, H); pieza(new T.TorusGeometry(.0235, .0017, 6, 32), m.cromo, bx(y) - .027, y, z, 0, H); caja(.008, .018, .003, m.luzdial, bx(y) - .026, y + .010, z, .001); }
  { const y = .514, x = bx(y); caja(.008, .046, .204, m.dentro, x, y, 0, .006); cil(.0145, .012, m.cromo, x - .008, y, -.055, 0, 0, H); cil(.0115, .016, m.negro, x - .009, y, -.055, 0, 0, H); cil(.0165, .010, m.tapa, x - .008, y, .055, 0, 0, H); caja(.006, .020, .044, m.tapa, x - .005, y, 0, .003); caja(.005, .006, .016, m.metal, x - .008, y + .002, -.009, .001); cil(.003, .006, m.metal, x - .008, y + .002, .012, 0, 0, H); } // encendedor, tomas auxiliares y toma de 12 V

  // ---- volante de tres brazos, con la V plateada abajo ----
  const vol = pieza(new T.TorusGeometry(.178, .0155, 14, 64), m.negro, .42, .86, Z, 0, H, 0); vol.rotation.set(0, H, 0); vol.rotateX(-.42);
  const cerco = new T.CatmullRomCurve3([[-.078, .044], [-.040, .060], [0, .064], [.040, .060], [.078, .044], [.084, .010], [.066, -.050], [.040, -.082], [0, -.090], [-.040, -.082], [-.066, -.050], [-.084, .010]].map(([a, b]) => V(a, b, 0)), true, 'centripetal').getPoints(72);
  const esc = (e, z0, z1, mat) => malla((u, v) => { const p = cerco[Math.round(u * 72)]; return [p.x * v * e, (p.y + .008) * v * e - .008, z0 - z1 * (1 - v ** 4)]; }, 72, 10, mat), ins = insignia([0, .006, -.045], 1, .62), ab = malla((u, v) => [(.5 - u) * .042, -.046 + (v - .5) * .016, -.0435], 1, 1, m.airbag); ins.rotation.set(0, H, 0); vol.add(esc(1, -.014, .028, m.panel), esc(1.05, -.006, .006, m.negro), ins, ab);
  const barra = (ps, w, mat, z = 0) => vol.add(malla((u, v) => { const n = ps.length - 1, i = Math.min(n - 1, u * n | 0), f = u * n - i, a = ps[i], b = ps[i + 1], t = j => { const p = ps[Math.max(0, j - 1)], q = ps[Math.min(n, j + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; }, n0 = t(i), n1 = t(i + 1), k = (v - .5) * lerp(w[0], w[1], u); return [lerp(a[0], b[0], f) + lerp(n0[0], n1[0], f) * k, lerp(a[1], b[1], f) + lerp(n0[1], n1[1], f) * k, z - .010 * Math.sin(Math.PI * v)]; }, 24, 8, mat));
  for (const s of [-1, 1]) { barra([[s * .066, .012], [s * .120, .010], [s * .172, .014]], [.070, .052], m.negro, -.005); barra([[s * .166, -.020], [s * .124, -.026], [s * .086, -.046], [s * .060, -.088], [s * .046, -.128], [s * .040, -.170]], [.014, .030], plata, -.007);
    const b = new T.Mesh(new T.RoundedBoxGeometry(.040, .036, .012, 3, .006), m.frontal); b.position.set(s * .116, .014, -.016); b.rotation.z = s * .08; vol.add(b); for (const k of [-1, 1]) { const i = new T.Mesh(new T.RoundedBoxGeometry(.018, .0035, .003, 2, .001), m.luzdial); i.position.set(s * .116, .014 + k * .008, -.0225); vol.add(i); } }

  // ---- consola del piso: bandeja, palanca con fuelle en su aro plateado, freno de mano y apoyabrazos ----
  const alto = x => lerp(.398, .472, suave(-.10, .66, x)), med = x => lerp(.070, .112, suave(.18, .56, x)), ca = (x, z, o = 0) => [x, alto(x) + o, z], e = (n, k) => Math.sign(n) * Math.abs(n) ** k;
  placa((u, v) => { const x = lerp(-.36, .665, u), w = lerp(-1, 1, v); return ca(x, w * med(x), -.010 * Math.abs(w) ** 6); }, m.panel, 40, 12); for (const s of [-1, 1]) placa((u, v) => { const x = lerp(-.36, .665, u); return [x, lerp(.25, alto(x) - .010, v), s * med(x)]; }, m.panel, 40, 3);
  placa((u, v) => ca(lerp(.530, .640, v), lerp(-.084, .084, u), .0025), m.dentro, 6, 6); // bandeja
  const ovalo = (r, X = .400) => a => [X + e(Math.cos(a), .62) * .098 * r, e(Math.sin(a), .62) * .066 * r]; placa((u, v) => { const [x, z] = ovalo(lerp(1, .80, v))(u * TAU); return ca(x, z, .003 + .006 * Math.sin(Math.PI * v)); }, plata, 60, 5);
  placa((u, v) => { const r = lerp(.80, .15, v ** .55), [x, z] = ovalo(r)(u * TAU), p = .004 * Math.sin(v * 22) * (1 - v); return [lerp(x, .400 + (x - .400) * 1, v), alto(.40) + .004 + .070 * v ** 1.5 + p, z]; }, m.negro, 48, 26);
  cil(.0090, .080, m.cromo, .397, alto(.40) + .100, 0, 0, 0, .08); pieza(new T.SphereGeometry(.0265, 24, 16), m.negro, .392, alto(.40) + .158, 0).scale.set(1, 1.28, .92); pieza(new T.CylinderGeometry(.014, .017, .006, 24), plata, .390, alto(.40) + .191, 0);
  { const c = new T.CatmullRomCurve3([V(-.12, .410, -.040), V(-.02, .440, -.040), V(.07, .466, -.040), V(.15, .482, -.040), V(.20, .488, -.040)]); auto.add(new T.Mesh(new T.TubeGeometry(c, 30, .0155, 14), m.negro)); pieza(new T.SphereGeometry(.0155, 16, 10), m.negro, .20, .488, -.040); cil(.007, .016, m.cromo, .219, .489, -.040, 0, 0, H); placa((u, v) => ca(lerp(-.15, .17, u), -.040 + (v - .5) * .036, .002), m.dentro, 12, 1); }
  caja(.25, .115, .115, m.panel, -.235, .445, .005, .022); caja(.265, .034, .122, m.tapa, -.230, .512, .005, .015); // caja con su apoyabrazos
  // vidrios: cuatro teclas en el apoyabrazos de la puerta del conductor
  { const b = caja(.190, .010, .050, m.frontal, .355, .7265, -.698, .004), t = [0, 1, 2, 3].map(i => caja(.030, .010, .026, m.tapa, .292 + i * .040, .7345, -.698, .004)), l = caja(.200, .004, .006, m.cromo, .355, .731, -.669, .002); for (const o of [b, ...t, l]) { auto.remove(o); pon(puerta, o); } }
}
