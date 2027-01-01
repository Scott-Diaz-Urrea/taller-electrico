// Interior del Sail 2010 a 2014, dibujado por código a partir de los dibujos del manual del propietario de 2012: tablero con consola
// alta al centro, velocímetro grande con una pantalla a cada lado, bocina en los brazos del volante, tres perillas del aire con los
// botones en arco, y consola del piso con la botonera de los vidrios delante de la palanca. El color de los plásticos es aproximado.
// Trabaja sobre el molde sin estirar y recibe de auto3d.js los materiales y ayudas (c).
import * as T from '../vendor/three/three.js';

const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const V = (...p) => new T.Vector3(...p), TAU = Math.PI * 2, LETRA = 'Saira, sans-serif', BL = '#eef1f3';
const linea = (x, color, ancho, ...ps) => { x.beginPath(); ps.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p)); x.strokeStyle = color; x.lineWidth = ancho; x.stroke(); };
const caja2 = (x, a, b, w, h, r, relleno, borde, ancho = 3) => { x.beginPath(); x.roundRect(a, b, w, h, r); if (relleno) { x.fillStyle = relleno; x.fill(); } if (borde) { x.strokeStyle = borde; x.lineWidth = ancho; x.stroke(); } };
const texto = (x, t, a, b, px, color = BL, peso = 600) => { x.font = `${peso} ${px}px ${LETRA}`; x.fillStyle = color; x.fillText(t, a, b); };
const centrado = x => { x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineCap = x.lineJoin = 'round'; };

// Cuadro: velocímetro de 0 a 200 al medio; a la izquierda revoluciones y bencina en pantalla; a la derecha temperatura y kilometraje
const cuadro = () => lienzo(1280, 512, (x, w, h) => {
  centrado(x); x.fillStyle = '#0c0d0f'; x.fillRect(0, 0, w, h); const P = Math.PI, cx = 640, cy = 372, R = 318;
  x.beginPath(); x.ellipse(cx, cy, R + 14, R + 14, 0, P * .86, P * 2.14); x.closePath(); x.fillStyle = '#15171a'; x.fill(); x.strokeStyle = '#aeb5ba'; x.lineWidth = 9; x.stroke();
  for (let i = 0; i <= 40; i++) { const t = P * (.97 + 1.06 * i / 40), c = Math.cos(t), s = Math.sin(t), g = i % 4 === 0, r = R - 12; linea(x, BL, g ? 7 : 3, [cx + c * r, cy + s * r], [cx + c * (r - (g ? 32 : 18)), cy + s * (r - (g ? 32 : 18))]); if (g) texto(x, i * 5, cx + c * (r - 66), cy + s * (r - 62), 37); }
  texto(x, 'km/h', cx, cy - 178, 28); { const t = P * .97; linea(x, '#e5322b', 11, [cx - Math.cos(t) * 30, cy - Math.sin(t) * 30], [cx + Math.cos(t) * 236, cy + Math.sin(t) * 236]); x.beginPath(); x.arc(cx, cy, 40, 0, TAU); x.fillStyle = '#26292d'; x.fill(); x.strokeStyle = '#4b5055'; x.lineWidth = 4; x.stroke(); }
  for (const s of [-1, 1]) { const a = s < 0 ? 66 : 1008, f = cx + s * 400; linea(x, '#43b75b', 7, [f - s * 20, 84], [f + s * 24, 84]); linea(x, '#43b75b', 7, [f + s * 6, 66], [f + s * 26, 84], [f + s * 6, 102]); caja2(x, a, 290, 206, 168, 18, '#a8b9b4', '#33383c', 6); }
  const N = '#1a2120'; x.textAlign = 'right'; texto(x, '– –', 190, 358, 78, N); x.textAlign = 'center'; texto(x, 'x1000 rpm', 136, 430, 25, N); for (let i = 0; i < 8; i++) { x.fillStyle = N; x.fillRect(222, 318 + i * 15, 24, 10); } texto(x, 'F', 234, 305, 19, N); texto(x, 'E', 234, 446, 19, N);
  for (let i = 0; i < 8; i++) { x.fillStyle = N; x.globalAlpha = i < 4 ? .25 : 1; x.fillRect(1028, 318 + i * 15, 24, 10); } x.globalAlpha = 1; texto(x, 'H', 1040, 305, 19, N); texto(x, 'C', 1040, 446, 19, N); texto(x, 'TRIP', 1120, 372, 25, N); texto(x, '– – – – – –', 1136, 420, 34, N);
  // testigos, en el lugar que les da el manual
  const ro = '#b5473f', am = '#b98a33', av = '#8a9197'; x.save(); const t = (a, b, f) => { x.save(); x.translate(a, b); f(); x.restore(); };
  t(138, 196, () => { caja2(x, -19, -9, 38, 24, 3, 0, ro, 4); linea(x, ro, 5, [-11, -14], [-5, -14]); linea(x, ro, 5, [5, -14], [11, -14]); }); t(200, 196, () => linea(x, ro, 5, [-24, -4], [-12, -4], [-8, 10], [14, 10], [26, -6], [6, -2], [-12, -4])); t(196, 150, () => { caja2(x, -10, -14, 20, 30, 6, 0, ro, 4); linea(x, ro, 4, [-12, 2], [-22, 10]); linea(x, ro, 4, [12, 2], [22, 10]); });
  t(116, 244, () => { x.beginPath(); x.arc(0, 0, 17, 0, TAU); x.strokeStyle = am; x.lineWidth = 4; x.stroke(); texto(x, 'ABS', 0, 1, 15, am); }); t(172, 244, () => { x.beginPath(); x.arc(0, 0, 17, 0, TAU); x.strokeStyle = ro; x.lineWidth = 4; x.stroke(); texto(x, '!', 0, 1, 25, ro); }); t(228, 244, () => { caja2(x, -12, -15, 18, 30, 3, 0, am, 4); linea(x, am, 4, [6, -6], [14, -10], [14, 10]); });
  t(532, 292, () => { x.beginPath(); x.arc(-6, -13, 7, 0, TAU); x.fillStyle = ro; x.fill(); linea(x, ro, 8, [-8, 0], [-4, 14], [14, 16]); x.beginPath(); x.arc(13, -2, 9, 0, TAU); x.strokeStyle = ro; x.lineWidth = 4; x.stroke(); }); t(756, 292, () => { caja2(x, -18, -9, 34, 22, 4, 0, am, 5); linea(x, am, 5, [-8, -16], [8, -16]); linea(x, am, 5, [22, -5], [22, 9]); });
  for (const [a, b, c] of [[1090, 168, '#4a74c9'], [1090, 212, '#4f9a5f']]) t(a, b, () => { x.beginPath(); x.arc(-2, 0, 13, -P / 2, P / 2); x.closePath(); x.strokeStyle = c; x.lineWidth = 4; x.stroke(); for (const k of [-9, 0, 9]) linea(x, c, 4, [-30, k], [-12, k]); });
  t(1070, 256, () => { linea(x, ro, 5, [0, -17], [0, 5]); x.beginPath(); x.arc(0, 9, 6, 0, TAU); x.fillStyle = ro; x.fill(); linea(x, ro, 4, [-20, 17], [20, 17]); }); t(1136, 256, () => { x.beginPath(); x.arc(0, -12, 7, 0, TAU); x.fillStyle = ro; x.fill(); linea(x, ro, 5, [-13, 18], [-10, 2], [10, 2], [13, 18]); linea(x, ro, 4, [-9, 3], [11, 17]); }); x.restore();
});
// Radio: ranura del disco arriba, pantalla al medio, dos perillas, botones a los lados y bandeja abajo
const radio = () => lienzo(896, 480, (x, w, h) => {
  centrado(x); x.fillStyle = '#1b1d20'; x.fillRect(0, 0, w, h); caja2(x, 12, 12, w - 24, h - 24, 22, '#232529', '#4a4f54', 5); caja2(x, 190, 34, 516, 14, 7, '#060607'); for (const a of [36, 752]) caja2(x, a, 30, 108, 42, 8, '#303337', '#4b5055');
  caja2(x, 290, 82, 316, 78, 8, '#2a4650', '#0b0c0d', 5); texto(x, 'RADIO', 448, 123, 40, '#bfe3ee', 500);
  for (const s of [-1, 1]) for (const [b, t] of [[84, s < 0 ? 'AM/FM' : 'CD'], [134, s < 0 ? 'AUX' : 'MENÚ']]) { const a = 448 + s * 224 - 54; caja2(x, a, b, 108, 40, 7, '#33363b', '#50555b'); texto(x, t, a + 54, b + 21, 21, '#cdd3d7'); }
  for (let i = 0; i < 6; i++) { caja2(x, 190 + i * 87, 196, 79, 42, 7, '#33363b', '#50555b'); texto(x, i + 1, 229 + i * 87, 218, 25, '#cdd3d7'); } caja2(x, 62, 286, w - 124, 158, 12, '#08090a', '#3c4045', 5); linea(x, '#1d1f22', 10, [84, 420], [w - 84, 420]);
});
// Mando del aire: temperatura a la izquierda, ventilador al medio y salida del aire a la derecha; abajo A/C, recirculación y luneta
const clima = () => lienzo(896, 380, (x, w, h) => {
  centrado(x); x.fillStyle = '#26282c'; x.fillRect(0, 0, w, h); const P = Math.PI;
  for (const [cx, r] of [[150, 118], [448, 104], [746, 118]]) { x.beginPath(); x.arc(cx, 156, r, 0, TAU); x.fillStyle = '#17181b'; x.fill(); x.strokeStyle = '#8d949a'; x.lineWidth = 5; x.stroke(); }
  for (let i = 0; i < 12; i++) { const t = P * (.80 + 1.4 * i / 12), u = P * (.80 + 1.4 * (i + 1) / 12); x.beginPath(); x.arc(150, 156, 101, t, u); x.strokeStyle = `rgb(${lerp3(i / 11)})`; x.lineWidth = 12; x.stroke(); }
  for (let i = 0; i < 5; i++) { const t = P * (1.05 + .9 * i / 4); texto(x, i, 448 + Math.cos(t) * 84, 156 + Math.sin(t) * 84, 27); } for (let i = 0; i < 5; i++) { const t = P * (1.05 + .9 * i / 4), a = 746 + Math.cos(t) * 97, b = 156 + Math.sin(t) * 97; x.beginPath(); x.arc(a, b, 5, 0, TAU); x.fillStyle = BL; x.fill(); }
  for (const [a, b, t] of [[-1, 0, 'A/C'], [0, 1, ''], [1, 2, '']]) { const q = (g, r) => [448 + Math.cos(g) * r * 1.22, 156 + Math.sin(g) * r], g0 = P * (.5 - a * .215) + .30, g1 = P * (.5 - a * .215) - .30; x.beginPath(); for (let i = 0; i <= 10; i++) x.lineTo(...q(g0 + (g1 - g0) * i / 10, 122)); for (let i = 10; i >= 0; i--) x.lineTo(...q(g0 + (g1 - g0) * i / 10, 196)); x.closePath(); x.fillStyle = '#34373c'; x.fill(); x.strokeStyle = '#5b6066'; x.lineWidth = 4; x.stroke();
    const [m, n] = q((g0 + g1) / 2, 158); if (t) texto(x, t, m, n, 29); else if (b === 1) { linea(x, BL, 4, [m - 26, n + 8], [m - 20, n - 4], [m - 8, n - 12], [m + 10, n - 12], [m + 24, n - 2], [m + 26, n + 8], [m - 26, n + 8]); } else { caja2(x, m - 24, n - 15, 48, 30, 4, 0, BL, 4); for (const k of [-10, 0, 10]) linea(x, BL, 3, [m + k, n + 8], [m + k, n - 8]); } }
});
const lerp3 = t => [[58, 110, 214], [150, 150, 158], [220, 58, 46]].reduce((r, c, i) => r.map((v, j) => v + c[j] * Math.max(0, 1 - Math.abs(t * 2 - i))), [0, 0, 0]).map(Math.round);
const emergencia = () => lienzo(256, 96, x => { centrado(x); caja2(x, 2, 2, 252, 92, 16, '#1b1c1f', '#565b60', 5); for (const [r, a] of [[34, 7], [17, 5]]) linea(x, '#e23a31', a, [128, 50 - r], [128 + r * 1.05, 50 + r * .72], [128 - r * 1.05, 50 + r * .72], [128, 50 - r]); });
// Botonera: el manual da el orden de izquierda a derecha
const vidrios = () => lienzo(1024, 192, (x, w, h) => { centrado(x); x.fillStyle = '#17181a'; x.fillRect(0, 0, w, h); ['DEL. IZQ.', 'TRA. IZQ.', 'BLOQUEO', 'TRA. DER.', 'DEL. DER.'].forEach((t, i) => { caja2(x, 14 + i * 201, 16, 188, 160, 16, i === 2 ? '#3b3e43' : '#2b2e32', '#62686e', 5); texto(x, t, 108 + i * 201, 128, 31, '#dfe4e7'); linea(x, '#dfe4e7', 7, [84 + i * 201, 66], [108 + i * 201, 42], [132 + i * 201, 66]); }); });

export function cabinaSail({ m, dib, luzde, malla, lerp, auto, pieza, caja, cil, insignia, nuevoMat }) {
  const H = Math.PI / 2, corta = v => Math.max(0, Math.min(1, v)), suave = (a, b, v) => { const t = corta((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  m.tablero.color.set('#44474c'); m.tela2.color.set('#3c3f44'); m.cuadro = luzde(cuadro()); m.radio = luzde(radio()); m.clima = luzde(clima()); m.franja = dib(emergencia(), .1, .5); m.tablero2 = nuevoMat('#35383c', 0, .86, { transparent: true });
  const claro = m.consola = nuevoMat('#83888d', .35, .5, { transparent: true }), placa = (f, mat, n = 1, k = 1) => { const o = malla(f, n, k, mat); auto.add(o); return o; };

  // ---- cuerpo del tablero: un perfil del lado del conductor y otro con repisa del lado del acompañante ----
  const perfil = ps => new T.CatmullRomCurve3(ps.map(([x, y]) => V(x, y, 0)), false, 'centripetal').getPoints(60);
  const conR = perfil([[.86, .580], [.690, .568], [.655, .590], [.648, .660], [.656, .706], [.690, .722], [.704, .748], [.684, .776], [.668, .820], [.672, .876], [.700, .920], [.780, .944], [.955, .915]]);
  const sinR = perfil([[.86, .580], [.690, .568], [.655, .590], [.648, .650], [.652, .705], [.660, .735], [.664, .762], [.666, .795], [.668, .830], [.676, .878], [.704, .920], [.780, .944], [.955, .915]]);
  const sobre = (z, v, o = 0) => { const i = Math.min(59.999, v * 60), a = i | 0, f = i - a, k = suave(.10, .24, z), e = Math.max(0, (Math.abs(z) - .50) / .20), q = j => [lerp(sinR[j].x, conR[j].x, k), lerp(sinR[j].y, conR[j].y, k)], p0 = q(a), p1 = q(a + 1), x = lerp(p0[0], p1[0], f), y = lerp(p0[1], p1[1], f);
    const hx = p1[0] - p0[0], hy = p1[1] - p0[1], h = Math.hypot(hx, hy) || 1; return [x + .034 * e * e * (x < .8 ? 1 : 0) - hy / h * o, y - .020 * e * e * corta((y - .84) / .08) + hx / h * o, z]; };
  placa((u, v) => sobre(lerp(-.70, .70, u), lerp(.50, 1, v)), m.tablero2, 56, 40); placa((u, v) => sobre(lerp(-.70, .70, u), lerp(0, .50, v)), m.tablero, 56, 40);
  for (const s of [-1, 1]) placa((u, v) => { const p = sobre(s * .70, v); return [lerp(p[0], .86, u), lerp(p[1], .76, u), s * .70]; }, m.tablero, 4, 50);
  // busca la altura en el perfil para apoyar tapas y molduras encima
  const enY = (z, y, o) => { let a = .05, b = .84; for (let i = 0; i < 14; i++) { const c = (a + b) / 2; sobre(z, c)[1] < y ? a = c : b = c; } return sobre(z, a, o); };
  const orilla = (f, mat, r = .0028) => { const c = new T.CatmullRomCurve3(Array.from({ length: 48 }, (_, i) => V(...f(i / 48))), true); auto.add(new T.Mesh(new T.TubeGeometry(c, 120, r, 6, true), mat)); };
  const marco = (z0, z1, a, b, o) => u => { const t = (u * TAU), c = Math.cos(t), n = Math.sin(t), e = v => Math.sign(v) * Math.abs(v) ** .28, k = (e(c) + 1) / 2, j = (e(n) + 1) / 2; return enY(lerp(z0, z1, k), lerp(a(k), b(k), j), o); };
  orilla(marco(.215, .500, k => lerp(.772, .800, k), k => lerp(.900, .882, k), .002), m.negro, .0022); // tapa del airbag del acompañante
  placa((u, v) => enY(lerp(.190, .672, u), lerp(lerp(.574, .588, u), .704, v), .006), m.tablero, 30, 10); orilla(marco(.186, .676, () => .572, () => .706, .004), m.negro, .0024); // guantera
  { const p = enY(.43, .648, .012); caja(.014, .034, .088, m.tapa, p[0], p[1], p[2], .006); caja(.010, .008, .078, m.cromo, p[0] - .006, p[1] + .010, p[2], .003); }
  placa((u, v) => enY(lerp(-.665, -.440, u), lerp(.590, .676, v), .006), m.frontal, 16, 8); orilla(marco(-.669, -.436, () => .587, () => .679, .004), m.negro, .0024); { const p = enY(-.55, .664, .012); caja(.012, .012, .070, m.tapa, p[0], p[1], p[2], .004); } // caja de almacenamiento: detrás van los fusibles

  // ---- salidas de aire redondas de las puntas, y mando de los espejos bajo la izquierda ----
  for (const s of [-1, 1]) { const z = s * .625, y = .822, x = enY(z, y, .010)[0]; const aro = pieza(new T.TorusGeometry(.053, .009, 12, 40), claro, x, y, z, 0, H); cil(.052, .030, m.dentro, x + .012, y, z, 0, 0, H); pieza(new T.TorusGeometry(.037, .0035, 8, 32), m.negro, x - .003, y, z, 0, H); for (let i = -1; i < 2; i++) caja(.008, .006, 2 * Math.sqrt(.040 ** 2 - (i * .020) ** 2), m.rejilla, x - .003, y + i * .020, z, .002); caja(.010, .018, .016, m.negro, x - .008, y, z, .004); aro.renderOrder = 0; }
  { const [x] = enY(-.615, .712, .006); caja(.014, .060, .092, m.frontal, x + .003, .712, -.610, .012); cil(.022, .012, m.negro, x - .006, .712, -.610, 0, 0, H); pieza(new T.TorusGeometry(.022, .002, 6, 28), m.luzdial, x - .012, .712, -.610, 0, H); caja(.008, .010, .018, m.tapa, x - .014, .712, -.610, .003); }

  // ---- cuadro con su visera ----
  const Z = -.38; caja(.05, .135, .345, m.frontal, .648, .905, Z, .012, 0, 0, .12);
  { const g = .12, w = .332, h = .133, x = .6315, y = .9035; placa((u, v) => [x - Math.cos(g) * .0112 - Math.sin(g) * (v - .5) * h, y - Math.sin(g) * .0112 + Math.cos(g) * (v - .5) * h, Z + (u - .5) * w], m.cuadro); }
  const vis = (w, v, o = 0) => [lerp(.585 + .045 * Math.abs(w) ** 5, .735, v), .998 + o - .018 * w * w - .150 * Math.abs(w) ** 16 - .020 * v, Z + w * .186], sn = u => Math.sin(lerp(-1, 1, u) * H); placa((u, v) => vis(sn(u), v), m.tablero2, 60, 8); placa((u, v) => vis(sn(u), v * .9, -.012), m.frontal, 60, 8); placa((u, v) => vis(sn(u), 0, -.012 * v), m.tablero2, 60, 1);

  // ---- consola alta del centro: ancha arriba, angosta abajo ----
  const hw = y => y > .90 ? lerp(.158, .178, (y - .90) / .085) : lerp(.124, .158, (y - .50) / .40), cx = y => .616 + .10 * corta((y - .90) / .085) ** 1.5 + .034 * corta((.66 - y) / .16) ** 1.4, en = (z, y, o = 0) => [cx(y) - o, y, z];
  placa((u, v) => { const y = lerp(.440, .985, v); return en(lerp(-1, 1, u) * hw(y), y); }, m.frontal, 12, 50); for (const s of [-1, 1]) { placa((u, v) => { const y = lerp(.440, .985, v); return [lerp(cx(y), .84, u), y - .03 * u * corta((y - .9) / .08), s * hw(y)]; }, m.tablero, 4, 50);
    placa((u, v) => { const y = lerp(.505, .975, v); return en(s * (hw(y) - .013 * u), y, .003 + .005 * Math.sin(Math.PI * u)); }, claro, 5, 50); } // moldura clara de los cantos
  placa((u, v) => [lerp(cx(.985), .86, v), .985 - .030 * v, lerp(-1, 1, u) * .178], m.tablero2, 10, 4); placa((u, v) => { const y = lerp(.912, .972, v); return en(lerp(-1, 1, u) * lerp(.092, .142, v), y, .003); }, m.dentro, 10, 8); // bandeja de arriba
  for (const s of [-1, 1]) { const z = s * .071; placa((u, v) => en(z + lerp(-.066, .066, u), lerp(.806, .880, v), .003), m.dentro); for (let i = 0; i < 4; i++) caja(.010, .0055, .128, m.rejilla, .608, .817 + i * .0175, z, .002); for (const k of [-.033, 0, .033]) caja(.006, .068, .0035, m.negro, .613, .843, z + k, .001); caja(.014, .016, .020, m.tapa, .602, .8435, z, .004); for (const y of [.803, .883]) caja(.010, .005, .140, claro, .609, y, z, .002); } // dos salidas al centro
  placa((u, v) => en(lerp(-.128, .128, u), lerp(.672, .796, v), .005), m.radio, 1, 6); for (const s of [-1, 1]) { cil(.016, .020, m.tapa, .601, .752, s * .1005, 0, 0, H); pieza(new T.TorusGeometry(.0165, .0016, 6, 28), m.cromo, .591, .752, s * .1005, 0, H); }
  placa((u, v) => en(lerp(-.023, .023, u), lerp(.643, .661, v), .006), m.franja, 1, 2); placa((u, v) => en(lerp(-.126, .126, u), lerp(.548, .638, v) - .004, .004), m.clima, 1, 10);
  for (const [z, r] of [[-.084, .021], [0, .019], [.084, .021]]) { const y = .597, x = cx(y); cil(r, .020, m.tapa, x - .012, y, z, 0, 0, H); pieza(new T.TorusGeometry(r, .0016, 6, 30), m.cromo, x - .022, y, z, 0, H); if (z) caja(.010, .008, r * 1.9, m.negro, x - .026, y, z, .003, .5); else cil(.010, .006, m.negro, x - .024, y, z, 0, 0, H); }
  { const x = cx(.524); pieza(new T.TorusGeometry(.015, .003, 8, 30), claro, x - .004, .524, .062, 0, H).scale.set(1.7, 1, 1); cil(.0125, .014, m.cromo, x - .006, .524, .062, 0, 0, H); cil(.0095, .016, m.negro, x - .007, .524, .062, 0, 0, H); } // encendedor

  // ---- volante: cojín en escudo, bocina en los dos brazos y dos puntales abajo ----
  const vol = pieza(new T.TorusGeometry(.178, .0155, 14, 64), m.negro, .42, .86, Z, 0, H, 0); vol.rotation.set(0, H, 0); vol.rotateX(-.42);
  const borde = new T.CatmullRomCurve3([[-.094, .030], [-.050, .058], [0, .064], [.050, .058], [.094, .030], [.082, -.006], [.048, -.070], [.030, -.100], [0, -.106], [-.030, -.100], [-.048, -.070], [-.082, -.006]].map(([a, b]) => V(a, b, 0)), true, 'centripetal').getPoints(72);
  const esc = (e, z0, z1, mat) => malla((u, v) => { const p = borde[Math.round(u * 72)]; return [p.x * v * e, (p.y + .012) * v * e - .012, z0 - z1 * (1 - v ** 4)]; }, 72, 10, mat), h = insignia([0, .004, -.045], 1, .62), t = malla((u, v) => [(.5 - u) * .042, -.046 + (v - .5) * .016, -.0435], 1, 1, m.airbag); h.rotation.set(0, H, 0); vol.add(esc(1, -.014, .028, m.panel), esc(1.05, -.006, .006, m.negro), h, t);
  const barra = (ps, w, mat, z = 0) => vol.add(malla((u, v) => { const n = ps.length - 1, i = Math.min(n - 1, u * n | 0), f = u * n - i, a = ps[i], b = ps[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), k = (v - .5) * lerp(w[0], w[1], u); return [lerp(a[0], b[0], f) - dy / l * k, lerp(a[1], b[1], f) + dx / l * k, z - .010 * Math.sin(Math.PI * v)]; }, 14, 8, mat));
  for (const s of [-1, 1]) { barra([[s * .060, .008], [s * .120, .010], [s * .172, .016]], [.062, .046], claro, -.006); barra([[s * .036, -.088], [s * .060, -.128], [s * .088, -.153]], [.034, .026], claro, -.004);
    const b = new T.Mesh(new T.RoundedBoxGeometry(.032, .026, .012, 3, .006), m.negro); b.position.set(s * .121, .010, -.018); b.rotation.z = s * .1; vol.add(b); const i = new T.Mesh(new T.RoundedBoxGeometry(.014, .005, .003, 2, .001), m.luzdial); i.position.set(s * .121, .010, -.0245); vol.add(i); } // botones de la bocina

  // ---- consola del piso: bandeja, botonera de los vidrios, palanca, freno de mano, cenicero y portavasos ----
  const alto = x => lerp(.398, .472, suave(-.10, .66, x)), med = x => lerp(.066, .104, suave(.18, .50, x)), ca = (x, z, o = 0) => [x, alto(x) + o, z];
  placa((u, v) => { const x = lerp(-.34, .665, u), w = lerp(-1, 1, v); return ca(x, w * med(x), -.010 * Math.abs(w) ** 6); }, m.panel, 40, 12); for (const s of [-1, 1]) { placa((u, v) => { const x = lerp(-.34, .665, u); return [x, lerp(.25, alto(x) - .010, v), s * med(x)]; }, m.panel, 40, 3); placa((u, v) => { const x = lerp(.30, .655, u); return ca(x, s * (med(x) - .004 - .009 * v), .001 + .004 * Math.sin(Math.PI * v)); }, claro, 20, 4); } placa((u, v) => [-.34, lerp(.25, alto(-.34), v), lerp(-1, 1, u) * med(-.34)], m.panel);
  placa((u, v) => ca(lerp(.555, .648, v), lerp(-.084, .084, u), .0025), m.dentro, 6, 6); m.vidriosSail = dib(vidrios(), .05, .6); placa((u, v) => ca(lerp(.508, .545, v), lerp(-.082, .082, u), .006), m.vidriosSail); for (const k of [-2, -1, 1, 2]) { const o = caja(.006, .006, .026, m.tapa, .541, alto(.541) + .007, k * .0322, .002); o.rotation.z = .1; }
  placa((u, v) => { const a = u * TAU, r = lerp(1, .22, v ** .6), e = n => Math.sign(n) * Math.abs(n) ** .5, X = .415 + e(Math.cos(a)) * .066 * r, W = e(Math.sin(a)) * .060 * r; return [X, alto(.415) + .002 + .052 * v ** 1.4, W]; }, m.negro, 40, 10); { const c = new T.CatmullRomCurve3(Array.from({ length: 36 }, (_, i) => { const a = i / 36 * TAU, e = n => Math.sign(n) * Math.abs(n) ** .4; return V(...ca(.415 + e(Math.cos(a)) * .074, e(Math.sin(a)) * .068, .004)); }), true); auto.add(new T.Mesh(new T.TubeGeometry(c, 90, .0045, 8, true), claro)); }
  cil(.0095, .085, m.cromo, .411, alto(.415) + .088, 0, 0, 0, .08); pieza(new T.SphereGeometry(.027, 24, 16), m.negro, .406, alto(.415) + .145, 0).scale.y = 1.12; pieza(new T.CylinderGeometry(.015, .018, .006, 24), m.cromo, .405, alto(.415) + .173, 0);
  { const c = new T.CatmullRomCurve3([V(-.10, .405, -.030), V(-.02, .435, -.030), V(.09, .462, -.030), V(.20, .478, -.030), V(.27, .484, -.030)]); auto.add(new T.Mesh(new T.TubeGeometry(c, 30, .0165, 14), m.negro)); pieza(new T.SphereGeometry(.0165, 16, 10), m.negro, .27, .484, -.030); cil(.007, .016, m.cromo, .289, .485, -.030, 0, 0, H); placa((u, v) => ca(lerp(-.14, .24, u), -.030 + (v - .5) * .038, .002), m.dentro, 12, 1); }
  caja(.085, .020, .050, m.tapa, .12, alto(.12) + .006, .030, .007); caja(.012, .006, .030, m.negro, .158, alto(.16) + .017, .030, .002); for (const x of [-.195, -.280]) { cil(.034, .004, m.dentro, x, alto(x) + .001, .0); pieza(new T.TorusGeometry(.035, .003, 8, 36), claro, x, alto(x) + .003, 0, H); } // cenicero con tapa y dos portavasos atrás
}
